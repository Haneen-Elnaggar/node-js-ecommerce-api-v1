const slugify = require('slugify')
const {check,body} = require('express-validator');
const validatorMiddleware = require('../../middleware/validatorMiddleware');
const Category = require('../../models/categoryModel')
const SubCategory = require('../../models/subCategoryModel');


exports.createProductValidator = [
    check('title')
        .notEmpty()
        .withMessage('title reqired')
        .isLength({ min : 3})
        .withMessage('too sort product title')
        .optional()
        .custom((val, {req})=>{
            req.body.slug = slugify(val);
            return true;
        }),
    check('description')
        .notEmpty()
        .withMessage('description reqired')
        .isLength({ max: 2000})
        .withMessage('too long product description'),
    check('quantity')
        .notEmpty()
        .withMessage('product quantity is required')
        .isNumeric()
        .withMessage('product quantity must be a number'),
    check('sold')
        .optional()
        .isNumeric()
        .withMessage('product quantity must be a number'),
    check('price')
        .notEmpty()
        .withMessage('product price is reqired')
        .isNumeric()
        .withMessage('product price must be a number')
        .isLength({ max:20})
        .withMessage('too long price'),
    check('priceAfterDiscount')
        .optional()
        .isNumeric()
        .withMessage('product priceAfterDiscount must be a number')
        .toFloat()
        .custom( (value, { req } )=>{
            if(req.body.price <= value){
                throw new Error('priceAfterDiscount must be lower than price');
            }
            return true;
        }),
    check('colors')
        .optional()
        .isArray()
        .withMessage('colors should be array of string'),
    check('imageCover')
        .notEmpty()
        .withMessage('product image cover is required'),
    check('images')
        .optional()
        .isArray()
        .withMessage('image should be array of string'),
    check('category')
        .notEmpty()
        .withMessage('product nust be belong to category')
        .isMongoId()
        .withMessage('invalid id format')
        .custom((categoryId)=>
            Category.findById(categoryId).then((category)=>{
                if(!category){
                    return Promise.reject(
                        new Error (`No category for this id: ${categoryId}`)
                    );
                }
            })
        ),
    check('subCategories')
        .optional()
        .isMongoId()
        .withMessage('invalid id format')
        .custom((subCategoriesIds)=>
            SubCategory.find({_id: { $exists:true ,$in:subCategoriesIds}}).then(        //if _id refer to actual subCategory , give me all this subCategories and if subCategoriesIds exist in ti 
                (result)=>{
                    if(result.length<1 || result.length !== subCategoriesIds.length){
                        return Promise.reject(
                            new Error (`invalid subcategories Ids`)
                        )
                    }
                }
            )
    )
    .custom((val,{ req })=>
        SubCategory.find({ category: req.body.category}).then(
            (subCategories)=>{
                const subCategoriesIdInDB =[]
                subCategories.forEach((subCategory)=>{
                    subCategoriesIdInDB.push(subCategory._id.toString())
                });
                // check if subCategories ids in db include subcategories in req.body (true,false)
                const checker = (target,arr)=> target.every((v)=> arr.includes(v));
                if(!checker(val,subCategoriesIdInDB)){
                    return Promise.reject(
                        new Error (`subCategories not belong to category`)
                    );
                }
            }
        )   
    ),
    check('brand')
        .optional()
        .isMongoId()
        .withMessage('invalid id format'),
    check('ratingsAverage')
        .optional()
        .isNumeric()
        .withMessage('ratingsAverage must be a number')
        .isLength({ min: 1})
        .withMessage('rating must be above or equal 1')
        .isLength({ max: 5})
        .withMessage('rating must be below or equal 5'),
    check('ratingQuantity')
        .optional()
        .isNumeric()
        .withMessage('ratingQuantity must be a number'),
    
    validatorMiddleware
]

exports.getProductValidator=[
    check('id').isMongoId().withMessage('invalid product id format'),
    validatorMiddleware
]
exports.updateProductValidator =[
    check('id').isMongoId().withMessage('invalid product id format'),
    body('title')
        .optional()
        .custom((val, {req})=>{
            req.body.slug = slugify(val);
            return true;
        }),
    validatorMiddleware
]

exports.deleteProductValidator = [
    check('id').isMongoId().withMessage('invalid product id format'),
    validatorMiddleware
]