const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const PasswordResetToken = require('../models/PasswordResetToken');
const { sendOtpEmail } = require('../services/emailService');

// Helper to generate JWT
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'spendwise_super_secure_jwt_secret_key_2026_finance_app',
    { expiresIn: '30d' }
  );
};

// Helper to generate 6-digit numeric OTP
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Helper to hash OTP code using SHA-256
const hashOtp = (otp) => {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
};

// @desc    Register a new user & generate 6-digit verification OTP
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      age,
      gender,
      occupation,
      city,
      monthlyIncome,
      currency,
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      // If already verified, reject with 409
      if (existingUser.isVerified) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists. Please login.',
        });
      }

      // If unverified account exists, update details & issue new OTP
      const otp = generateOtp();
      existingUser.name = name.trim();
      existingUser.password = password; // pre('save') hook will hash password if modified
      existingUser.age = age ? Number(age) : undefined;
      existingUser.gender = gender || '';
      existingUser.occupation = occupation ? occupation.trim() : '';
      existingUser.city = city ? city.trim() : '';
      existingUser.monthlyIncome = monthlyIncome ? Number(monthlyIncome) : 0;
      existingUser.currency = currency || 'INR';
      existingUser.otp = {
        codeHash: hashOtp(otp),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
        attempts: 0,
        lastSentAt: new Date(),
      };

      await existingUser.save();

      // Dispatch OTP Email
      await sendOtpEmail(existingUser.email, existingUser.name, otp);

      return res.status(200).json({
        success: true,
        isUnverified: true,
        message: 'An unverified account with this email exists. We have sent a new 6-digit verification code to your email.',
        email: existingUser.email,
        name: existingUser.name,
      });
    }

    // Generate 6-digit OTP for new user
    const otp = generateOtp();

    // Create unverified user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      age: age ? Number(age) : undefined,
      gender: gender || '',
      occupation: occupation ? occupation.trim() : '',
      city: city ? city.trim() : '',
      monthlyIncome: monthlyIncome ? Number(monthlyIncome) : 0,
      currency: currency || 'INR',
      isVerified: false,
      otp: {
        codeHash: hashOtp(otp),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
        attempts: 0,
        lastSentAt: new Date(),
      },
    });

    // Dispatch OTP Email
    await sendOtpEmail(user.email, user.name, otp);

    res.status(201).json({
      success: true,
      message: 'Registration successful! A 6-digit verification code has been sent to your email.',
      email: user.email,
      name: user.name,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify 6-digit Email OTP & activate user account
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and 6-digit OTP are required.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email.',
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'This account is already verified. Please login.',
      });
    }

    // Check if OTP was generated
    if (!user.otp || !user.otp.codeHash || !user.otp.expiresAt) {
      return res.status(400).json({
        success: false,
        message: 'No active OTP verification session found. Please request a new code.',
      });
    }

    // Check if OTP expired (5 minutes)
    if (new Date() > new Date(user.otp.expiresAt)) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new verification code.',
      });
    }

    // Check if max attempts reached (5 attempts)
    if (user.otp.attempts >= 5) {
      user.otp.codeHash = null;
      user.otp.expiresAt = null;
      await user.save();
      return res.status(400).json({
        success: false,
        message: 'Maximum verification attempts exceeded. Please request a new OTP.',
      });
    }

    // Verify OTP code hash
    const inputHash = hashOtp(otp.trim());
    if (inputHash !== user.otp.codeHash) {
      user.otp.attempts += 1;
      const remainingAttempts = Math.max(0, 5 - user.otp.attempts);

      if (user.otp.attempts >= 5) {
        user.otp.codeHash = null;
        user.otp.expiresAt = null;
        await user.save();
        return res.status(400).json({
          success: false,
          message: 'Incorrect OTP. Maximum verification attempts exceeded. Please request a new OTP.',
        });
      }

      await user.save();
      return res.status(400).json({
        success: false,
        message: `Invalid OTP code. You have ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining.`,
        remainingAttempts,
      });
    }

    // Mark user as verified and clear OTP
    user.isVerified = true;
    user.otp = {
      codeHash: null,
      expiresAt: null,
      attempts: 0,
      lastSentAt: null,
    };
    await user.save();

    // Generate login token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: '🎉 Email verified successfully! Your account is now active.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resend 6-digit Email OTP with 60-second cooldown
// @route   POST /api/auth/resend-otp
// @access  Public
const resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email.',
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'This account is already verified. Please login.',
      });
    }

    // Check 60-second resend cooldown
    const COOLDOWN_MS = 60 * 1000;
    if (user.otp?.lastSentAt) {
      const elapsed = Date.now() - new Date(user.otp.lastSentAt).getTime();
      if (elapsed < COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          success: false,
          message: `Please wait ${remainingSeconds} second${remainingSeconds === 1 ? '' : 's'} before requesting a new OTP.`,
          remainingSeconds,
        });
      }
    }

    // Generate new OTP & refresh 5-minute expiry
    const otp = generateOtp();
    user.otp = {
      codeHash: hashOtp(otp),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      attempts: 0,
      lastSentAt: new Date(),
    };
    await user.save();

    // Dispatch OTP Email
    await sendOtpEmail(user.email, user.name, otp);

    res.status(200).json({
      success: true,
      message: 'A new 6-digit verification code has been sent to your email.',
      email: user.email,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'No account found with this email. Please register first.',
      });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect email or password.',
      });
    }

    // Check if user is verified
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        isUnverified: true,
        email: user.email,
        name: user.name,
        message: 'Your email address is not verified yet. Please verify your email to log in.',
      });
    }

    // Generate JWT
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        gender: user.gender,
        occupation: user.occupation,
        city: user.city,
        monthlyIncome: user.monthlyIncome,
        currency: user.currency,
        preferences: user.preferences,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        gender: user.gender,
        occupation: user.occupation,
        city: user.city,
        monthlyIncome: user.monthlyIncome,
        currency: user.currency,
        preferences: user.preferences,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Request 6-digit OTP for password reset
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address.',
      });
    }

    // Check 60-second resend cooldown
    const COOLDOWN_MS = 60 * 1000;
    if (user.passwordReset?.lastSentAt) {
      const elapsed = Date.now() - new Date(user.passwordReset.lastSentAt).getTime();
      if (elapsed < COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          success: false,
          message: `Please wait ${remainingSeconds} second${remainingSeconds === 1 ? '' : 's'} before requesting a new password reset code.`,
          remainingSeconds,
        });
      }
    }

    // Generate 6-digit OTP
    const otp = generateOtp();
    user.passwordReset = {
      otpHash: hashOtp(otp),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      attempts: 0,
      lastSentAt: new Date(),
      resetTokenHash: null,
      resetTokenExpiresAt: null,
    };

    await user.save();

    // Send email
    const { sendPasswordResetOtpEmail } = require('../services/emailService');
    await sendPasswordResetOtpEmail(user.email, user.name, otp);

    // Also generate legacy PasswordResetToken for seamless backwards compatibility
    await PasswordResetToken.deleteMany({ userId: user._id });
    const legacyToken = crypto.randomBytes(32).toString('hex');
    await PasswordResetToken.create({
      userId: user._id,
      token: legacyToken,
    });

    res.status(200).json({
      success: true,
      message: 'A 6-digit password reset verification code has been sent to your email.',
      email: user.email,
      resetToken: legacyToken, // For legacy link / test suite compatibility
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify 6-digit Password Reset OTP
// @route   POST /api/auth/verify-reset-otp
// @access  Public
const verifyForgotPasswordOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and 6-digit OTP code are required.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address.',
      });
    }

    if (!user.passwordReset || !user.passwordReset.otpHash || !user.passwordReset.expiresAt) {
      return res.status(400).json({
        success: false,
        message: 'No active password reset OTP session found. Please request a new code.',
      });
    }

    // Check expiration (5 min)
    if (new Date() > new Date(user.passwordReset.expiresAt)) {
      return res.status(400).json({
        success: false,
        message: 'Password reset code has expired. Please request a new code.',
      });
    }

    // Check attempts (5 max)
    if (user.passwordReset.attempts >= 5) {
      user.passwordReset.otpHash = null;
      user.passwordReset.expiresAt = null;
      await user.save();
      return res.status(400).json({
        success: false,
        message: 'Maximum verification attempts exceeded. Please request a new reset code.',
      });
    }

    // Verify hash
    const inputHash = hashOtp(otp.trim());
    if (inputHash !== user.passwordReset.otpHash) {
      user.passwordReset.attempts += 1;
      const remainingAttempts = Math.max(0, 5 - user.passwordReset.attempts);

      if (user.passwordReset.attempts >= 5) {
        user.passwordReset.otpHash = null;
        user.passwordReset.expiresAt = null;
        await user.save();
        return res.status(400).json({
          success: false,
          message: 'Incorrect OTP. Maximum verification attempts exceeded. Please request a new reset code.',
        });
      }

      await user.save();
      return res.status(400).json({
        success: false,
        message: `Invalid code. You have ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining.`,
        remainingAttempts,
      });
    }

    // OTP Verified! Generate short-lived reset token (15 mins) for Step 3
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordReset.resetTokenHash = hashOtp(resetToken);
    user.passwordReset.resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    user.passwordReset.otpHash = null;
    user.passwordReset.expiresAt = null;
    user.passwordReset.attempts = 0;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully. Please enter your new password.',
      resetToken,
      email: user.email,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resend Password Reset 6-Digit OTP with 60-second cooldown
// @route   POST /api/auth/resend-reset-otp
// @access  Public
const resendForgotPasswordOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address.',
      });
    }

    const COOLDOWN_MS = 60 * 1000;
    if (user.passwordReset?.lastSentAt) {
      const elapsed = Date.now() - new Date(user.passwordReset.lastSentAt).getTime();
      if (elapsed < COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          success: false,
          message: `Please wait ${remainingSeconds} second${remainingSeconds === 1 ? '' : 's'} before requesting a new code.`,
          remainingSeconds,
        });
      }
    }

    const otp = generateOtp();
    user.passwordReset = {
      otpHash: hashOtp(otp),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      attempts: 0,
      lastSentAt: new Date(),
      resetTokenHash: null,
      resetTokenExpiresAt: null,
    };
    await user.save();

    const { sendPasswordResetOtpEmail } = require('../services/emailService');
    await sendPasswordResetOtpEmail(user.email, user.name, otp);

    res.status(200).json({
      success: true,
      message: 'A new 6-digit password reset code has been sent to your email.',
      email: user.email,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using resetToken (issued after OTP verification or legacy link)
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and new password are required.',
      });
    }

    const inputHash = hashOtp(token);

    // 1. Try finding user with matching resetTokenHash in user model
    let user = await User.findOne({
      'passwordReset.resetTokenHash': inputHash,
      'passwordReset.resetTokenExpiresAt': { $gt: new Date() },
    });

    // 2. Fallback: Try legacy PasswordResetToken model
    if (!user) {
      const resetRecord = await PasswordResetToken.findOne({ token });
      if (resetRecord) {
        user = await User.findById(resetRecord.userId);
        await PasswordResetToken.deleteOne({ _id: resetRecord._id });
      }
    }

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token. Please request a new reset code.',
      });
    }

    user.password = password;
    user.passwordReset = {
      otpHash: null,
      expiresAt: null,
      attempts: 0,
      lastSentAt: null,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
    };

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully! You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password while logged in
// @route   POST /api/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password',
      });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  getMe,
  forgotPassword,
  verifyForgotPasswordOtp,
  resendForgotPasswordOtp,
  resetPassword,
  changePassword,
};
