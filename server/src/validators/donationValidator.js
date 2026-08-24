const ApiError = require('../utils/ApiError');

function validateDonation(body, { isUpdate = false } = {}) {
  const errors = {};
  const required = ['foodName', 'categoryId', 'quantity', 'quantityUnit', 'foodType',
    'preparedAt', 'expiresAt', 'pickupStart', 'pickupEnd', 'pickupAddress', 'city'];

  if (!isUpdate) {
    required.forEach((field) => {
      if (body[field] === undefined || body[field] === null || body[field] === '') {
        errors[field] = 'This field is required.';
      }
    });
  }

  if (body.quantity !== undefined && Number(body.quantity) <= 0) {
    errors.quantity = 'Quantity must be a positive number.';
  }

  if (body.preparedAt && body.expiresAt) {
    if (new Date(body.expiresAt) <= new Date(body.preparedAt)) {
      errors.expiresAt = 'Expiry date must be after the preparation date/time.';
    }
  }

  if (body.pickupStart && body.pickupEnd) {
    if (new Date(body.pickupEnd) <= new Date(body.pickupStart)) {
      errors.pickupEnd = 'Pickup end time must be after pickup start time.';
    }
  }

  if (Object.keys(errors).length) {
    throw new ApiError(400, 'Please fix the highlighted fields.', errors);
  }
}

module.exports = { validateDonation };
