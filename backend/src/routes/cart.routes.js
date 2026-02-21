const express = require('express')
const cartController = require('../controllers/cart.controller')
const authMiddleware = require('../middleware/auth.middleware')

const router = express.Router()

// All cart routes require authentication
router.use(authMiddleware)

/**
 * GET /api/cart
 * Get user's cart with items
 */
router.get('/', cartController.getCart)

/**
 * POST /api/cart/add
 * Add item to cart
 */
router.post('/add', cartController.addToCart)

/**
 * PUT /api/cart/update
 * Update cart item quantity
 */
router.put('/update', cartController.updateCartItem)

/**
 * DELETE /api/cart/remove/:productId
 * Remove item from cart (optional size and color)
 */
router.delete('/remove/:productId', cartController.removeFromCart)

/**
 * DELETE /api/cart/clear
 * Clear entire cart
 */
router.delete('/clear', cartController.clearCart)

/**
 * GET /api/cart/count
 * Get total number of items in cart
 */
router.get('/count', cartController.getCartCount)

module.exports = router
