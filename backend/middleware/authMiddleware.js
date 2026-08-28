const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'spendwise_super_secure_jwt_secret_key_2026_finance_app'
      );

      // Fetch user without password
      const user = await User.findById(decoded.userId).select('-password');
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User no longer exists or authorization token is invalid.',
        });
      }

      // Block unverified accounts from accessing protected routes
      if (!user.isVerified) {
        return res.status(403).json({
          success: false,
          isUnverified: true,
          email: user.email,
          message: 'Email address not verified. Please verify your account to continue.',
        });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Auth verification error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed or expired.',
      });
    }
  } else {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no bearer token provided.',
    });
  }
};

module.exports = { protect };
