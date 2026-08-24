const prisma = require('../config/prisma');

// Creates an in-app notification for a user. Kept as a single service function so every
// controller sends notifications the same way.
async function notify(userId, title, message) {
  return prisma.notification.create({
    data: { userId, title, message },
  });
}

module.exports = { notify };
