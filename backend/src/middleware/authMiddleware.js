const User = require('../models/User');
const { verifyToken } = require('../utils/token');
const AppError = require('../errors/AppError');

async function authGuard(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

    if (!token) {
      throw new AppError('Authentication token missing', 401, 'AUTH_TOKEN_MISSING');
    }

    const payload = verifyToken(token);
    const user = await User.findById(payload.sub).select('-passwordHash -otpCode -otpExpires');
    if (!user) {
      throw new AppError('User not found', 401, 'AUTH_USER_NOT_FOUND');
    }

    req.user = user;
    next();
  } catch (error) {
    next(new AppError('Invalid or expired token', 401, 'AUTH_INVALID_TOKEN'));
  }
}

module.exports = authGuard;
