const router = require('express').Router();
const {
  getUniversities, getUniversity, getPrograms, getCountries, getFields,
} = require('../controllers/universityController');
const { protect } = require('../middleware/auth');
const cacheMiddleware = require('../middleware/cache');

// Public routes with caching
router.get('/', cacheMiddleware(120, req => `unis:${req.originalUrl}`), getUniversities);
router.get('/countries', getCountries);
router.get('/fields', getFields);
router.get('/:id', cacheMiddleware(300, req => `uni:${req.params.id}`), getUniversity);
router.get('/:id/programs', getPrograms);

module.exports = router;
