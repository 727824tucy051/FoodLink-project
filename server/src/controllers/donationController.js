const prisma = require('../config/prisma');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { validateDonation } = require('../validators/donationValidator');
const { recordDonationStatus } = require('../services/statusHistoryService');
const { markExpiredDonations } = require('../services/expiryService');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

// GET /api/donations - public marketplace listing with search, filters, sort, pagination
const listDonations = asyncHandler(async (req, res) => {
  await markExpiredDonations();

  const { search, category, city, foodType, minQuantity, sort, availableOnly } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const where = {};
  if (availableOnly !== 'false') where.status = 'AVAILABLE';
  if (category) where.categoryId = category;
  if (city) where.city = { equals: city };
  if (foodType) where.foodType = foodType;
  if (minQuantity) where.quantity = { gte: Number(minQuantity) };
  if (search) {
    where.OR = [
      { foodName: { contains: search } },
      { city: { contains: search } },
      { donor: { name: { contains: search } } },
    ];
  }

  let orderBy = { createdAt: 'desc' };
  if (sort === 'expiry') orderBy = { expiresAt: 'asc' };
  if (sort === 'quantity') orderBy = { quantity: 'desc' };
  if (sort === 'oldest') orderBy = { createdAt: 'asc' };

  const [items, total] = await Promise.all([
    prisma.foodDonation.findMany({
      where, orderBy, skip, take: limit,
      include: {
        donor: { select: { id: true, name: true, organization: true, city: true } },
        category: true,
        _count: { select: { requests: true } },
      },
    }),
    prisma.foodDonation.count({ where }),
  ]);

  res.json({ success: true, data: items, meta: buildPaginationMeta(total, page, limit) });
});

// GET /api/donations/:id
const getDonation = asyncHandler(async (req, res) => {
  const donation = await prisma.foodDonation.findUnique({
    where: { id: req.params.id },
    include: {
      donor: { select: { id: true, name: true, organization: true, city: true, phone: true } },
      category: true,
      requests: {
        include: { ngo: { select: { id: true, name: true, organization: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  });
  if (!donation) throw new ApiError(404, 'Donation not found.');
  res.json({ success: true, data: donation });
});

// POST /api/donations (DONOR only)
const createDonation = asyncHandler(async (req, res) => {
  validateDonation(req.body);
  const {
    foodName, description, categoryId, quantity, quantityUnit, foodType,
    preparedAt, expiresAt, pickupStart, pickupEnd, pickupAddress, city, imageUrl, notes,
  } = req.body;

  const category = await prisma.foodCategory.findUnique({ where: { id: categoryId } });
  if (!category) throw new ApiError(400, 'Selected food category does not exist.');

  const donation = await prisma.foodDonation.create({
    data: {
      donorId: req.user.id,
      categoryId,
      foodName, description,
      quantity: Number(quantity),
      originalQuantity: Number(quantity),
      quantityUnit, foodType,
      preparedAt: new Date(preparedAt),
      expiresAt: new Date(expiresAt),
      pickupStart: new Date(pickupStart),
      pickupEnd: new Date(pickupEnd),
      pickupAddress, city, imageUrl, notes,
    },
  });

  await recordDonationStatus({
    donationId: donation.id, changedById: req.user.id, fromStatus: null, toStatus: 'AVAILABLE', note: 'Donation published',
  });

  res.status(201).json({ success: true, message: 'Donation published successfully.', data: donation });
});

// PUT /api/donations/:id (owning DONOR only)
const updateDonation = asyncHandler(async (req, res) => {
  const donation = await prisma.foodDonation.findUnique({ where: { id: req.params.id } });
  if (!donation) throw new ApiError(404, 'Donation not found.');
  if (donation.donorId !== req.user.id) throw new ApiError(403, 'You can only edit your own donations.');
  if (['COMPLETED', 'CANCELLED'].includes(donation.status)) {
    throw new ApiError(400, 'Completed or cancelled donations cannot be edited.');
  }

  validateDonation(req.body, { isUpdate: true });
  const body = req.body;
  const data = {};
  ['foodName', 'description', 'categoryId', 'quantityUnit', 'foodType', 'pickupAddress', 'city', 'imageUrl', 'notes']
    .forEach((f) => { if (body[f] !== undefined) data[f] = body[f]; });
  if (body.quantity !== undefined) data.quantity = Number(body.quantity);
  ['preparedAt', 'expiresAt', 'pickupStart', 'pickupEnd'].forEach((f) => {
    if (body[f] !== undefined) data[f] = new Date(body[f]);
  });

  const updated = await prisma.foodDonation.update({ where: { id: req.params.id }, data });
  res.json({ success: true, message: 'Donation updated successfully.', data: updated });
});

// DELETE /api/donations/:id (owning DONOR only) - cancels rather than hard-deleting if it has history
const deleteDonation = asyncHandler(async (req, res) => {
  const donation = await prisma.foodDonation.findUnique({
    where: { id: req.params.id },
    include: { _count: { select: { requests: true } } },
  });
  if (!donation) throw new ApiError(404, 'Donation not found.');
  if (donation.donorId !== req.user.id) throw new ApiError(403, 'You can only delete your own donations.');

  if (donation._count.requests > 0) {
    // Preserve historical records - soft cancel instead of hard delete.
    await prisma.foodDonation.update({ where: { id: donation.id }, data: { status: 'CANCELLED' } });
    await recordDonationStatus({
      donationId: donation.id, changedById: req.user.id, fromStatus: donation.status, toStatus: 'CANCELLED', note: 'Cancelled by donor',
    });
    return res.json({ success: true, message: 'Donation cancelled (had existing requests, so it was archived rather than deleted).' });
  }

  await prisma.foodDonation.delete({ where: { id: donation.id } });
  res.json({ success: true, message: 'Donation deleted successfully.' });
});

// GET /api/donations/mine/list (DONOR) - donor's own donations regardless of status
const myDonations = asyncHandler(async (req, res) => {
  const donations = await prisma.foodDonation.findMany({
    where: { donorId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: { category: true, _count: { select: { requests: true } } },
  });
  res.json({ success: true, data: donations });
});

module.exports = { listDonations, getDonation, createDonation, updateDonation, deleteDonation, myDonations };
