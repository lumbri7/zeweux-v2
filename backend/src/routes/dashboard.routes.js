const express = require('express')
const dashboardController = require('../controllers/dashboard.controller')
const adminAuthMiddleware = require('../middleware/adminAuthMiddleware')

const router = express.Router()

// All dashboard routes require admin authentication
router.use(adminAuthMiddleware)

/**
 * GET /api/admin/dashboard/stats
 * Get dashboard statistics
 */
router.get('/stats', dashboardController.getDashboardStats)

/**
 * GET /api/admin/dashboard/sales-chart
 * Get sales chart data
 */
router.get('/sales-chart', dashboardController.getSalesChart)

/**
 * GET /api/admin/dashboard/revenue-chart
 * Get revenue chart data
 */
router.get('/revenue-chart', dashboardController.getRevenueChart)

/**
 * GET /api/admin/dashboard/top-products
 * Get top selling products
 */
router.get('/top-products', dashboardController.getTopProducts)

/**
 * GET /api/admin/dashboard/recent-orders
 * Get recent orders
 */
router.get('/recent-orders', dashboardController.getRecentOrders)

/**
 * GET /api/admin/dashboard/customer-growth
 * Get customer growth data
 */
router.get('/customer-growth', dashboardController.getCustomerGrowth)

/**
 * GET /api/admin/dashboard/order-status-stats
 * Get order status statistics
 */
router.get('/order-status-stats', dashboardController.getOrderStatusStats)

module.exports = router
