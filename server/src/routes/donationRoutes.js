const router = require('express').Router();
const {
  listDonations, getDonation, createDonation, updateDonation, deleteDonation, myDonations,
} = require('../controllers/donationController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', listDonations);
router.get('/mine/list', authenticate, authorize('DONOR'), myDonations);
router.get('/:id', getDonation);
router.post('/', authenticate, authorize('DONOR'), createDonation);
router.put('/:id', authenticate, authorize('DONOR'), updateDonation);
router.delete('/:id', authenticate, authorize('DONOR'), deleteDonation);

module.exports = router;
