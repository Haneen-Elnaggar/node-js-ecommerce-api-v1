const express = require('express');

const AuthService = require('../services/authService');

const {
   addAddress,
   removeAddress,
   getLoggedUserAddress
} = require('../services/addressService');

const router = express.Router();
router.use(AuthService.protect,AuthService.allowedTo('user'));


router.route('/').post(addAddress).get(getLoggedUserAddress)
    
router.route('/:addressId').delete(removeAddress)

module.exports = router