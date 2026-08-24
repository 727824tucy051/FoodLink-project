const router = require('express').Router();
const { uploadImage } = require('../controllers/uploadController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/image', authenticate, upload.single('image'), uploadImage);

module.exports = router;
