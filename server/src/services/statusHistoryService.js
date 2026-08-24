const prisma = require('../config/prisma');

async function recordDonationStatus({ donationId, changedById, fromStatus, toStatus, note }) {
  return prisma.statusHistory.create({
    data: { donationId, changedById, fromStatus, toStatus, note },
  });
}

async function recordRequestStatus({ requestId, changedById, fromStatus, toStatus, note }) {
  return prisma.statusHistory.create({
    data: { requestId, changedById, fromStatus, toStatus, note },
  });
}

module.exports = { recordDonationStatus, recordRequestStatus };
