const router = require('express').Router();
const {
  dashboard, listUsers, updateUserStatus, listAllDonations, removeDonation, listAllRequests,
} = require('../controllers/adminController');
const { createCategory, deleteCategory } = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', dashboard);

router.get('/users', listUsers);
router.put('/users/:id/status', updateUserStatus);

router.get('/donations', listAllDonations);
router.put('/donations/:id/remove', removeDonation);

router.get('/requests', listAllRequests);

router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
