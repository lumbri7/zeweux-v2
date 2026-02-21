const express = require('express');
const router = express.Router();
const adminAuthMiddleware = require('../middleware/adminAuthMiddleware');
const adminCategoriesController = require('../controllers/adminCategories.controller');

// Protect all admin category routes
router.use(adminAuthMiddleware);

/* ===============================
   CATEGORY ROUTES
================================ */
router.get('/categories', adminCategoriesController.getCategories);
router.get('/categories/:id', adminCategoriesController.getCategoryById);
router.post('/categories', adminCategoriesController.createCategory);
router.put('/categories/:id', adminCategoriesController.updateCategory);
router.delete('/categories/:id', adminCategoriesController.deleteCategory);

module.exports = router;
