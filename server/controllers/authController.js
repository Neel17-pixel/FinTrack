import crypto from 'crypto';
import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';

export async function register(req, res) {
  const { name, email, password, currency } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    currency: currency || 'INR',
  });

  const token = signToken(user._id);
  res.status(201).json({ token, user: user.toSafeObject() });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const token = signToken(user._id);
  res.json({ token, user: user.toSafeObject() });
}

export async function forgotPassword(req, res) {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email address is required.' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    // Generic response to avoid account enumeration
    return res.json({
      message: 'If an account exists for that email, reset instructions have been generated.',
    });
  }

  const rawToken = crypto.randomBytes(20).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 min
  await user.save({ validateBeforeSave: false });

  const response = {
    message: 'Password reset token generated. Valid for 15 minutes.',
  };

  if (process.env.NODE_ENV !== 'production') {
    response.resetToken = rawToken;
  }

  res.json(response);
}

export async function resetPassword(req, res) {
  const { token, password } = req.body;
  if (!token || !password) {
    return res.status(400).json({ message: 'Reset token and new password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    return res.status(400).json({ message: 'Reset token is invalid or has expired.' });
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ message: 'Password has been reset successfully.' });
}

export async function getMe(req, res) {
  res.json({ user: req.user.toSafeObject() });
}

export async function updateProfile(req, res) {
  const { name, email, currency, occupation } = req.body;

  if (email && email.trim().toLowerCase() !== req.user.email) {
    const duplicate = await User.findOne({
      email: email.trim().toLowerCase(),
      _id: { $ne: req.user._id },
    });
    if (duplicate) {
      return res.status(409).json({ message: 'Email is already in use by another account.' });
    }
    req.user.email = email.trim().toLowerCase();
  }

  if (name !== undefined) req.user.name = name.trim();
  if (currency !== undefined) req.user.currency = currency;
  if (occupation !== undefined) req.user.occupation = occupation.trim();

  await req.user.save();
  res.json({ user: req.user.toSafeObject() });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Current and new passwords are required.' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters.' });
  }

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return res.status(401).json({ message: 'Current password is incorrect.' });
  }

  user.password = newPassword;
  await user.save();

  res.json({ message: 'Password updated successfully.' });
}
