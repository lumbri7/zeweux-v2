const express = require('express')
const router = express.Router()
const adminAuthController = require('../controllers/adminAuth.controller')

// POST /api/admin/send-login-otp
router.post('/send-login-otp', adminAuthController.sendLoginOtp)

// POST /api/admin/verify-login-otp
router.post('/verify-login-otp', adminAuthController.verifyLoginOtp)

// POST /api/admin/send-password-change-otp
router.post('/send-password-change-otp', adminAuthController.sendPasswordChangeOtp)

// POST /api/admin/change-password
router.post('/change-password', adminAuthController.changePassword)

// POST /api/admin/login (for backward compatibility)
router.post('/login', adminAuthController.login)

module.exports = router
