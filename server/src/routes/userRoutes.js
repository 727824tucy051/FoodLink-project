const router = require('express').Router();
const { getProfile, updateProfile } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

module.exports = router;
