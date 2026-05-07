const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { generateReferralCode } = require('../utils/generateCode');
const { sendEmail, welcomeEmail, resetPasswordEmail } = require('../utils/sendEmail');

const registerUser = async (userData) => {
  const { name, email, phone, password, role, referredBy } = userData;

  if (!name || !email || !phone || !password) throw new Error('Please fill all required fields');
  if (password.length < 6) throw new Error('Password must be at least 6 characters');

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new Error('Email already registered. Please login.');

  if (referredBy) {
    const referrer = await User.findOne({ referralCode: referredBy.toUpperCase() });
    if (!referrer) throw new Error('Invalid referral code');
  }

  const referralCode = await generateReferralCode(name);

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role,
    referralCode,
    referredBy: referredBy ? referredBy.toUpperCase() : null,
  });

  const emailTemplate = welcomeEmail(name, referralCode, process.env.FRONTEND_URL || process.env.APP_URL || '');
  await sendEmail({ to: email, ...emailTemplate });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

  return { user, token };
};

const loginUser = async (email, password) => {
  if (!email || !password) throw new Error('Please enter email and password');

  const user = await User.findOne({ email });
  if (!user) throw new Error('Invalid email or password');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new Error('Invalid email or password');

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

  return { user, token };
};

// ── Forgot Password ────────────────────────────────────────────────────────────
// Generates a short-lived JWT, sends reset link via email.
// Always returns the same response (no email enumeration).
const forgotPassword = async (email) => {
  if (!email) throw new Error('Email is required');

  const user = await User.findOne({ email: email.toLowerCase().trim() });

  // Send email only if user exists, but don't leak that fact in the response
  if (user) {
    const resetToken = jwt.sign(
      { id: user._id, purpose: 'password_reset' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const baseUrl = process.env.FRONTEND_URL || process.env.APP_URL || '';
    const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;
    const tpl = resetPasswordEmail(user.name, resetUrl);
    await sendEmail({ to: user.email, ...tpl });
  }

  return { sent: true };
};

const resetPassword = async (token, newPassword) => {
  if (!token || !newPassword) throw new Error('Token and new password are required');
  if (newPassword.length < 6) throw new Error('Password must be at least 6 characters');

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new Error('Reset link is invalid or has expired. Please request a new one.');
  }
  if (decoded.purpose !== 'password_reset') {
    throw new Error('Invalid reset token');
  }

  const user = await User.findById(decoded.id);
  if (!user) throw new Error('User not found');

  // pre('save') hook in User model will hash this
  user.password = newPassword;
  await user.save();

  return { success: true };
};

module.exports = { registerUser, loginUser, forgotPassword, resetPassword };
