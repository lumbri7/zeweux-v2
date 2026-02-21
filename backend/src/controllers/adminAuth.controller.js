const bcrypt = require('bcrypt')
const prisma = require('../prismaClient')
const { generateAdminToken } = require('../utils/adminJwt.util')
const { validateEmail } = require('../utils/validators.util')
const { generateOTP, sendAdminOtpEmail } = require('../utils/email.util')

/**
 * SEND LOGIN OTP - Send OTP to admin email for login
 * POST /api/admin/send-login-otp
 */
exports.sendLoginOtp = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' })
    }

    const emailValidation = validateEmail(email)
    if (!emailValidation.success) {
      return res.status(400).json({ success: false, message: emailValidation.error || 'Invalid email' })
    }

    const normalizedEmail = emailValidation.email

    const admin = await prisma.admin.findUnique({ where: { email: normalizedEmail } })

    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' })
    }

    if (!admin.isActive) {
      return res.status(401).json({ success: false, message: 'Admin account is inactive' })
    }

    // Verify password first before sending OTP
    const isPasswordValid = await bcrypt.compare(password, admin.password)
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    // Generate OTP
    const otp = generateOTP()
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Hash OTP before storing
    const hashedOTP = await bcrypt.hash(otp, 10)

    // Update admin with OTP
    await prisma.admin.update({
      where: { email: normalizedEmail },
      data: {
        otpHash: hashedOTP,
        otpExpiry,
      },
    })

    // Send OTP via email
    await sendAdminOtpEmail(normalizedEmail, otp)

    res.status(200).json({
      success: true,
      message: 'Verification code has been sent to your email. Valid for 10 minutes.',
    })
  } catch (error) {
    console.error('❌ Send login OTP error:', error)
    next(error)
  }
}

/**
 * VERIFY LOGIN OTP - Verify OTP and allow login
 * POST /api/admin/verify-login-otp
 */
exports.verifyLoginOtp = async (req, res, next) => {
  try {
    const { email, otp, password } = req.body

    if (!email || !otp || !password) {
      return res.status(400).json({ success: false, message: 'Email, OTP, and password are required' })
    }

    const emailValidation = validateEmail(email)
    if (!emailValidation.success) {
      return res.status(400).json({ success: false, message: emailValidation.error || 'Invalid email' })
    }

    const normalizedEmail = emailValidation.email

    const admin = await prisma.admin.findUnique({ where: { email: normalizedEmail } })

    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' })
    }

    if (!admin.isActive) {
      return res.status(401).json({ success: false, message: 'Admin account is inactive' })
    }

    // Check OTP expiry
    if (new Date() > admin.otpExpiry) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' })
    }

    // Validate OTP
    if (!admin.otpHash) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' })
    }

    const isOtpValid = await bcrypt.compare(otp, admin.otpHash)
    if (!isOtpValid) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' })
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, admin.password)
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid password' })
    }

    // Mark email as verified and clear OTP
    await prisma.admin.update({
      where: { email: normalizedEmail },
      data: {
        emailVerified: true,
        otpHash: null,
        otpExpiry: null,
      },
    })

    // Generate token
    const token = generateAdminToken({ adminId: admin.id, role: admin.role, type: 'ADMIN' })

    res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        role: admin.role,
      },
    })
  } catch (error) {
    console.error('❌ Verify login OTP error:', error)
    next(error)
  }
}

/**
 * SEND PASSWORD CHANGE OTP - Send OTP for password change
 * POST /api/admin/send-password-change-otp
 */
exports.sendPasswordChangeOtp = async (req, res, next) => {
  try {
    const { oldPassword } = req.body

    if (!oldPassword) {
      return res.status(400).json({ success: false, message: 'Old password is required' })
    }

    // Get admin from token
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' })
    }

    const { generateAdminToken } = require('../utils/adminJwt.util')
    const { verifyAdminToken } = require('../utils/adminJwt.util')
    
    const decoded = verifyAdminToken(token)
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid token' })
    }

    const admin = await prisma.admin.findUnique({ where: { id: decoded.adminId } })

    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' })
    }

    // Verify old password
    const isPasswordValid = await bcrypt.compare(oldPassword, admin.password)
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid old password' })
    }

    // Generate OTP
    const otp = generateOTP()
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Hash OTP before storing
    const hashedOTP = await bcrypt.hash(otp, 10)

    // Update admin with OTP
    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        otpHash: hashedOTP,
        otpExpiry,
      },
    })

    // Send OTP via email
    await sendAdminOtpEmail(admin.email, otp)

    res.status(200).json({
      success: true,
      message: 'Password change verification code has been sent to your email. Valid for 10 minutes.',
    })
  } catch (error) {
    console.error('❌ Send password change OTP error:', error)
    next(error)
  }
}

/**
 * CHANGE PASSWORD - Verify OTP and change password
 * POST /api/admin/change-password
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword, otp } = req.body

    if (!oldPassword || !newPassword || !otp) {
      return res.status(400).json({ success: false, message: 'Old password, new password, and OTP are required' })
    }

    // Get admin from token
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' })
    }

    const { verifyAdminToken } = require('../utils/adminJwt.util')
    const decoded = verifyAdminToken(token)
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid token' })
    }

    const admin = await prisma.admin.findUnique({ where: { id: decoded.adminId } })

    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' })
    }

    // Check OTP expiry
    if (new Date() > admin.otpExpiry) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' })
    }

    // Validate OTP
    if (!admin.otpHash) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' })
    }

    const isOtpValid = await bcrypt.compare(otp, admin.otpHash)
    if (!isOtpValid) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' })
    }

    // Verify old password again
    const isPasswordValid = await bcrypt.compare(oldPassword, admin.password)
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid old password' })
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10)

    // Update password and clear OTP
    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        password: hashedNewPassword,
        otpHash: null,
        otpExpiry: null,
      },
    })

    res.status(200).json({
      success: true,
      message: 'Password changed successfully!',
    })
  } catch (error) {
    console.error('❌ Change password error:', error)
    next(error)
  }
}

/**
 * LOGIN - Direct login (for backward compatibility, but requires email verification)
 * POST /api/admin/login
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' })
    }

    const emailValidation = validateEmail(email)
    if (!emailValidation.success) {
      return res.status(400).json({ success: false, message: emailValidation.error || 'Invalid email' })
    }

    const normalizedEmail = emailValidation.email

    const admin = await prisma.admin.findUnique({ where: { email: normalizedEmail } })

    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    if (!admin.isActive) {
      return res.status(401).json({ success: false, message: 'Admin account is inactive' })
    }

    // Check if email is verified
    if (!admin.emailVerified) {
      return res.status(403).json({ 
        success: false, 
        message: 'Email not verified. Please request OTP verification first.',
        requiresOtp: true 
      })
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password)
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    const token = generateAdminToken({ adminId: admin.id, role: admin.role, type: 'ADMIN' })

    res.status(200).json({
      success: true,
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        role: admin.role,
      },
    })
  } catch (error) {
    next(error)
  }
}
