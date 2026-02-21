/**
 * Orders routes: place order (public/optional auth), get my orders (auth required).
 */
const express = require('express')
const ordersController = require('../controllers/orders.controller')
const authMiddleware = require('../middleware/auth.middleware')
const optionalAuthMiddleware = require('../middleware/optionalAuth.middleware')

const router = express.Router()

// POST /api/orders — place order (guest or user; optional auth to attach userId)
router.post('/orders', optionalAuthMiddleware, (req, res, next) => {
  if (req.user && req.user.id) {
    req.body.userId = req.body.userId || req.user.id
  }
  return ordersController.placeOrder(req, res, next)
})

// GET /api/orders — my orders (auth required)
router.get('/orders', authMiddleware, ordersController.getMyOrders)

module.exports = router
