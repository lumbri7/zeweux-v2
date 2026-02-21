const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const prisma = require('../prismaClient')
const { generateOTP, sendOtpEmail } = require('../utils/email.util')
const { generateToken, verifyToken } = require('../utils/jwt.util')
const { validateEmail, validatePassword, validateOTP } = require('../utils/validators.util')

/**
 * SIGNUP - Create account with email/password and send OTP
 * POST /api/auth/signup
 */
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      })
    }

    // Validate email with Zod
    const emailValidation = validateEmail(email)
    if (!emailValidation.success) {
      return res.status(400).json({
        success: false,
        message: emailValidation.error || 'Invalid email format',
      })
    }

    // Validate password with Zod (includes complexity checks)
    const passwordValidation = validatePassword(password)
    if (!passwordValidation.success) {
      return res.status(400).json({
        success: false,
        message: passwordValidation.error || 'Password does not meet requirements',
      })
    }

    // Use lowercase email for consistency
    const normalizedEmail = emailValidation.email

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existingUser && existingUser.emailVerified) {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered. Please login.',
      })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Generate OTP
    const otp = generateOTP()
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Hash OTP before storing in database (security best practice)
    const hashedOTP = await bcrypt.hash(otp, 10)

    // Create or update user
    let user
    if (existingUser) {
      // Update existing unverified user
      user = await prisma.user.update({
        where: { email: normalizedEmail },
        data: {
          name,
          password: hashedPassword,
          otpHash: hashedOTP,
          otpExpiry,
        },
      })
    } else {
      // Create new user
      const customerId = `CUST-${Date.now()}`
      user = await prisma.user.create({
        data: {
          customerId,
          name,
          email: normalizedEmail,
          password: hashedPassword,
          otpHash: hashedOTP,
          otpExpiry,
          emailVerified: false,
        },
      })
    }

    // Send OTP via email (send plain OTP, not hash)
    await sendOtpEmail(normalizedEmail, otp, name)

    res.status(200).json({
      success: true,
      message: 'Verification code has been sent to your email. Valid for 10 minutes.',
    })
  } catch (error) {
    console.error('❌ Signup error:', error)
    next(error)
  }
}

/**
 * VERIFY OTP - Verify OTP and activate account
 * POST /api/auth/verify-otp
 */
exports.verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body

    // Validation
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required',
      })
    }

    // Normalize email to lowercase for consistency
    const normalizedEmail = email.toLowerCase().trim()

    // Validate OTP format
    const otpValidation = validateOTP(otp)
    if (!otpValidation.success) {
      return res.status(400).json({
        success: false,
        message: otpValidation.error || 'Invalid OTP format',
      })
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found. Please signup first.',
      })
    }

    // Check if already verified
    if (user.emailVerified) {
      return res.status(409).json({
        success: false,
        message: 'Email is already verified. Please login.',
      })
    }

    // Check OTP expiry first (before comparing)
    if (new Date() > user.otpExpiry) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.',
      })
    }

    // Validate OTP - compare with hashed OTP stored in database
    if (!user.otpHash) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please try again.',
      })
    }

    // Compare plain OTP with hashed OTP using bcrypt
    const isOtpValid = await bcrypt.compare(otp, user.otpHash)
    if (!isOtpValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please try again.',
      })
    }

    // Update user - mark as verified and clear OTP
    const updatedUser = await prisma.user.update({
      where: { email: normalizedEmail },
      data: {
        emailVerified: true,
        otpHash: null,
        otpExpiry: null,
      },
      select: {
        id: true,
        email: true,
        name: true,
      },
    })

    // Generate JWT token
    const token = generateToken(updatedUser)

    res.status(200).json({
      success: true,
      message: 'Email verified successfully! Account activated.',
      token,
      user: {
        displayName: updatedUser.name || updatedUser.email?.split('@')[0],
        email: updatedUser.email,
        photoURL: `https://i.pravatar.cc/150?u=${updatedUser.email}`,
      },
    })
  } catch (error) {
    console.error('❌ OTP verification error:', error)
    next(error)
  }
}

/**
 * LOGIN - Authenticate user with email/password
 * POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    // Normalize email to match signup (lowercase)
    const normalizedEmail = (typeof email === 'string' ? email : '').toLowerCase().trim()
    if (!normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    // Check if email is verified
    if (!user.emailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email first. Check your inbox for OTP.',
      })
    }

    // Check password
    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: 'This account uses OAuth. Please login with that provider.',
      })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
    })

    res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        displayName: user.name || user.email?.split('@')[0],
        email: user.email,
        photoURL: `https://i.pravatar.cc/150?u=${user.email}`,
      },
    })
  } catch (error) {
    console.error('❌ Login error:', error)
    next(error)
  }
}

/**
 * GOOGLE AUTH - Create or get user from Google ID
 * POST /api/auth/google
 */
exports.googleAuth = async (req, res, next) => {
  try {
    const { googleId, email, name } = req.body

    // Validation
    if (!googleId || !email) {
      return res.status(400).json({
        success: false,
        message: 'Google ID and email are required',
      })
    }

    // Find user by Google ID or email
    let user = await prisma.user.findUnique({
      where: { googleId },
    })

    if (!user) {
      // Try to find by email
      user = await prisma.user.findUnique({
        where: { email },
      })

      if (user && !user.googleId) {
        // User exists with email but no Google ID - link it
        user = await prisma.user.update({
          where: { email },
          data: { googleId },
          select: {
            id: true,
            email: true,
            name: true,
          },
        })
      } else if (!user) {
        // Create new user from Google
        const customerId = `CUST-${Date.now()}`
        user = await prisma.user.create({
          data: {
            customerId,
            googleId,
            email,
            name: name || email.split('@')[0],
            emailVerified: true, // Google users are auto-verified
          },
          select: {
            id: true,
            email: true,
            name: true,
          },
        })
      }
    }

    // Generate JWT token
    const token = generateToken(user)

    res.status(200).json({
      success: true,
      message: 'Google authentication successful!',
      token,
      user: {
        displayName: user.name || user.email?.split('@')[0],
        email: user.email,
        photoURL: `https://i.pravatar.cc/150?u=${user.email}`,
      },
    })
  } catch (error) {
    console.error('❌ Google auth error:', error)
    next(error)
  }
}

/**
 * RESEND OTP - Send OTP to email again
 * POST /api/auth/resend-otp
 */
exports.resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      })
    }

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    if (user.emailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified',
      })
    }

    // Generate new OTP
    const otp = generateOTP()
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Hash OTP before storing
    const hashedOTP = await bcrypt.hash(otp, 10)

    await prisma.user.update({
      where: { email },
      data: { otpHash: hashedOTP, otpExpiry },
    })

    // Send OTP via email
    await sendOtpEmail(email, otp, user.name)

    res.status(200).json({
      success: true,
      message: 'New verification code has been sent to your email',
    })
  } catch (error) {
    console.error('❌ Resend OTP error:', error)
    next(error)
  }
}

/**
 * VERIFY TOKEN - Validate JWT token
 * GET /api/auth/verify-token
 */
exports.verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      })
    }

    const decoded = verifyToken(token)

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
      })
    }

    // Get fresh user data
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        name: true,
      },
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    res.status(200).json({
      success: true,
      user: {
        displayName: user.name || user.email?.split('@')[0],
        email: user.email,
        photoURL: `https://i.pravatar.cc/150?u=${user.email}`,
      },
    })
  } catch (error) {
    console.error('❌ Token verification error:', error)
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    })
  }
}

/**
 * FORGOT PASSWORD - Send OTP for password reset
 * POST /api/auth/forgot-password
 */
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      })
    }

    // Validate email format
    const emailValidation = validateEmail(email)
    if (!emailValidation.success) {
      return res.status(400).json({
        success: false,
        message: emailValidation.error || 'Invalid email format',
      })
    }

    const normalizedEmail = emailValidation.email

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      // Don't reveal if email exists or not for security
      return res.status(200).json({
        success: true,
        message: 'If this email exists, a reset code will be sent.',
      })
    }

    // Generate OTP
    const otp = generateOTP()
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Hash OTP before storing
    const hashedOTP = await bcrypt.hash(otp, 10)

    // Update user with OTP for password reset
    await prisma.user.update({
      where: { email: normalizedEmail },
      data: {
        otpHash: hashedOTP,
        otpExpiry,
      },
    })

    // Send OTP email
    await sendOtpEmail(normalizedEmail, otp, user.name)

    res.status(200).json({
      success: true,
      message: 'Password reset code has been sent to your email. Valid for 10 minutes.',
    })
  } catch (error) {
    console.error('❌ Forgot password error:', error)
    next(error)
  }
}

/**
 * VERIFY RESET OTP - Verify OTP for password reset
 * POST /api/auth/verify-reset-otp
 */
exports.verifyResetOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required',
      })
    }

    const normalizedEmail = email.toLowerCase().trim()

    // Validate OTP format
    const otpValidation = validateOTP(otp)
    if (!otpValidation.success) {
      return res.status(400).json({
        success: false,
        message: otpValidation.error || 'Invalid OTP format',
      })
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    // Check OTP expiry
    if (new Date() > user.otpExpiry) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.',
      })
    }

    // Validate OTP
    if (!user.otpHash) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please try again.',
      })
    }

    // Compare OTP with hash
    const isOtpValid = await bcrypt.compare(otp, user.otpHash)
    if (!isOtpValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please try again.',
      })
    }

    res.status(200).json({
      success: true,
      message: 'OTP verified. You can now reset your password.',
    })
  } catch (error) {
    console.error('❌ Verify reset OTP error:', error)
    next(error)
  }
}

/**
 * RESET PASSWORD - Update password after OTP verification
 * POST /api/auth/reset-password
 */
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    // Validate email
    const emailValidation = validateEmail(email)
    if (!emailValidation.success) {
      return res.status(400).json({
        success: false,
        message: emailValidation.error || 'Invalid email format',
      })
    }

    // Validate password
    const passwordValidation = validatePassword(password)
    if (!passwordValidation.success) {
      return res.status(400).json({
        success: false,
        message: passwordValidation.error || 'Password does not meet requirements',
      })
    }

    const normalizedEmail = emailValidation.email

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Update user password and clear OTP
    await prisma.user.update({
      where: { email: normalizedEmail },
      data: {
        password: hashedPassword,
        otpHash: null,
        otpExpiry: null,
      },
    })

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. Please login with your new password.',
    })
  } catch (error) {
    console.error('❌ Reset password error:', error)
    next(error)
  }
}
