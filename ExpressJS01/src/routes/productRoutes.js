// routes/productRoutes.js
const express = require('express');
const router = express.Router();
const { getProductsByCategory, searchProducts, syncMongoToElastic } = require('../controllers/productController');

// Route cho chức năng 1
router.get('/category/:categorySlug', getProductsByCategory);

// Route cho chức năng 2
router.get('/search', searchProducts);

// Route tiện ích (chạy 1 lần để đồng bộ)
router.post('/sync', syncMongoToElastic);

module.exports = router;