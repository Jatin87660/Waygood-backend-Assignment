const router = require('express').Router();
const {
  apply, getApplications, getApplication, updateStatus, getStats,
  applyRules, updateStatusRules,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(protect); // all application routes require auth

router.post('/', applyRules, validate, apply);
router.get('/', getApplications);
router.get('/stats', authorize('counselor', 'admin'), getStats);
router.get('/:id', getApplication);
router.patch('/:id/status', updateStatusRules, validate, updateStatus);

module.exports = router;
