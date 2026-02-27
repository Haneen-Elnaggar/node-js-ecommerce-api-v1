const slugify = require('slugify')
const { check , body} = require('express-validator');
const validatorMiddleware = require('../../middleware/validatorMiddleware');

exports.getCategoryValedator=[
    check('id').isMongoId().withMessage('invalid category id format'),
    validatorMiddleware,
];


exports.createCategoryValedator =[
    check('name')
    .notEmpty()
    .withMessage('category required ')
    .isLength({min : 3})
    .withMessage('too short category name')
    .isLength({max :32})
    .withMessage('too long category name')
    .custom((val, {req})=>{
        req.body.slug = slugify(val);
        return true;
    }),
    validatorMiddleware
];

exports.updateCategoryValedator =[
    check('id').isMongoId().withMessage('invalid category id format'),
    body('name')
        .optional()
        .custom((val, {req})=>{
            req.body.slug = slugify(val);
            return true;
        }),
    validatorMiddleware,
];

exports.deleteCategoryValedator =[
    check('id').isMongoId().withMessage('invalid category id format'),
    validatorMiddleware,
];