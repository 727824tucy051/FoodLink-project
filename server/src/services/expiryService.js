const prisma = require('../config/prisma');

// Flips any AVAILABLE donation whose expiry date has passed to EXPIRED, so expired
// listings never appear in the active marketplace. Called opportunistically on
// donation-list requests and can also be run as a scheduled job.
async function markExpiredDonations() {
  const now = new Date();
  const result = await prisma.foodDonation.updateMany({
    where: { status: 'AVAILABLE', expiresAt: { lt: now } },
    data: { status: 'EXPIRED' },
  });
  return result.count;
}

module.exports = { markExpiredDonations };
