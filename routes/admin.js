const router = require('express').Router();
const { User, Item, Claim } = require('../models');
const { auth, admin } = require('../middleware');

router.use(auth, admin);

router.get('/stats', async (req, res, next) => {
  try {
    res.json({
      users: await User.countDocuments(),
      lost: await Item.countDocuments({ type: 'lost' }),
      found: await Item.countDocuments({ type: 'found' }),
      returned: await Item.countDocuments({ status: 'returned' }),
      pendingClaims: await Claim.countDocuments({ status: 'pending' })
    });
  } catch (e) { next(e); }
});

router.get('/claims', async (req, res, next) => {
  try { res.json(await Claim.find().populate('item', 'title').populate('claimant', 'name').sort({ createdAt: -1 })); }
  catch (e) { next(e); }
});

module.exports = router;