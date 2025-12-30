const bcrypt = require('bcryptjs');

function generateOtp(length = 6) {
  const min = 10 ** (length - 1);
  const max = 10 ** length - 1;
  return `${Math.floor(Math.random() * (max - min + 1) + min)}`;
}

async function hashOtp(otp) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
}

async function verifyOtp(otp, hashedOtp) {
  if (!otp || !hashedOtp) return false;
  return bcrypt.compare(otp, hashedOtp);
}

module.exports = { generateOtp, hashOtp, verifyOtp };
