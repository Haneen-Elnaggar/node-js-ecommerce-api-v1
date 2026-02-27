const express = require('express');

const {
    getProduct,
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage,
    resizeProductImages
}= require('../services/productService');

const {
    getProductValidator,
    createProductValidator,
    updateProductValidator,
    deleteProductValidator
}= require('../utills/validators/productValidator');

const AuthService = require('../services/authService');
const reviewsRoute = require('./reviewRoute');

const router = express.Router();

// POST     /products/sghvbnghbnjnbv/reviews
// GET      /products/sghvbnghbnjnbv/reviews
// GET     /products/sghvbnghbnjnbv/reviews/zxcghjklkj
router.use('/:productId/reviews',reviewsRoute)

router.route('/')
    .get(getProducts)
    .post(
        AuthService.protect,
        AuthService.allowedTo('admin','manager'),
        uploadProductImage,resizeProductImages,
        createProductValidator,
        createProduct)

router.route('/:id')
    .get(getProductValidator,getProduct)
    .put(
        AuthService.protect,
        AuthService.allowedTo('admin','manager'),
        uploadProductImage,
        resizeProductImages,
        updateProductValidator,
        updateProduct)
    .delete(
        AuthService.protect,
        AuthService.allowedTo('admin'),
        deleteProductValidator,
        deleteProduct)

module.exports = router;