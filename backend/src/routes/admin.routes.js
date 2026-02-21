const express = require('express')
const router = express.Router()
const adminAuthMiddleware = require('../middleware/adminAuthMiddleware')
const adminProductsController = require('../controllers/adminProducts.controller')
const adminOrdersController = require('../controllers/adminOrders.controller')
const adminCustomersController = require('../controllers/adminCustomers.controller')
const uploadProductImages = require('../middleware/upload.middleware')

// Protect all admin routes
router.use(adminAuthMiddleware)

/* ===============================
   PRODUCT ROUTES
================================ */
router.get('/products', adminProductsController.getProducts)
router.post('/products', adminAuthMiddleware, adminProductsController.createProduct)
router.get('/products/:id', adminProductsController.getProductById)
router.put('/products/:id', adminProductsController.updateProduct)
router.patch('/products/:id/status', adminProductsController.updateProductStatus)
router.delete('/products/:id', adminProductsController.deleteProduct)

/* ===============================
   ORDERS & CUSTOMERS (real DB)
================================ */
router.get('/orders', adminOrdersController.getOrders)
router.get('/customers', adminCustomersController.getCustomers)

/* ===============================
   DASHBOARD & OTHER ROUTES
================================ */
router.get('/dashboard', (req, res) => {
  res.status(200).json({ success: true, message: 'Admin dashboard access granted' })
})

router.get('/coupons', (req, res) => {
  res.status(200).json({ success: true, message: 'Coupons access granted' })
})

router.get('/cms', (req, res) => {
  res.status(200).json({ success: true, message: 'CMS access granted' })
})

router.get('/pod-pricing', (req, res) => {
  res.status(200).json({ success: true, message: 'POD Pricing access granted' })
})

router.get('/tickets', (req, res) => {
  res.status(200).json({ success: true, message: 'Tickets access granted' })
})

router.get('/settings', (req, res) => {
  res.status(200).json({ success: true, message: 'Settings access granted' })
})

module.exports = router
