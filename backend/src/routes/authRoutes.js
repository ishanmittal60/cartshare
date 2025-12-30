const express = require('express');
const authGuard = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { authSchemas } = require('../validation/schemas');
const {
  signup,
  loginWithPassword,
  requestOtp,
  loginWithOtp,
  getProfile,
} = require('../controllers/authController');

const router = express.Router();

router.post('/signup', validateRequest({ body: authSchemas.signupBody }), signup);
router.post('/login', validateRequest({ body: authSchemas.loginBody }), loginWithPassword);
router.post('/request-otp', validateRequest({ body: authSchemas.otpRequestBody }), requestOtp);
router.post('/login-otp', validateRequest({ body: authSchemas.otpLoginBody }), loginWithOtp);
router.get('/me', authGuard, getProfile);

module.exports = router;
