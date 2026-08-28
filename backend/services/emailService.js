const nodemailer = require('nodemailer');

// Cache ethereal transporter in dev if used
let etherealTransporter = null;

const createTransporter = async () => {
  // 1. If explicit SMTP credentials configured in .env
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  // 2. If popular service name configured (e.g. 'gmail')
  if (process.env.EMAIL_SERVICE && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  // 3. Fallback: Ethereal test mailer for local development / testing
  if (!etherealTransporter) {
    try {
      const testAccount = await nodemailer.createTestAccount();
      etherealTransporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log('📧 Configured Ethereal Mailer for local dev test emails.');
    } catch (err) {
      console.warn('⚠️ Could not initialize Ethereal mailer, using console fallback:', err.message);
      return null;
    }
  }

  return etherealTransporter;
};

/**
 * Send 6-Digit Email Verification OTP
 * @param {string} toEmail - Recipient email
 * @param {string} userName - Recipient name
 * @param {string} otp - 6-digit OTP code
 */
const sendOtpEmail = async (toEmail, userName, otp) => {
  const fromAddress = process.env.EMAIL_FROM || '"SpendWise Security" <no-reply@spendwise.com>';
  const subject = `🔐 Your SpendWise Verification Code: ${otp}`;

  // Styled HTML template
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Email Verification</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background-color: #090d16;
          color: #f1f5f9;
          margin: 0;
          padding: 30px 15px;
        }
        .container {
          max-width: 520px;
          margin: 0 auto;
          background: #0f172a;
          border-radius: 16px;
          border: 1px solid #1e293b;
          overflow: hidden;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
        }
        .header {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          padding: 28px 24px;
          text-align: center;
        }
        .logo-text {
          font-size: 24px;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.5px;
          margin: 0;
        }
        .content {
          padding: 32px 28px;
        }
        .greeting {
          font-size: 18px;
          font-weight: 700;
          color: #f8fafc;
          margin-top: 0;
          margin-bottom: 12px;
        }
        .text {
          font-size: 14px;
          line-height: 1.6;
          color: #94a3b8;
          margin-bottom: 24px;
        }
        .otp-box {
          background: #020617;
          border: 2px dashed #10b981;
          border-radius: 12px;
          padding: 20px;
          text-align: center;
          margin: 24px 0;
        }
        .otp-code {
          font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
          font-size: 36px;
          font-weight: 900;
          letter-spacing: 8px;
          color: #10b981;
          margin: 0;
        }
        .expiry-badge {
          display: inline-block;
          margin-top: 8px;
          font-size: 12px;
          font-weight: 600;
          color: #f59e0b;
        }
        .warning-box {
          background: rgba(245, 158, 11, 0.08);
          border-left: 4px solid #f59e0b;
          padding: 12px 16px;
          border-radius: 6px;
          font-size: 12px;
          color: #fbbf24;
          margin-bottom: 24px;
        }
        .footer {
          border-top: 1px solid #1e293b;
          padding: 20px 28px;
          text-align: center;
          font-size: 12px;
          color: #64748b;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 class="logo-text">💎 SpendWise</h1>
        </div>
        <div class="content">
          <h2 class="greeting">Verify Your Email Address</h2>
          <p class="text">
            Hello <strong>${userName || 'there'}</strong>,<br>
            Thank you for registering with SpendWise. To complete your account verification and activate your profile, please enter the following 6-digit verification code:
          </p>
          
          <div class="otp-box">
            <div class="otp-code">${otp}</div>
            <div class="expiry-badge">⏱️ Valid for 5 minutes only</div>
          </div>

          <div class="warning-box">
            <strong>Security Notice:</strong> Never share this OTP with anyone. SpendWise will never ask you for your verification code.
          </div>

          <p class="text" style="margin-bottom: 0; font-size: 13px;">
            If you did not attempt to register on SpendWise, you can safely ignore this email.
          </p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} SpendWise Finance App. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `SpendWise Email Verification\n\nHello ${userName || 'there'},\n\nYour 6-digit verification code is: ${otp}\n\nThis code will expire in 5 minutes.\n\nIf you did not request this, please ignore this email.`;

  // Always log OTP prominently in console for developer/tester visibility
  console.log(`\n======================================================`);
  console.log(`📬 [EMAIL OTP DISPATCH]`);
  console.log(`   To: ${toEmail} (${userName})`);
  console.log(`   OTP Code: 👉 [ ${otp} ] 👈`);
  console.log(`   Expires in: 5 minutes`);
  console.log(`======================================================\n`);

  try {
    const transporter = await createTransporter();
    if (transporter) {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject,
        text,
        html,
      });

      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        console.log(`🔗 Ethereal Email Preview URL: ${previewUrl}`);
      }
      return { success: true, messageId: info.messageId, previewUrl };
    }
  } catch (err) {
    console.error('❌ Failed to send email via transporter:', err.message);
    // Don't crash registration flow if external mail server has rate limits or network issues in dev
  }

  return { success: true, devMode: true };
};

/**
 * Send Password Reset 6-Digit OTP
 * @param {string} toEmail - Recipient email
 * @param {string} userName - Recipient name
 * @param {string} otp - 6-digit OTP code
 */
const sendPasswordResetOtpEmail = async (toEmail, userName, otp) => {
  const fromAddress = process.env.EMAIL_FROM || '"SpendWise Security" <no-reply@spendwise.com>';
  const subject = `🔑 SpendWise Password Reset Code: ${otp}`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Password Reset</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #090d16; color: #f1f5f9; margin: 0; padding: 30px 15px; }
        .container { max-width: 520px; margin: 0 auto; background: #0f172a; border-radius: 16px; border: 1px solid #1e293b; overflow: hidden; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); }
        .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 28px 24px; text-align: center; }
        .logo-text { font-size: 24px; font-weight: 800; color: #fff; letter-spacing: -0.5px; margin: 0; }
        .content { padding: 32px 28px; }
        .greeting { font-size: 18px; font-weight: 700; color: #f8fafc; margin-top: 0; margin-bottom: 12px; }
        .text { font-size: 14px; line-height: 1.6; color: #94a3b8; margin-bottom: 24px; }
        .otp-box { background: #020617; border: 2px dashed #f59e0b; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0; }
        .otp-code { font-family: 'SFMono-Regular', Consolas, monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #f59e0b; margin: 0; }
        .expiry-badge { display: inline-block; margin-top: 8px; font-size: 12px; font-weight: 600; color: #fbbf24; }
        .warning-box { background: rgba(239, 68, 68, 0.08); border-left: 4px solid #ef4444; padding: 12px 16px; border-radius: 6px; font-size: 12px; color: #fca5a5; margin-bottom: 24px; }
        .footer { border-top: 1px solid #1e293b; padding: 20px 28px; text-align: center; font-size: 12px; color: #64748b; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header"><h1 class="logo-text">🔑 SpendWise</h1></div>
        <div class="content">
          <h2 class="greeting">Password Reset Request</h2>
          <p class="text">
            Hello <strong>${userName || 'there'}</strong>,<br>
            We received a request to reset the password for your SpendWise account. Enter the following 6-digit code to proceed:
          </p>
          <div class="otp-box">
            <div class="otp-code">${otp}</div>
            <div class="expiry-badge">⏱️ Valid for 5 minutes only</div>
          </div>
          <div class="warning-box">
            <strong>Did not request this?</strong> If you did not request a password reset, please ignore this email. Your account is safe and your password will not change.
          </div>
          <p class="text" style="margin-bottom: 0; font-size: 13px;">
            Never share this code with anyone — SpendWise staff will never ask for it.
          </p>
        </div>
        <div class="footer">&copy; ${new Date().getFullYear()} SpendWise Finance App. All rights reserved.</div>
      </div>
    </body>
    </html>
  `;

  const text = `SpendWise Password Reset\n\nHello ${userName || 'there'},\n\nYour password reset code is: ${otp}\n\nThis code will expire in 5 minutes.\n\nIf you did not request this, please ignore this email.`;

  console.log(`\n======================================================`);
  console.log(`🔑 [PASSWORD RESET OTP DISPATCH]`);
  console.log(`   To: ${toEmail} (${userName})`);
  console.log(`   OTP Code: 👉 [ ${otp} ] 👈`);
  console.log(`   Expires in: 5 minutes`);
  console.log(`======================================================\n`);

  try {
    const transporter = await createTransporter();
    if (transporter) {
      const info = await transporter.sendMail({ from: fromAddress, to: toEmail, subject, text, html });
      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) console.log(`🔗 Ethereal Email Preview URL: ${previewUrl}`);
      return { success: true, messageId: info.messageId, previewUrl };
    }
  } catch (err) {
    console.error('❌ Failed to send password reset email:', err.message);
  }

  return { success: true, devMode: true };
};

module.exports = {
  sendOtpEmail,
  sendPasswordResetOtpEmail,
};
