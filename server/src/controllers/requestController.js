const prisma = require('../config/prisma');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { validateRequest, assertValidTransition } = require('../validators/requestValidator');
const { recordRequestStatus, recordDonationStatus } = require('../services/statusHistoryService');
const { notify } = require('../services/notificationService');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

// POST /api/requests (NGO only)
const createRequest = asyncHandler(async (req, res) => {
  validateRequest(req.body);
  const { donationId, requestedQuantity, beneficiaries, purpose, preferredPickupTime, message } = req.body;

  const donation = await prisma.foodDonation.findUnique({ where: { id: donationId } });
  if (!donation) throw new ApiError(404, 'Donation not found.');

  if (donation.donorId === req.user.id) throw new ApiError(400, 'You cannot request your own donation.');
  if (donation.status !== 'AVAILABLE') throw new ApiError(400, 'This donation is no longer available.');
  if (new Date(donation.expiresAt) <= new Date()) throw new ApiError(400, 'This donation has expired and cannot be requested.');
  if (Number(requestedQuantity) > donation.quantity) {
    throw new ApiError(400, `Requested quantity cannot exceed the available quantity (${donation.quantity} ${donation.quantityUnit}).`);
  }

  const request = await prisma.foodRequest.create({
    data: {
      ngoId: req.user.id,
      donationId,
      requestedQuantity: Number(requestedQuantity),
      beneficiaries: Number(beneficiaries),
      purpose,
      preferredPickupTime: preferredPickupTime ? new Date(preferredPickupTime) : null,
      message,
    },
  });

  await recordRequestStatus({ requestId: request.id, changedById: req.user.id, fromStatus: null, toStatus: 'PENDING' });
  await notify(donation.donorId, 'New request received', `${req.user.name} requested your donation "${donation.foodName}".`);

  res.status(201).json({ success: true, message: 'Request submitted successfully.', data: request });
});

// GET /api/requests - scoped to the caller's role
const listRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  let where = {};
  if (req.user.role === 'NGO') {
    where = { ngoId: req.user.id };
  } else if (req.user.role === 'DONOR') {
    where = { donation: { donorId: req.user.id } };
  } // ADMIN sees all

  if (status) where.status = status;

  const [items, total] = await Promise.all([
    prisma.foodRequest.findMany({
      where, orderBy: { createdAt: 'desc' }, skip, take: limit,
      include: {
        ngo: { select: { id: true, name: true, organization: true, city: true } },
        donation: { include: { category: true, donor: { select: { id: true, name: true, organization: true } } } },
      },
    }),
    prisma.foodRequest.count({ where }),
  ]);

  res.json({ success: true, data: items, meta: buildPaginationMeta(total, page, limit) });
});

// GET /api/requests/:id
const getRequest = asyncHandler(async (req, res) => {
  const request = await prisma.foodRequest.findUnique({
    where: { id: req.params.id },
    include: {
      ngo: { select: { id: true, name: true, organization: true, city: true, phone: true } },
      donation: { include: { category: true, donor: { select: { id: true, name: true, organization: true, phone: true } } } },
      statusHistory: { orderBy: { createdAt: 'asc' } },
    },
  });
  if (!request) throw new ApiError(404, 'Request not found.');

  const isOwnerNgo = request.ngoId === req.user.id;
  const isOwnerDonor = request.donation.donorId === req.user.id;
  if (req.user.role !== 'ADMIN' && !isOwnerNgo && !isOwnerDonor) {
    throw new ApiError(403, 'You do not have access to this request.');
  }

  res.json({ success: true, data: request });
});

// PUT /api/requests/:id/status
const updateRequestStatus = asyncHandler(async (req, res) => {
  const { status: nextStatus, note } = req.body;
  if (!nextStatus) throw new ApiError(400, 'A target status is required.');

  const request = await prisma.foodRequest.findUnique({
    where: { id: req.params.id },
    include: { donation: true },
  });
  if (!request) throw new ApiError(404, 'Request not found.');

  const isDonor = request.donation.donorId === req.user.id;
  const isNgo = request.ngoId === req.user.id;
  const isAdmin = req.user.role === 'ADMIN';

  const donorActions = ['APPROVED', 'REJECTED', 'READY_FOR_PICKUP'];
  const ngoActions = ['COMPLETED', 'CANCELLED'];

  if (!isAdmin) {
    if (donorActions.includes(nextStatus) && !isDonor) throw new ApiError(403, 'Only the donor can perform this action.');
    if (nextStatus === 'CANCELLED' && !(isDonor || isNgo)) throw new ApiError(403, 'You cannot cancel this request.');
    if (nextStatus === 'COMPLETED' && !(isDonor || isNgo)) throw new ApiError(403, 'Only the donor or NGO can confirm pickup.');
  }

  assertValidTransition(request.status, nextStatus);

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.foodRequest.update({
      where: { id: request.id },
      data: { status: nextStatus },
    });

    // Business rules tied to status transitions
    if (nextStatus === 'APPROVED') {
      const remaining = request.donation.quantity - request.requestedQuantity;
      if (remaining < 0) throw new ApiError(400, 'Requested quantity exceeds remaining available quantity.');
      await tx.foodDonation.update({
        where: { id: request.donationId },
        data: {
          quantity: remaining,
          status: remaining <= 0 ? 'UNAVAILABLE' : 'AVAILABLE',
        },
      });
    }

    if (nextStatus === 'CANCELLED' && ['APPROVED', 'READY_FOR_PICKUP'].includes(request.status)) {
      // Give the reserved quantity back to the donation pool.
      const donation = await tx.foodDonation.findUnique({ where: { id: request.donationId } });
      await tx.foodDonation.update({
        where: { id: request.donationId },
        data: {
          quantity: donation.quantity + request.requestedQuantity,
          status: donation.status === 'EXPIRED' ? 'EXPIRED' : 'AVAILABLE',
        },
      });
    }

    if (nextStatus === 'COMPLETED') {
      const donation = await tx.foodDonation.findUnique({ where: { id: request.donationId } });
      if (donation.quantity <= 0) {
        await tx.foodDonation.update({ where: { id: request.donationId }, data: { status: 'COMPLETED' } });
      }
    }

    await recordRequestStatus({
      requestId: request.id, changedById: req.user.id, fromStatus: request.status, toStatus: nextStatus, note,
    });

    return updated;
  });

  const notifMap = {
    APPROVED: { to: request.ngoId, title: 'Request approved', message: 'Your food request has been approved.' },
    REJECTED: { to: request.ngoId, title: 'Request rejected', message: 'Your food request was declined by the donor.' },
    READY_FOR_PICKUP: { to: request.ngoId, title: 'Food ready for pickup', message: 'Your food is ready for pickup.' },
    COMPLETED: { to: request.donation.donorId, title: 'Pickup confirmed', message: 'Pickup has been confirmed. Thank you for your donation!' },
    CANCELLED: { to: request.donation.donorId, title: 'Request cancelled', message: 'A request on your donation was cancelled.' },
  };
  const n = notifMap[nextStatus];
  if (n) await notify(n.to, n.title, n.message);

  res.json({ success: true, message: `Request status updated to ${nextStatus}.`, data: result });
});

module.exports = { createRequest, listRequests, getRequest, updateRequestStatus };
