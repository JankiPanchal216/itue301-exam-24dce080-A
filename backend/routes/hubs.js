const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });
const key = 'hubs:all';
let cacheVersion = 0;

router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const cached = cache.get(key);
  if (cached !== undefined) {
    return res.set('X-Cache', 'HIT').json({ success: true, hubs: cached });
  }

  const version = cacheVersion;
  const hubs = await Hub.find().sort({ name: 1 }).lean();
  if (version === cacheVersion) cache.set(key, hubs);
  res.set('X-Cache', 'MISS').json({ success: true, hubs });
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findOneAndUpdate(
    { _id: req.params.id },
    [{ $set: { isOperational: { $not: [{ $ifNull: ['$isOperational', true] }] } } }],
    { new: true, updatePipeline: true },
  );
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });

  // A GET already in progress must not repopulate the invalidated cache.
  cacheVersion += 1;
  cache.del(key);
  res.json({ success: true, hub });
});

module.exports = router;
