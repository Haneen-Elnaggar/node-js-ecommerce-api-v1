const factory = require('./handlersFactory');
const SubCategory = require('../models/subCategoryModel');

exports.setCategoryIdToBody =(req,res,next)=>{
    // nested route
    if(! req.body.category) req.body.category = req.params.categoryId;
    next();
}

exports.createFilterObj = (req,res,next)=>{
    let filterObject ={};
    if(req.params.categoryId) filterObject = {category : req.params.categoryId};
    req.filterObj = filterObject;
    next();
}

// @desc   get list of subcategories
// @route  GET /api/v1/subcategories
// access  public
exports.getSubCategories = factory.getAll(SubCategory)

// @desc   get specific category by id
// @route  GET /api/v1/categories
// access  public
exports.getSubCategory = factory.getOne(SubCategory)

// @desc   create subcategory
// @route  POST /api/v1/subcategories
// access  private
exports.createSubCategory = factory.createOne(SubCategory)

// @desc   update specific subcategory by id
// @route  PUT /api/v1/subcategories/:id
// access  private
exports.updateSubCategory = factory.updateOne(SubCategory)

// @desc   delete specific subcategory
// @route  DELETE /api/v1/subcategories/:id
// access  private
exports.deleteSubCategory = factory.deleteOne(SubCategory);
