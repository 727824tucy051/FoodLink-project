const ApiError = require('../utils/ApiError');

function validateRequest(body) {
  const errors = {};
  if (!body.donationId) errors.donationId = 'Donation is required.';
  if (!body.requestedQuantity || Number(body.requestedQuantity) <= 0) {
    errors.requestedQuantity = 'Requested quantity must be a positive number.';
  }
  if (!body.beneficiaries || Number(body.beneficiaries) <= 0) {
    errors.beneficiaries = 'Number of beneficiaries must be a positive number.';
  }
  if (Object.keys(errors).length) {
    throw new ApiError(400, 'Please fix the highlighted fields.', errors);
  }
}

const VALID_TRANSITIONS = {
  PENDING: ['APPROVED', 'REJECTED', 'CANCELLED'],
  APPROVED: ['READY_FOR_PICKUP', 'CANCELLED'],
  READY_FOR_PICKUP: ['COMPLETED', 'CANCELLED'],
  REJECTED: [],
  COMPLETED: [],
  CANCELLED: [],
};

function assertValidTransition(from, to) {
  const allowed = VALID_TRANSITIONS[from] || [];
  if (!allowed.includes(to)) {
    throw new ApiError(400, `Cannot move a request from ${from} to ${to}.`);
  }
}

module.exports = { validateRequest, assertValidTransition, VALID_TRANSITIONS };
