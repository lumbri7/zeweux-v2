const express = require('express')
const authController = require('../controllers/auth.controller')
const authMiddleware = require('../middleware/auth.middleware')

const router = express.Router()

/**
 * Public Routes (No authentication required)
 */

// Signup endpoint
router.post('/signup', authController.signup)

// Verify OTP endpoint
router.post('/verify-otp', authController.verifyOtp)

// Login endpoint
router.post('/login', authController.login)

// Google authentication
router.post('/google', authController.googleAuth)

// Resend OTP
router.post('/resend-otp', authController.resendOtp)

// Forgot password - send OTP
router.post('/forgot-password', authController.forgotPassword)

// Verify reset OTP
router.post('/verify-reset-otp', authController.verifyResetOtp)

// Reset password
router.post('/reset-password', authController.resetPassword)

/**
 * Protected Routes (Authentication required)
 */

// Verify token (check if token is valid)
router.get('/verify-token', authController.verifyToken)

module.exports = router
