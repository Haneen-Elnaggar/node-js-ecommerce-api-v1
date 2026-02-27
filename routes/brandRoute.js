const express = require('express');
const {
    getBrandValedator,
    updateBrandValedator,
    deleteBrandValedator,
    createBrandValedator
    } =require('../utills/validators/brandValidator')

const {
    getBrand,
    getBrands,
    createBrand,
    updateBrand,
    deleteBrand,
    uploadBrandImage,
    resizeImage
} = require('../services/brandServices');

const AuthService = require('../services/authService');

const router = express.Router();

router.route('/')
    .get(getBrands)
    .post(AuthService.protect,
            AuthService.allowedTo('admin','manager'),
            uploadBrandImage,
            resizeImage,
            createBrandValedator,
            createBrand);
    
router.route('/:id')
    .get(getBrandValedator,getBrand)
    .put(   
        AuthService.protect,
        AuthService.allowedTo('admin','manager'),
        uploadBrandImage,
        resizeImage,
        updateBrandValedator,
        updateBrand)

    .delete(AuthService.protect,
            AuthService.allowedTo('admin'),
            deleteBrandValedator,
            deleteBrand);

module.exports = router;