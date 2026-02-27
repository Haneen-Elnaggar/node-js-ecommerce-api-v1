const slugify = require('slugify')
const { check, body } = require('express-validator');
const validatorMiddleware = require('../../middleware/validatorMiddleware');

exports.getSubCategoryValedator=[
    check('id').isMongoId().withMessage('invalid subcategory id format'),
    validatorMiddleware,
];

exports.createSubCategoryValidator = [
    check('name')
        .notEmpty()
        .withMessage('SubCategory required')
        .isLength({ min : 2})
        .withMessage('Too short subcategory name')
        .isLength({ max :32 })
        .withMessage('Too long subcategory name')
        .custom((val, {req})=>{
            req.body.slug = slugify(val);
            return true;
        }),
    check('category')
        .notEmpty()
        .withMessage('subCategory must belong to category')
        .isMongoId()
        .withMessage('Invalid category id format'),
    validatorMiddleware
];

exports.updateSubCategoryValedator =[
    check('id').isMongoId().withMessage('invalid subcategory id format'),
    body('name')
        .custom((val, {req})=>{
            req.body.slug = slugify(val);
            return true;
        })
        ,
    validatorMiddleware,
];

exports.deleteSubCategoryValedator =[
    check('id').isMongoId().withMessage('invalid subcategory id format'),
    validatorMiddleware,
];