const router = require('express').Router();
const { createRequest, listRequests, getRequest, updateRequestStatus } = require('../controllers/requestController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.post('/', authorize('NGO'), createRequest);
router.get('/', listRequests);
router.get('/:id', getRequest);
router.put('/:id/status', updateRequestStatus);

module.exports = router;
