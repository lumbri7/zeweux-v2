/**
 * Generate 6-digit OTP
 * @returns {string} Random 6-digit OTP
 */
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

/**
 * Send OTP via email using SendGrid
 * @param {string} email - Recipient email
 * @param {string} otp - OTP code
 * @param {string} name - User name
 */
async function sendOtpEmail(email, otp, name) {
  try {
    const sgMail = require('@sendgrid/mail')
    sgMail.setApiKey(process.env.SENDGRID_API_KEY)

    const msg = {
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@zeweux.com',
      subject: 'Your Zeweux Account Verification Code',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
              .container { max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
              .header { text-align: center; margin-bottom: 30px; }
              .header h1 { color: #333; margin: 0; }
              .content { text-align: center; }
              .otp-box { background-color: #f0f0f0; padding: 20px; border-radius: 8px; margin: 20px 0; }
              .otp-code { font-size: 36px; font-weight: bold; color: #007bff; letter-spacing: 2px; }
              .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Zeweux Account Verification</h1>
              </div>
              <div class="content">
                <p>Hi ${name || 'User'},</p>
                <p>Your verification code is:</p>
                <div class="otp-box">
                  <div class="otp-code">${otp}</div>
                </div>
                <p>This code will expire in <strong>10 minutes</strong>.</p>
                <p>If you didn't request this code, please ignore this email.</p>
              </div>
              <div class="footer">
                <p>&copy; 2026 Zeweux. All rights reserved.</p>
              </div>
            </div>
          </body>
        </html>
      `,
    }

    await sgMail.send(msg)
    console.log('✅ OTP Email sent successfully to:', email)
    return true
  } catch (error) {
    console.error('❌ Error sending OTP email:', error.message)
    return false
  }
}

/**
 * Send password reset email using SendGrid
 * @param {string} email - Recipient email
 * @param {string} resetLink - Password reset link
 * @param {string} name - User name
 */
async function sendPasswordResetEmail(email, resetLink, name) {
  try {
    const sgMail = require('@sendgrid/mail')
    sgMail.setApiKey(process.env.SENDGRID_API_KEY)

    const msg = {
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@zeweux.com',
      subject: 'Reset Your Zeweux Account Password',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
              .container { max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
              .header { text-align: center; margin-bottom: 30px; }
              .header h1 { color: #333; margin: 0; }
              .content { text-align: center; }
              .button { display: inline-block; background-color: #007bff; color: white; padding: 12px 30px; border-radius: 5px; text-decoration: none; margin: 20px 0; }
              .button:hover { background-color: #0056b3; }
              .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
              .warning { color: #dc3545; font-size: 12px; margin-top: 15px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Password Reset Request</h1>
              </div>
              <div class="content">
                <p>Hi ${name || 'User'},</p>
                <p>We received a request to reset your password. Click the link below to create a new password:</p>
                <a href="${resetLink}" class="button">Reset Password</a>
                <p>Or copy this link: <br><small>${resetLink}</small></p>
                <p class="warning">⚠️ This link will expire in 30 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
              </div>
              <div class="footer">
                <p>&copy; 2026 Zeweux. All rights reserved.</p>
              </div>
            </div>
          </body>
        </html>
      `,
    }

    await sgMail.send(msg)
    console.log('✅ Password reset email sent successfully to:', email)
    return true
  } catch (error) {
    console.error('❌ Error sending password reset email:', error.message)
    return false
  }
}

/**
 * Send admin login OTP via email using SendGrid
 * @param {string} email - Recipient email
 * @param {string} otp - OTP code
 */
async function sendAdminOtpEmail(email, otp) {
  try {
    const sgMail = require('@sendgrid/mail')
    sgMail.setApiKey(process.env.SENDGRID_API_KEY)

    const msg = {
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@zeweux.com',
      subject: 'Zeweux Admin - Login Verification Code',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
              .container { max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
              .header { text-align: center; margin-bottom: 30px; }
              .header h1 { color: #dc3545; margin: 0; }
              .admin-badge { background-color: #dc3545; color: white; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: bold; }
              .content { text-align: center; }
              .otp-box { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px dashed #dc3545; }
              .otp-code { font-size: 36px; font-weight: bold; color: #dc3545; letter-spacing: 2px; }
              .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
              .warning { background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 4px; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <span class="admin-badge">ADMIN ACCESS</span>
                <h1>Zeweux Admin Login</h1>
              </div>
              <div class="content">
                <p>Your admin login verification code is:</p>
                <div class="otp-box">
                  <div class="otp-code">${otp}</div>
                </div>
                <p>This code will expire in <strong>10 minutes</strong>.</p>
                <div class="warning">
                  <strong>⚠️ Security Notice:</strong><br>
                  This is a secure admin access code. Never share this code with anyone.
                </div>
                <p>If you didn't request this code, please contact support immediately.</p>
              </div>
              <div class="footer">
                <p>&copy; 2026 Zeweux Admin Panel. All rights reserved.</p>
              </div>
            </div>
          </body>
        </html>
      `,
    }

    await sgMail.send(msg)
    console.log('✅ Admin OTP Email sent successfully to:', email)
    return true
  } catch (error) {
    console.error('❌ Error sending admin OTP email:', error.message)
    return false
  }
}

module.exports = {
  generateOTP,
  sendOtpEmail,
  sendAdminOtpEmail,
  sendPasswordResetEmail,
}
