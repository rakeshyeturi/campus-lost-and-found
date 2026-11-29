const router = require('express').Router();
const { Item, Claim } = require('../models');
const { auth } = require('../middleware');

// submit a claim
router.post('/', auth, async (req, res, next) => {
  try {
    const { itemId, message } = req.body;
    if (!itemId || !message) return res.status(400).json({ message: 'Item and message are required' });
    const item = await Item.findById(itemId).catch(() => null);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.status !== 'open') return res.status(400).json({ message: 'This item is no longer open' });
    if (String(item.owner) === req.user.id) return res.status(400).json({ message: 'You cannot claim your own item' });
    if (await Claim.findOne({ item: itemId, claimant: req.user.id }))
      return res.status(409).json({ message: 'You already claimed this item' });
    res.status(201).json(await Claim.create({ item: itemId, claimant: req.user.id, message }));
  } catch (e) { next(e); }
});

// claims I made
router.get('/mine', auth, async (req, res, next) => {
  try { res.json(await Claim.find({ claimant: req.user.id }).populate('item', 'title type').sort({ createdAt: -1 })); }
  catch (e) { next(e); }
});

// claims on items I posted
router.get('/received', auth, async (req, res, next) => {
  try {
    const myItems = await Item.find({ owner: req.user.id }).select('_id');
    res.json(await Claim.find({ item: { $in: myItems } }).populate('item', 'title').populate('claimant', 'name email').sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

// approve or reject (item owner or admin)
router.put('/:id/status', auth, async (req, res, next) => {
  try {
    if (!['approved', 'rejected'].includes(req.body.status)) return res.status(400).json({ message: 'Status must be approved or rejected' });
    const claim = await Claim.findById(req.params.id).populate('item');
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    if (String(claim.item.owner) !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not allowed' });
    claim.status = req.body.status;
    await claim.save();
    if (req.body.status === 'approved') { claim.item.status = 'claimed'; await claim.item.save(); }
    res.json(claim);
  } catch (e) { next(e); }
});

module.exports = router;