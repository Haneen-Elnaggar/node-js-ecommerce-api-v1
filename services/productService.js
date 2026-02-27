const asyncHandler = require("express-async-handler");
const { v4: uuidv4 } = require('uuid');
const sharp = require('sharp');
const {uploadMixImages} = require('../middleware/uploadImageMiddleware')
const factory = require('./handlersFactory');
const Product = require("../models/productModel");


exports.uploadProductImage = uploadMixImages([
    {
    name:'imageCover',
    maxCount:1,
    },
    {
        name:'images',
        maxCount:5,
    }
]);

exports.resizeProductImages = asyncHandler(async(req, res ,next)=>{
    console.log(req.files);


    if (req.files.imageCover){
        const imageCoverFileName = `product-${uuidv4()}-${Date.now()}-cover.jpeg`;

        await sharp(req.files.imageCover[0].buffer)
        .resize(2000,1333)
        .toFormat('jpeg')
        .jpeg({quality: 95})
        .toFile(`uploads/products/${imageCoverFileName}`);

        req.body.imageCover = imageCoverFileName;
    }

    if(req.files.images){
        await Promise.all(
        req.files.images.map(async(img,index)=>{
            req.body.images =[]
            const imageName = `product-${uuidv4()}-${Date.now()}${index+1}.jpeg`;

            await sharp(img.buffer)
            .resize(2000,1333)
            .toFormat('jpeg')
            .jpeg({quality: 95})
            .toFile(`uploads/products/${imageName}`);

            req.body.images.push(imageName);
        }))
    next()

    }
})


// @desc   get list of products
// @route  GET /api/v1/pro
// ducts
// access  public
exports.getProducts = factory.getAll(Product,'Products')

// @desc   get specific product by id
// @route  GET /api/v1/products
// access  public
exports.getProduct = factory.getOne(Product,'reviews')

// @desc   create product
// @route  POST /api/v1/products
// access  private
exports.createProduct = factory.createOne(Product)

// @desc   update specific product by id
// @route  PUT /api/v1/products/:id
// access  private
exports.updateProduct = factory.updateOne(Product)

// @desc   delete specific product
// @route  DELETE /api/v1/products/:id
// access  privates
exports.deleteProduct = factory.deleteOne(Product)
