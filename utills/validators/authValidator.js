const slugify = require('slugify')
const { check } = require('express-validator');
const validatorMiddleware = require('../../middleware/validatorMiddleware');
const User = require('../../models/userModel');



// @desc   Signup
// @route  GET /api/v1/auth/signup
// access  public
exports.signupValedator =[
    check('name')
    .notEmpty()
    .withMessage('User required ')
    .isLength({min : 3})
    .withMessage('too short User name')
    .custom((val, {req})=>{
        req.body.slug = slugify(val);
        return true;
    }),
    check('email')
    .notEmpty()
    .withMessage('email required')
    .isEmail()
    .withMessage('invalid email address')
    .custom((val) => User.findOne({ email:val}).then((user)=>{
        if(user){
            return Promise.reject(new Error('E-mail already in user'))
        }
    })),
    check('password')
    .notEmpty()
    .withMessage('password required')
    .isLength({min:6})
    .withMessage('password must be at least 6 characters')
    .custom((password , {req})=>{
        if(password !== req.body.passwordConfirm){
            throw new Error('password confirmation incorrect')
        }
        return true;
    }),
    check('passwordConfirm')
    .notEmpty()
    .withMessage('password confirmation required'),
    ,validatorMiddleware
];

// @desc   Login
// @route  GET /api/v1/auth/login
// access  public
exports.loginValedator =[
    check('email')
    .notEmpty()
    .withMessage('email required')
    .isEmail()
    .withMessage('invalid email address'),

    check('password')
    .notEmpty()
    .withMessage('password required')
    .isLength({min:6})
    .withMessage('password must be at least 6 characters')

    ,validatorMiddleware
];

