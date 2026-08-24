const ApiError = require('../utils/ApiError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s]{7,15}$/;

function validateRegister(body) {
  const errors = {};
  const { name, email, password, role, phone } = body;

  if (!name || name.trim().length < 2) errors.name = 'Name must be at least 2 characters.';
  if (!email || !EMAIL_RE.test(email)) errors.email = 'A valid email is required.';
  if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters.';
  if (!['DONOR', 'NGO'].includes(role)) errors.role = 'Role must be either DONOR or NGO.';
  if (phone && !PHONE_RE.test(phone)) errors.phone = 'Enter a valid phone number.';

  if (Object.keys(errors).length) {
    throw new ApiError(400, 'Please fix the highlighted fields.', errors);
  }
}

function validateLogin(body) {
  const errors = {};
  if (!body.email || !EMAIL_RE.test(body.email)) errors.email = 'A valid email is required.';
  if (!body.password) errors.password = 'Password is required.';
  if (Object.keys(errors).length) {
    throw new ApiError(400, 'Please fix the highlighted fields.', errors);
  }
}

module.exports = { validateRegister, validateLogin, EMAIL_RE, PHONE_RE };
