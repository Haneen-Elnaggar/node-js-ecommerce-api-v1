const express = require('express');
//const multer  = require('multer');

const {getCategoryValedator,
    updateCategoryValedator,
    deleteCategoryValedator,
    createCategoryValedator
    } =require('../utills/validators/categoryValidator')

const {
    getCategories,
    createCategory,
    getCategory,
    updateCategory,
    deleteCategory,
    uploadCategoryImage,
    resizeImage
} = require('../services/categoryService');

const AuthService = require('../services/authService');

const subCategoryRoute = require('./subCategoryRoute');

const router = express.Router();
// nested route
// GET api/v1/categories/categoryId/subcategories
router.use('/:categoryId/subcategories',subCategoryRoute)

router.route('/')
    .get(getCategories)
    .post(
        AuthService.protect,
        AuthService.allowedTo('admin','manager'),
        uploadCategoryImage,
        resizeImage,
        createCategoryValedator,
        createCategory);
    
router.route('/:id')
    .get(getCategoryValedator,getCategory)
    .put(AuthService.protect,
        AuthService.allowedTo('admin','manager'),
        uploadCategoryImage,
        resizeImage,
        updateCategoryValedator,
        updateCategory)
    .delete(AuthService.protect,
        AuthService.allowedTo('admin'),
        deleteCategoryValedator,
        deleteCategory);

module.exports = router;