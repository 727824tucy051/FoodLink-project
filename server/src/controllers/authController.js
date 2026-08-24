const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/jwt');
const { validateRegister, validateLogin } = require('../validators/authValidator');

const publicUser = (user) => {
  const { password, ...rest } = user;
  return rest;
};

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  validateRegister(req.body);
  const { name, email, password, role, phone, organization, address, city } = req.body;

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) throw new ApiError(409, 'An account with this email already exists.');

  // Admin accounts can never be created through public registration.
  if (role === 'ADMIN') throw new ApiError(403, 'Admin accounts cannot be self-registered.');

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name, email: email.toLowerCase(), password: hashed, role,
      phone, organization, address, city,
    },
  });

  const token = signToken({ id: user.id, role: user.role });
  res.status(201).json({ success: true, message: 'Account created successfully.', token, user: publicUser(user) });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  validateLogin(req.body);
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) throw new ApiError(401, 'Invalid email or password.');

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new ApiError(401, 'Invalid email or password.');

  if (user.status === 'DEACTIVATED') throw new ApiError(403, 'Your account has been deactivated. Contact support.');

  const token = signToken({ id: user.id, role: user.role });
  res.json({ success: true, message: 'Logged in successfully.', token, user: publicUser(user) });
});

// POST /api/auth/logout - stateless JWT, client discards the token. Kept for a clean API surface.
const logout = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully.' });
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

module.exports = { register, login, logout, me };
