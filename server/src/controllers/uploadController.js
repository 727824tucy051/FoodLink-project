const { clientUrl } = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/uploads/image
// Stores the image on local disk and returns its public URL. If Cloudinary credentials are
// configured (see config/env.js), swap this implementation to stream req.file.buffer to
// Cloudinary's uploader and return the secure_url instead - the rest of the app only
// depends on receiving a URL back, so no other code needs to change.
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file was provided.');
  const protocol = req.protocol;
  const host = req.get('host');
  const url = `${protocol}://${host}/uploads/${req.file.filename}`;
  res.status(201).json({ success: true, url });
});

module.exports = { uploadImage };
