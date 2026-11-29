const router = require('express').Router();
const { Item } = require('../models');
const { auth, upload } = require('../middleware');

const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/items?q=&category=&location=&type=&status=&sort=newest|oldest
router.get('/', async (req, res, next) => {
  try {
    const { q, category, location, type, status, sort } = req.query;
    const filter = {};
    if (q) filter.$or = [{ title: new RegExp(escapeRegex(q), 'i') }, { description: new RegExp(escapeRegex(q), 'i') }];
    if (category) filter.category = category;
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (location) filter.location = new RegExp(escapeRegex(location), 'i');
    const items = await Item.find(filter).sort({ date: sort === 'oldest' ? 1 : -1 }).populate('owner', 'name');
    res.json(items);
  } catch (e) { next(e); }
});

router.get('/mine', auth, async (req, res, next) => {
  try { res.json(await Item.find({ owner: req.user.id }).sort({ createdAt: -1 })); } catch (e) { next(e); }
});

// custom feature: duplicate / possible match alert
router.get('/similar', async (req, res, next) => {
  try {
    const words = (req.query.title || '').split(/\s+/).filter(w => w.length > 2).map(escapeRegex);
    if (!words.length) return res.json([]);
    const items = await Item.find({
      title: new RegExp(words.join('|'), 'i'),
      category: req.query.category,
      status: 'open'
    }).limit(5).select('title type location date');
    res.json(items);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('owner', 'name');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (e) { e.status = 400; e.message = 'Invalid item id'; next(e); }
});

router.post('/', auth, upload.single('image'), async (req, res, next) => {
  try {
    const { title, category, description, location, date, type } = req.body;
    if (!title || !category || !description || !location || !date || !['lost', 'found'].includes(type))
      return res.status(400).json({ message: 'Please fill all required fields' });
    const item = await Item.create({
      title, category, description, location, date, type,
      image: req.file ? '/uploads/' + req.file.filename : undefined,
      owner: req.user.id
    });
    res.status(201).json(item);
  } catch (e) { next(e); }
});

// owner or admin can update / delete
async function ownerOrAdmin(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.owner) !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not allowed' });
    req.item = item;
    next();
  } catch (e) { res.status(400).json({ message: 'Invalid item id' }); }
}

router.put('/:id', auth, ownerOrAdmin, async (req, res, next) => {
  try {
    ['title', 'category', 'description', 'location', 'date', 'status'].forEach(k => {
      if (req.body[k]) req.item[k] = req.body[k];
    });
    await req.item.save();
    res.json(req.item);
  } catch (e) { next(e); }
});

router.delete('/:id', auth, ownerOrAdmin, async (req, res, next) => {
  try { await req.item.deleteOne(); res.json({ message: 'Item deleted' }); } catch (e) { next(e); }
});

module.exports = router;