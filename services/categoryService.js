const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');
const asyncHandler = require("express-async-handler");
const factory = require('./handlersFactory');
const Category = require("../models/categoryModel");
const {uploadSingleImage} = require('../middleware/uploadImageMiddleware')

//upload single image
exports.uploadCategoryImage = uploadSingleImage('image');

// image proccessing
exports.resizeImage =asyncHandler(async (req,res,next)=>{
    if (req.file){
        const filename = `category-${uuidv4()}-${Date.now()}.jpeg`
        await sharp(req.file.buffer)
        .resize(600,600)
        .toFormat('jpeg')
        .jpeg({quality: 90})
        .toFile(`uploads/categories/${filename}`);

        // save image into our db
        req.body.image = filename
    } 
    next();
})

// @desc   get list of categories
// @route  GET /api/v1/categoriess
// access  public
exports.getCategories = factory.getAll(Category)

// @desc   get specific category by id
// @route  GET /api/v1/categories
// access  public
exports.getCategory = factory.getOne(Category)

// @desc   create category
// @route  POST /api/v1/categories
// access  private
exports.createCategory = factory.createOne(Category)

// @desc   update specific category by id
// @route  PUT /api/v1/categories/:id
// access  private
exports.updateCategory = factory.updateOne(Category)

// @desc   delete specific category
// @route  DELETE /api/v1/categories/:id
// access  private
exports.deleteCategory = factory.deleteOne(Category);
