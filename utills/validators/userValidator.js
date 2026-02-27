const slugify = require('slugify')
const { check , body} = require('express-validator');
const validatorMiddleware = require('../../middleware/validatorMiddleware');
const User = require('../../models/userModel');
const { param } = require('../../routes/userRoute');
const bcrypt = require('bcryptjs')

exports.createUserValedator =[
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
    check('phone')
    .optional()
    .isMobilePhone(['ar-EG','ar-SA'])
    .withMessage('invalid phone number only accept Egy and SA phone numbers'),
    check('profileImg').optional(),
    check('role').optional()
    ,validatorMiddleware
];

exports.getUserValedator=[
    check('id').isMongoId().withMessage('invalid User id format'),
    validatorMiddleware,
];


exports.updateUserValedator =[
    check('id').isMongoId().withMessage('invalid User id format'),
    body('name')
    .optional()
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
    check('phone')
    .optional()
    .isMobilePhone(['ar-EG','ar-SA'])
    .withMessage('invalid phone number only accept Egy and SA phone numbers'),
    check('profileImg').optional(),
    check('role').optional()
    ,validatorMiddleware,
];

exports.changeUserPasswordValidator =[
    body('currentPassword')
    .notEmpty()
    .withMessage('you must rnter your current password'),
    body('passwordConfirm')
    .notEmpty()
    .withMessage('you must enter the password confirm'),
    body('password')
    .notEmpty()
    .withMessage('you must enter new password')
    .custom(async (val,{req})=>{
        // 1) verify current password
        const user = await User.findById(req.params.id);
        if(!user) {
            throw new Error('there is no user for this id');
        }
        const isCorrectPassword = await bcrypt.compare(req.body.currentPassword, user.password);
        if(! isCorrectPassword){
            throw new Error('incorrect current password');
        }
        // 2) verify password confirm
        if(val !== req.body.passwordConfirm){
            throw new Error('password confirmation incorrect')
        }
        return true;
    }),
    validatorMiddleware
]

exports.deleteUserValedator =[
    check('id').isMongoId().withMessage('invalid User id format'),
    validatorMiddleware,
];

exports.updateLoggedUserValedator =[
    body('name')
    .optional()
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
    check('phone')
    .optional()
    .isMobilePhone(['ar-EG','ar-SA'])
    .withMessage('invalid phone number only accept Egy and SA phone numbers'),
    check('profileImg').optional(),
    check('role').optional()
    ,validatorMiddleware,
];
