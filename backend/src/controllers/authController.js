const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateToken } = require('../utils/token');
const { generateOtp, hashOtp, verifyOtp } = require('../utils/otp');
const config = require('../config');
const AppError = require('../errors/AppError');
const { deliverOtp } = require('../services/otpService');

async function signup(req, res, next) {
  try {
    const { name, email, phone, hostel, password } = req.body;
    if (!name || !email || !phone || !password) {
      throw new AppError('Missing required fields', 400, 'AUTH_MISSING_FIELDS');
    }

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('Email already registered', 409, 'AUTH_EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, phone, hostel, passwordHash });
    const token = generateToken(user._id);

    res.status(201).json({ token, user: user.toPublicProfile() });
  } catch (error) {
    next(error);
  }
}

async function loginWithPassword(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError('Invalid credentials', 401, 'AUTH_INVALID_CREDENTIALS');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid credentials', 401, 'AUTH_INVALID_CREDENTIALS');
    }

    const token = generateToken(user._id);
    res.json({ token, user: user.toPublicProfile() });
  } catch (error) {
    next(error);
  }
}

async function requestOtp(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError('User not found', 404, 'AUTH_USER_NOT_FOUND');
    }

    const otp = generateOtp();
    user.otpCode = await hashOtp(otp);
    const ttlMinutes = config.otp.expiresInMinutes;
    user.otpExpires = new Date(Date.now() + ttlMinutes * 60 * 1000);
    await user.save();

    const shouldRevealOtp = config.env !== 'production';
    try {
      await deliverOtp({ email, otp });
    } catch (otpError) {
      if (config.env === 'production') throw otpError;
    }

    res.json({ message: 'OTP sent successfully', otpPreview: shouldRevealOtp ? otp : undefined });
  } catch (error) {
    next(error);
  }
}

async function loginWithOtp(req, res, next) {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.otpCode) {
      throw new AppError('OTP not requested', 400, 'OTP_NOT_REQUESTED');
    }

    if (!user.otpExpires || user.otpExpires < new Date()) {
      throw new AppError('OTP expired', 400, 'OTP_EXPIRED');
    }

    const isValid = await verifyOtp(otp, user.otpCode);
    if (!isValid) {
      throw new AppError('Invalid OTP', 400, 'OTP_INVALID');
    }

    user.otpCode = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = generateToken(user._id);
    res.json({ token, user: user.toPublicProfile() });
  } catch (error) {
    next(error);
  }
}

async function getProfile(req, res) {
  res.json({ user: req.user });
}

module.exports = {
  signup,
  loginWithPassword,
  requestOtp,
  loginWithOtp,
  getProfile,
};
