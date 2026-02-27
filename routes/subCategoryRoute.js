const express = require('express');

const {createSubCategory,
    getSubCategories,
    getSubCategory,
    updateSubCategory,
    deleteSubCategory,
    setCategoryIdToBody,
    createFilterObj
}= require('../services/subCategoryService');

const {
    createSubCategoryValidator,
    updateSubCategoryValedator,
    deleteSubCategoryValedator,
    getSubCategoryValedator
} = require('../utills/validators/subCategoryValidator');

const AuthService = require('../services/authService');

//mergeParams: allow us to access parameters on other routers
//ex: we need to access categoryId from category router
const router = express.Router({mergeParams: true});

router
    .route('/')
    .post(AuthService.protect,
            AuthService.allowedTo('admin','manager'),
            setCategoryIdToBody,
            createSubCategoryValidator,
            createSubCategory)
    .get(createFilterObj,getSubCategories);

router
    .route('/:id')
    .get(getSubCategoryValedator,getSubCategory)
    .put(AuthService.protect,
            AuthService.allowedTo('admin','manager'),
            updateSubCategoryValedator,
            updateSubCategory)
    .delete(AuthService.protect,
            AuthService.allowedTo('admin'),
            deleteSubCategoryValedator,
            deleteSubCategory)

module.exports = router;