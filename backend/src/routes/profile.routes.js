const express = require('express')
const profileController = require('../controllers/profile.controller')
const authMiddleware = require('../middleware/auth.middleware')

const router = express.Router()

// All profile routes require authentication
router.use(authMiddleware)

/**
 * GET /api/profile
 * Get user profile
 */
router.get('/', profileController.getProfile)

/**
 * PUT /api/profile
 * Update user profile
 */
router.put('/', profileController.updateProfile)

/**
 * GET /api/profile/addresses
 * Get user addresses
 */
router.get('/addresses', profileController.getAddresses)

/**
 * POST /api/profile/addresses
 * Add new address
 */
router.post('/addresses', profileController.addAddress)

/**
 * PUT /api/profile/addresses/:addressId
 * Update address
 */
router.put('/addresses/:addressId', profileController.updateAddress)

/**
 * DELETE /api/profile/addresses/:addressId
 * Delete address
 */
router.delete('/addresses/:addressId', profileController.deleteAddress)

/**
 * GET /api/profile/wishlist
 * Get user wishlist
 */
router.get('/wishlist', profileController.getWishlist)

/**
 * POST /api/profile/wishlist/:productId
 * Add product to wishlist
 */
router.post('/wishlist/:productId', profileController.addToWishlist)

/**
 * DELETE /api/profile/wishlist/:productId
 * Remove product from wishlist
 */
router.delete('/wishlist/:productId', profileController.removeFromWishlist)

/**
 * GET /api/profile/orders
 * Get user orders with pagination
 */
router.get('/orders', profileController.getOrders)

/**
 * GET /api/profile/orders/:orderId
 * Get specific order details
 */
router.get('/orders/:orderId', profileController.getOrderDetails)

module.exports = router
