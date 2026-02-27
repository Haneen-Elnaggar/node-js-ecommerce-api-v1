const express = require('express');

const AuthService = require('../services/authService');

const {
   addProductToWishList,
   removeProductFromWishList,
   getLoggedUserWishlist
} = require('../services/wishlistService');

const router = express.Router();
router.use(AuthService.protect,AuthService.allowedTo('user'));


router.route('/').post(addProductToWishList).get(getLoggedUserWishlist)
    
router.route('/:productId').delete(removeProductFromWishList)

module.exports = router