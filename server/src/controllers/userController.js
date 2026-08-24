const prisma = require('../config/prisma');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { EMAIL_RE, PHONE_RE } = require('../validators/authValidator');

const publicUser = (user) => {
  const { password, ...rest } = user;
  return rest;
};

// GET /api/users/profile
const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

// PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, organization, address, city, profileImage, email } = req.body;
  const errors = {};

  if (name !== undefined && name.trim().length < 2) errors.name = 'Name must be at least 2 characters.';
  if (phone && !PHONE_RE.test(phone)) errors.phone = 'Enter a valid phone number.';
  if (email && !EMAIL_RE.test(email)) errors.email = 'Enter a valid email.';
  if (Object.keys(errors).length) throw new ApiError(400, 'Please fix the highlighted fields.', errors);

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { name, phone, organization, address, city, profileImage },
  });

  res.json({ success: true, message: 'Profile updated successfully.', user: publicUser(user) });
});

module.exports = { getProfile, updateProfile };
