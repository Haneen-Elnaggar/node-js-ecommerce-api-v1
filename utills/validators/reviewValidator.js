const { check , body} = require('express-validator');
const validatorMiddleware = require('../../middleware/validatorMiddleware');
const Review  = require('../../models/reviewModel');

exports.createReviewValedator =[
    check('title').optional(),
    check('ratings')
    .notEmpty()
    .withMessage('ratings value required')
    .isFloat({min:1,max:5})
    .withMessage('ratings value must be between 1:5'),
    check('user')
    .isMongoId()
    .withMessage('invalid review id format'),
    check('product')
    .isMongoId()
    .withMessage('invalid review id format')
    .custom((val , {req})=>{
        // check if logged user create review before
        return Review.findOne({user: req.user._id , product: req.body.product}).then((review)=>{
            if(review){
                return Promise.reject( new Error('You already created a review before'))
            }
        })
    })
    ,validatorMiddleware
];

exports.getReviewValedator=[
    check('id').isMongoId().withMessage('invalid Review id format'),
    validatorMiddleware,
];


exports.updateReviewValedator =[
    check('id').isMongoId().withMessage('invalid Review id format')
    .custom((val ,{req})=>{
        // check review ownership before update
        return Review.findById(val).then((review)=>{
            if(!review){
                return Promise.reject( new Error(`there is no review with this id ${val}`))
            }
            if(review.user._id.toString() !== req.user._id.toString()){
                return Promise.reject( new Error(`you are not allowed to perform this action`))
            }
        })
    })
    ,validatorMiddleware,
];

exports.deleteReviewValedator =[
    check('id').isMongoId().withMessage('invalid Review id format')
    .custom((val ,{req})=>{
        if(req.user.role=== 'user'){
            return Review.findById(val).then((review)=>{
                if(!review){
                    return Promise.reject( new Error(`there is no review with this id ${val}`))
                }
                if(review.user._id.toString() !== req.user._id.toString()){
                    return Promise.reject( new Error(`you are not allowed to perform this action`))
                }
            })
        }
        return true;
    }),
    validatorMiddleware,
];