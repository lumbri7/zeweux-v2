const express = require('express')
const reviewController = require('../controllers/review.controller')
const authMiddleware = require('../middleware/auth.middleware')

const router = express.Router()

/**
 * GET /api/reviews/product/:productId
 * Get reviews for a product
 */
router.get('/product/:productId', reviewController.getProductReviews)

/**
 * POST /api/reviews
 * Add a review (requires authentication)
 */
router.post('/', authMiddleware, reviewController.addReview)

/**
 * PUT /api/reviews/:reviewId
 * Update a review (requires authentication)
 */
router.put('/:reviewId', authMiddleware, reviewController.updateReview)

/**
 * DELETE /api/reviews/:reviewId
 * Delete a review (requires authentication)
 */
router.delete('/:reviewId', authMiddleware, reviewController.deleteReview)

/**
 * GET /api/reviews/my-reviews
 * Get current user's reviews (requires authentication)
 */
router.get('/my-reviews', authMiddleware, reviewController.getUserReviews)

module.exports = router
