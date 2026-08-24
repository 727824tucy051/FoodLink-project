const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { verifyToken } = require('../utils/jwt');
const prisma = require('../config/prisma');

// Verifies the JWT on protected routes and attaches the authenticated user to req.user
const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  const token = header.split(' ')[1];
  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired session. Please log in again.');
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.id } });
  if (!user) {
    throw new ApiError(401, 'Account no longer exists.');
  }
  if (user.status === 'DEACTIVATED') {
    throw new ApiError(403, 'Your account has been deactivated. Contact support.');
  }

  req.user = user;
  next();
});

// Restricts a route to a set of roles, e.g. authorize('ADMIN'), authorize('DONOR', 'ADMIN')
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new ApiError(403, 'You do not have permission to perform this action.');
  }
  next();
};

module.exports = { authenticate, authorize };
