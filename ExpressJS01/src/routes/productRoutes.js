const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.use(productController.initSeed); // Chạy seeding khi khởi động route
router.get('/', productController.getProducts);
router.post('/', productController.createProduct);

module.exports = router;