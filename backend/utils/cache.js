const NodeCache = require('node-cache');

/**
 * Shared in-memory cache instance with a 60-second TTL for Task 5(a).
 * Single key 'doctors:all' keeps cache invalidation atomic on doctor updates.
 */
const cache = new NodeCache({
  stdTTL: 60,
  checkperiod: 120,
  useClones: true,
});

const DOCTORS_CACHE_KEY = 'doctors:all';

module.exports = {
  cache,
  DOCTORS_CACHE_KEY,
};
