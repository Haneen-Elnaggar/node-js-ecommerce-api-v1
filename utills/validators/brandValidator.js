const slugify = require('slugify')
const { check , body} = require('express-validator');
const validatorMiddleware = require('../../middleware/validatorMiddleware');

exports.getBrandValedator=[
    check('id').isMongoId().withMessage('invalid Brand id format'),
    validatorMiddleware,
];


exports.createBrandValedator =[
    check('name')
    .notEmpty()
    .withMessage('Brand required ')
    .isLength({min : 3})
    .withMessage('too short Brand name')
    .isLength({max :32})
    .withMessage('too long Brand name')
    .custom((val, {req})=>{
        req.body.slug = slugify(val);
        return true;
    }),
    validatorMiddleware
];

exports.updateBrandValedator =[
    check('id').isMongoId().withMessage('invalid Brand id format'),
    body('name')
    .optional()
    .custom((val, {req})=>{
        req.body.slug = slugify(val);
        return true;
    })
    ,validatorMiddleware,
];

exports.deleteBrandValedator =[
    check('id').isMongoId().withMessage('invalid Brand id format'),
    validatorMiddleware,
];