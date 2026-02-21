const express = require('express')
const paymentController = require('../controllers/payment.controller')
const authMiddleware = require('../middleware/auth.middleware')

const router = express.Router()

// All payment routes require authentication
router.use(authMiddleware)

/**
 * POST /api/payment/create-order
 * Create Razorpay order
 */
router.post('/create-order', paymentController.createRazorpayOrder)

/**
 * POST /api/payment/verify
 * Verify Razorpay payment
 */
router.post('/verify', paymentController.verifyPayment)

/**
 * POST /api/payment/refund
 * Initiate refund
 */
router.post('/refund', paymentController.initiateRefund)

/**
 * GET /api/payment/status/:orderId
 * Get payment status
 */
router.get('/status/:orderId', paymentController.getPaymentStatus)

module.exports = router
