const express = require('express');

const sellerAuth = require('../middleware/sellerAuth');
const productsController = require('../controller/products/products');

const router = express.Router();

router.post('/create', sellerAuth, productsController.createProduct);
router.get('/get', sellerAuth, productsController.getProducts);
router.get('/:id/pdf', sellerAuth, productsController.getProductPdf);
router.patch('/update/:id', sellerAuth, productsController.updateProduct);
router.delete('/delete/:id', sellerAuth, productsController.deleteProduct);

module.exports = router;

