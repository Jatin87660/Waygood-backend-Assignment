const router = require('express').Router();
const { getRecommendations } = require('../controllers/recommendationController');
const { protect } = require('../middleware/auth');
const cacheMiddleware = require('../middleware/cache');

// Auth optional — uses profile if logged in
router.get(
  '/',
  protect,
  cacheMiddleware(600, req => `reco:${req.user._id}:${req.originalUrl}`),
  getRecommendations
);

module.exports = router;
