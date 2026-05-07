const authService = require('../services/authService');

// ── POST /auth/register ────────────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { user, token } = await authService.registerUser(req.body);
    res.status(201).json({
      message: '✅ Account created successfully!',
      token,
      user: {
        id:              user._id,
        name:            user.name,
        email:           user.email,
        phone:           user.phone,
        role:            user.role,
        referralCode:    user.referralCode,
        totalEarnings:   user.totalEarnings,
        pendingEarnings: user.pendingEarnings,
      },
    });
  } catch (err) {
    const knownErrors = [
      'Please fill all required fields',
      'Password must be at least 6 characters',
      'Email already registered. Please login.',
      'Invalid referral code',
    ];
    if (knownErrors.includes(err.message)) {
      return res.status(400).json({ message: err.message });
    }
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// ── POST /auth/login ───────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { user, token } = await authService.loginUser(req.body.email, req.body.password);
    res.json({
      message: '✅ Logged in successfully',
      token,
      user: {
        id:              user._id,
        name:            user.name,
        email:           user.email,
        phone:           user.phone,
        role:            user.role,
        referralCode:    user.referralCode,
        totalEarnings:   user.totalEarnings,
        pendingEarnings: user.pendingEarnings,
      },
    });
  } catch (err) {
    const knownErrors = [
      'Please enter email and password',
      'Invalid email or password',
    ];
    if (knownErrors.includes(err.message)) {
      return res.status(400).json({ message: err.message });
    }
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// ── POST /auth/forgot-password ─────────────────────────────────────────────────
const forgotPassword = async (req, res) => {
  try {
    await authService.forgotPassword(req.body.email);
    // Always say success — prevents email enumeration
    res.json({
      message:
        'If an account with that email exists, a password reset link has been sent. Please check your inbox.',
    });
  } catch (err) {
    if (err.message === 'Email is required') {
      return res.status(400).json({ message: err.message });
    }
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// ── POST /auth/reset-password ──────────────────────────────────────────────────
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    await authService.resetPassword(token, password);
    res.json({ message: '✅ Password updated successfully. Please login with your new password.' });
  } catch (err) {
    const knownErrors = [
      'Token and new password are required',
      'Password must be at least 6 characters',
      'Reset link is invalid or has expired. Please request a new one.',
      'Invalid reset token',
      'User not found',
    ];
    if (knownErrors.includes(err.message)) {
      return res.status(400).json({ message: err.message });
    }
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

module.exports = { register, login, forgotPassword, resetPassword };
