const jwt = require('jsonwebtoken');
const config = require('../config');

function generateToken(userId) {
  const [primarySecret] = config.security.jwtSecrets;
  return jwt.sign(
    { sub: userId },
    primarySecret,
    {
      expiresIn: config.security.jwtExpiry,
      ...(config.security.audience ? { audience: config.security.audience } : {}),
      ...(config.security.issuer ? { issuer: config.security.issuer } : {}),
    }
  );
}

function verifyToken(token) {
  let lastError;
  for (const secret of config.security.jwtSecrets) {
    try {
      return jwt.verify(token, secret, {
        algorithms: ['HS256'],
        ...(config.security.audience ? { audience: config.security.audience } : {}),
        ...(config.security.issuer ? { issuer: config.security.issuer } : {}),
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('Invalid token');
}

module.exports = { generateToken, verifyToken };
