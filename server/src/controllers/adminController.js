const prisma = require('../config/prisma');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { markExpiredDonations } = require('../services/expiryService');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

// GET /api/admin/dashboard
const dashboard = asyncHandler(async (req, res) => {
  await markExpiredDonations();

  const [
    totalUsers, totalDonors, totalNgos, totalListings, activeListings,
    pendingRequests, completedDonations, completedRequestsAgg, donationsByCategory,
    donationsOverTime, requestsOverTime, requestStatusBreakdown,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'DONOR' } }),
    prisma.user.count({ where: { role: 'NGO' } }),
    prisma.foodDonation.count(),
    prisma.foodDonation.count({ where: { status: 'AVAILABLE' } }),
    prisma.foodRequest.count({ where: { status: 'PENDING' } }),
    prisma.foodDonation.count({ where: { status: 'COMPLETED' } }),
    prisma.foodRequest.aggregate({
      where: { status: 'COMPLETED' },
      _sum: { requestedQuantity: true },
      _count: true,
    }),
    prisma.foodDonation.groupBy({ by: ['categoryId'], _count: { _all: true } }),
    prisma.$queryRawUnsafe(`
      SELECT DATE_FORMAT(createdAt, '%Y-%m') as month, CAST(count(*) AS UNSIGNED) as count
      FROM FoodDonation GROUP BY month ORDER BY month ASC LIMIT 12
    `),
    prisma.$queryRawUnsafe(`
      SELECT DATE_FORMAT(createdAt, '%Y-%m') as month, CAST(count(*) AS UNSIGNED) as count
      FROM FoodRequest GROUP BY month ORDER BY month ASC LIMIT 12
    `),
    prisma.foodRequest.groupBy({ by: ['status'], _count: { _all: true } }),
  ]);

  // MySQL raw queries can return BigInt for COUNT columns, which JSON.stringify can't
  // serialize directly - normalize to regular numbers before they reach res.json().
  const normalizeCounts = (rows) => rows.map((r) => ({ month: r.month, count: Number(r.count) }));
  const donationsOverTimeSafe = normalizeCounts(donationsOverTime);
  const requestsOverTimeSafe = normalizeCounts(requestsOverTime);

  const categories = await prisma.foodCategory.findMany();
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const categoryDistribution = donationsByCategory.map((row) => ({
    category: categoryMap[row.categoryId] || 'Unknown',
    count: row._count._all,
  }));

  const totalQuantityRedistributed = completedRequestsAgg._sum.requestedQuantity || 0;

  res.json({
    success: true,
    data: {
      totals: {
        totalUsers, totalDonors, totalNgos, totalListings, activeListings,
        pendingRequests, completedDonations,
        totalQuantityRedistributed,
        estimatedWastePrevented: Math.round(totalQuantityRedistributed * 0.9 * 100) / 100,
      },
      charts: {
        donationsOverTime: donationsOverTimeSafe, requestsOverTime: requestsOverTimeSafe, categoryDistribution,
        requestStatusBreakdown: requestStatusBreakdown.map((r) => ({ status: r.status, count: r._count._all })),
        donorVsNgo: [{ name: 'Donors', value: totalDonors }, { name: 'NGOs', value: totalNgos }],
      },
    },
  });
});

// GET /api/admin/users
const listUsers = asyncHandler(async (req, res) => {
  const { search, role, status } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const where = {};
  if (role) where.role = role;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } },
      { organization: { contains: search } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      select: {
        id: true, name: true, email: true, phone: true, role: true, organization: true,
        city: true, status: true, createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  res.json({ success: true, data: items, meta: buildPaginationMeta(total, page, limit) });
});

// PUT /api/admin/users/:id/status
const updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['ACTIVE', 'DEACTIVATED'].includes(status)) throw new ApiError(400, 'Invalid status value.');

  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) throw new ApiError(404, 'User not found.');
  if (target.role === 'ADMIN') throw new ApiError(400, 'Admin accounts cannot be deactivated here.');

  const updated = await prisma.user.update({ where: { id: req.params.id }, data: { status } });
  res.json({ success: true, message: `User ${status === 'ACTIVE' ? 'activated' : 'deactivated'} successfully.`, data: { id: updated.id, status: updated.status } });
});

// GET /api/admin/donations
const listAllDonations = asyncHandler(async (req, res) => {
  await markExpiredDonations();
  const { search, status, category } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const where = {};
  if (status) where.status = status;
  if (category) where.categoryId = category;
  if (search) {
    where.OR = [
      { foodName: { contains: search } },
      { city: { contains: search } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.foodDonation.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      include: { donor: { select: { name: true, organization: true } }, category: true, _count: { select: { requests: true } } },
    }),
    prisma.foodDonation.count({ where }),
  ]);

  res.json({ success: true, data: items, meta: buildPaginationMeta(total, page, limit) });
});

// PUT /api/admin/donations/:id/remove - remove inappropriate listing (soft, preserves history)
const removeDonation = asyncHandler(async (req, res) => {
  const donation = await prisma.foodDonation.findUnique({ where: { id: req.params.id } });
  if (!donation) throw new ApiError(404, 'Donation not found.');

  const updated = await prisma.foodDonation.update({ where: { id: req.params.id }, data: { status: 'CANCELLED' } });
  res.json({ success: true, message: 'Listing removed from the marketplace.', data: updated });
});

// GET /api/admin/requests
const listAllRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const { page, limit, skip } = getPagination(req.query);
  const where = {};
  if (status) where.status = status;

  const [items, total] = await Promise.all([
    prisma.foodRequest.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      include: {
        ngo: { select: { name: true, organization: true } },
        donation: { select: { foodName: true, donor: { select: { name: true } } } },
      },
    }),
    prisma.foodRequest.count({ where }),
  ]);

  res.json({ success: true, data: items, meta: buildPaginationMeta(total, page, limit) });
});

module.exports = { dashboard, listUsers, updateUserStatus, listAllDonations, removeDonation, listAllRequests };
