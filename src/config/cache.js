const NodeCache = require('node-cache');
const logger = require('../utils/logger');

// In-memory fallback cache (TTL in seconds)
const memoryCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

let redisClient = null;

// Try to connect Redis; silently fall back to memory cache
const initRedis = async () => {
  if (!process.env.REDIS_URL) return;
  try {
    const Redis = require('ioredis');
    redisClient = new Redis(process.env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
    });
    await redisClient.connect();
    logger.info('Redis connected');
  } catch {
    logger.warn('Redis unavailable — using in-memory cache');
    redisClient = null;
  }
};

const cache = {
  async get(key) {
    try {
      if (redisClient) {
        const val = await redisClient.get(key);
        return val ? JSON.parse(val) : null;
      }
      return memoryCache.get(key) || null;
    } catch {
      return null;
    }
  },

  async set(key, value, ttlSeconds = 300) {
    try {
      if (redisClient) {
        await redisClient.setex(key, ttlSeconds, JSON.stringify(value));
      } else {
        memoryCache.set(key, value, ttlSeconds);
      }
    } catch (err) {
      logger.warn(`Cache set failed: ${err.message}`);
    }
  },

  async del(key) {
    try {
      if (redisClient) await redisClient.del(key);
      else memoryCache.del(key);
    } catch {}
  },

  async delPattern(pattern) {
    try {
      if (redisClient) {
        const keys = await redisClient.keys(pattern);
        if (keys.length) await redisClient.del(...keys);
      } else {
        const keys = memoryCache.keys().filter(k => k.includes(pattern.replace('*', '')));
        keys.forEach(k => memoryCache.del(k));
      }
    } catch {}
  },
};

module.exports = { cache, initRedis };
