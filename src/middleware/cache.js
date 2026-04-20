const { cache } = require('../config/cache');

/**
 * Cache middleware factory
 * @param {number} ttl - Cache TTL in seconds
 * @param {function} keyFn - Function to derive cache key from req
 */
const cacheMiddleware = (ttl = 300, keyFn = null) => async (req, res, next) => {
  const key = keyFn ? keyFn(req) : `route:${req.originalUrl}`;

  const cached = await cache.get(key);
  if (cached) {
    return res.status(200).json({ ...cached, fromCache: true });
  }

  // Intercept res.json to cache the response
  const originalJson = res.json.bind(res);
  res.json = async (body) => {
    if (res.statusCode === 200 && body?.success) {
      await cache.set(key, body, ttl);
    }
    return originalJson(body);
  };

  next();
};

module.exports = cacheMiddleware;
