const referralService = require('../services/referralService');
const User = require('../models/User');

// ── GET /referrals/validate/:code ──────────────────────────────────────────────
const validate = async (req, res) => {
  try {
    const user = await referralService.validateReferralCode(req.params.code);
    res.json({
      valid: true,
      referrerName: user.name,
      message: `✅ Valid code! Referred by ${user.name}`,
    });
  } catch (err) {
    if (err.message === 'This referral code does not exist.') {
      return res.status(404).json({ valid: false, message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// ── GET /referrals/my-code ─────────────────────────────────────────────────────
const getMyCode = async (req, res) => {
  try {
    const details = await referralService.getMyReferralDetails(req.user._id, process.env.FRONTEND_URL);
    res.json(details);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ── GET /referrals/my-stats ────────────────────────────────────────────────────
// Returns logged-in user's stats + recent referred users list
const getMyStats = async (req, res) => {
  try {
    const me = await User.findById(req.user._id).select(
      'name referralCode totalEarnings pendingEarnings totalLeads'
    );
    if (!me) return res.status(404).json({ message: 'User not found' });

    // All users who signed up using this person's referral code
    const referredUsers = await User.find({ referredBy: me.referralCode })
      .select('name email phone createdAt isActive totalLeads')
      .sort({ createdAt: -1 });

    res.json({
      referralCode:    me.referralCode,
      totalEarnings:   me.totalEarnings,
      pendingEarnings: me.pendingEarnings,
      totalLeads:      referredUsers.length, // live count from DB
      referredUsers,
    });
  } catch (err) {
    console.error('getMyStats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ── GET /referrals/my-referrals ────────────────────────────────────────────────
// Paginated + filterable list of users referred by the logged-in user
const getMyReferrals = async (req, res) => {
  try {
    const me = await User.findById(req.user._id).select('referralCode');
    if (!me) return res.status(404).json({ message: 'User not found' });

    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    // Build filter
    const filter = { referredBy: me.referralCode };
    if (req.query.status === 'active')   filter.isActive = true;
    if (req.query.status === 'inactive') filter.isActive = false;

    const [referrals, total] = await Promise.all([
      User.find(filter)
        .select('name email phone createdAt isActive totalLeads')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({
      data: referrals,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('getMyReferrals error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { validate, getMyCode, getMyStats, getMyReferrals };