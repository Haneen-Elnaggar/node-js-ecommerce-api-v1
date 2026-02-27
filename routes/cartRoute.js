const express = require('express');

const {
    addProductToCart,
    getLoggedUserCart,
    removeSpecificCartItem,
    clearCart,
    updatecartItemQuantity,
    applyCoupon
} = require('../services/cartService');

const AuthService = require('../services/authService');

const router = express.Router();

router.use(AuthService.protect,AuthService.allowedTo('user'));
router.route('/')
    .post(addProductToCart)
    .get(getLoggedUserCart)
    .delete(clearCart)

router.put('/applyCoupon',applyCoupon)

router.route('/:itemId').put(updatecartItemQuantity).delete(removeSpecificCartItem)
module.exports = router;