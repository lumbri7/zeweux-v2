const Razorpay = require('razorpay')
const crypto = require('crypto')
const prisma = require('../prismaClient')

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
})

/**
 * POST /api/payment/create-order
 * Create Razorpay order
 */
exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount, currency = 'INR', receipt, notes } = req.body

    // Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      })
    }

    // Convert amount to paise (Razorpay expects amount in smallest currency unit)
    const amountInPaise = Math.round(amount * 100)

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      notes: notes || {},
      payment_capture: 1 // Auto-capture payment
    })

    res.json({
      success: true,
      data: {
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        receipt: razorpayOrder.receipt,
        notes: razorpayOrder.notes,
        keyId: process.env.RAZORPAY_KEY_ID
      }
    })
  } catch (error) {
    console.error('Razorpay order creation error:', error)
    next(error)
  }
}

/**
 * POST /api/payment/verify
 * Verify Razorpay payment
 */
exports.verifyPayment = async (req, res, next) => {
  try {
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      orderId // Our internal order ID
    } = req.body

    // Validation
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment verification parameters'
      })
    }

    // Verify signature
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex')

    if (generatedSignature !== razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature'
      })
    }

    // Fetch payment details from Razorpay
    const payment = await razorpay.payments.fetch(razorpayPaymentId)

    // Update payment in database
    if (orderId) {
      await prisma.payment.upsert({
        where: { orderId },
        update: {
          razorpayOrderId,
          razorpayPaymentId,
          razorpaySignature,
          amount: payment.amount,
          status: payment.status === 'captured' ? 'SUCCESS' : 'FAILED'
        },
        create: {
          orderId,
          razorpayOrderId,
          razorpayPaymentId,
          razorpaySignature,
          amount: payment.amount,
          status: payment.status === 'captured' ? 'SUCCESS' : 'FAILED'
        }
      })

      // Update order status if payment is successful
      if (payment.status === 'captured') {
        await prisma.order.update({
          where: { id: orderId },
          data: { status: 'CONFIRMED' }
        })
      }
    }

    res.json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        paymentId: razorpayPaymentId,
        orderId: razorpayOrderId,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency
      }
    })
  } catch (error) {
    console.error('Payment verification error:', error)
    next(error)
  }
}

/**
 * POST /api/payment/refund
 * Initiate refund
 */
exports.initiateRefund = async (req, res, next) => {
  try {
    const { paymentId, amount, reason } = req.body

    // Validation
    if (!paymentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment ID is required'
      })
    }

    // Get payment details from database
    const payment = await prisma.payment.findFirst({
      where: { razorpayPaymentId: paymentId }
    })

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      })
    }

    // Initiate refund
    const refund = await razorpay.refunds.create({
      payment_id: paymentId,
      amount: amount ? Math.round(amount * 100) : payment.amount, // Convert to paise
      notes: reason ? { reason } : {}
    })

    // Update payment status
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'REFUNDED' }
    })

    // Update order status
    await prisma.order.update({
      where: { id: payment.orderId },
      data: { status: 'REFUNDED' }
    })

    res.json({
      success: true,
      message: 'Refund initiated successfully',
      data: {
        refundId: refund.id,
        amount: refund.amount,
        status: refund.status
      }
    })
  } catch (error) {
    console.error('Refund initiation error:', error)
    next(error)
  }
}

/**
 * GET /api/payment/status/:orderId
 * Get payment status
 */
exports.getPaymentStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params

    // Get payment details from database
    const payment = await prisma.payment.findUnique({
      where: { orderId },
      include: {
        order: {
          select: {
            id: true,
            orderId: true,
            status: true,
            totalAmount: true,
            createdAt: true
          }
        }
      }
    })

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      })
    }

    // If payment exists in Razorpay, fetch latest status
    let razorpayPayment = null
    if (payment.razorpayPaymentId) {
      try {
        razorpayPayment = await razorpay.payments.fetch(payment.razorpayPaymentId)
      } catch (error) {
        console.error('Error fetching Razorpay payment:', error)
      }
    }

    res.json({
      success: true,
      data: {
        payment: {
          id: payment.id,
          orderId: payment.orderId,
          razorpayOrderId: payment.razorpayOrderId,
          razorpayPaymentId: payment.razorpayPaymentId,
          amount: payment.amount,
          status: payment.status,
          createdAt: payment.createdAt,
          updatedAt: payment.updatedAt
        },
        razorpayPayment: razorpayPayment ? {
          id: razorpayPayment.id,
          amount: razorpayPayment.amount,
          status: razorpayPayment.status,
          method: razorpayPayment.method,
          created_at: razorpayPayment.created_at
        } : null,
        order: payment.order
      }
    })
  } catch (error) {
    console.error('Payment status fetch error:', error)
    next(error)
  }
}
