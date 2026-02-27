const crypto = require('crypto')

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const asyncHandler = require("express-async-handler");
const ApiError = require('../utills/apiError');
const sendEmail = require('../utills/sendEmail');
const createToken = require('../utills/createToken')
const User = require('../models/userModel');


exports.signup = asyncHandler(async (req, res, next)=>{
    // 1) create user
    const user =await  User.create({
        name:req.body.name,
        email:req.body.email,
        password:req.body.password,
    });

    // 2) generate token
    const token = createToken(user.id);

    res.status(201).json({data:user, token})
})

exports.login = asyncHandler(async (req,res,next)=>{
    // 1) check if password and email in the body (validation)
    // 2) check if user exist & check is password is correct
    const user = await User.findOne({email: req.body.email});

    if(!user || !(await bcrypt.compare(req.body.password, user.password))){
        return next(new ApiError('incorrect email or password',401));
    }

    // 3) generate token 
    const token = createToken(user._id);

    // 4) send response to client side
    res.status(200).json({data: user,token})
})


// @desc make sure the user is loged in
exports.protect = asyncHandler(async(req,res,next)=>{
// 1) check if token exist , if exist get
    let token;
    if(req.headers.authorization && req.headers.authorization.startsWith('Bearer')){
        token = req.headers.authorization.split(' ')[1];
    }
    if(!token){
        return next(new ApiError('you are not login, please login to get access this route',401))
    }

    // 2) verify token(no change happen, expired token)
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // 3) check if user exist
    const currentUser = await User.findById(decoded.userId);
    if(!currentUser){
        return next( new ApiError('the user that belong to this token does not longer exist',401));
    }
    // 4) check if user change his password after token created
    if(currentUser.passwordChangedAt){
        const passChangedTimestamp = parseInt(currentUser.passwordChangedAt.getTime() /1000 , 10);

        if(passChangedTimestamp > decoded.iat){
            return next( new ApiError('user recently changed his password. please login again..',401))
        }
    }

    req.user = currentUser;
    next();
});


//@desc Authorization (user permisions)
//["admin","manager"]
exports.allowedTo = (...roles)=> 
    asyncHandler(async (req,res,next)=>{
        // 1) access roles
        // 2) access  registered user (req.user.role)
        if(!roles.includes(req.user.role)){
            return next(new ApiError('you are not allowed to access this route ',403))
        }
        next();
    }
);


//@desc forgpt password
//@route POST /api/v2/auth/forgotPassword
//@access public
exports.forgetPassword = asyncHandler(async (req, res, next)=>{
    // 1) get user by email
    const user = await User.findOne({ email:req.body.email});
    if(!user){
        return next( new ApiError(`there is no user with that email ${req.body.email}`,404))
    }
    // 2) if user exist, generate hash reset random 6 digits and save it in db
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedResetCode = crypto
        .createHash('sha256')
        .update(resetCode)
        .digest('hex');

    //save hashed password reset code into db
    user.passwordResetCode = hashedResetCode;

    // add expiration time for passsword reset code (10 min)
    user.passwordResetExpired = Date.now() + 10*60*1000;
    user.passwordResetVerified = false;

    await user.save();

    // 3) send the reset code via email
    const message = `Hi ${user.name} \n we recieved a request to reset the password on you e-shop account. \n
      ${resetCode} \n enter this code to complete the reset`;
    try{
        await sendEmail({
        email:user.email,
        subject:'Your password reset code (valid for 10 min) ',
        message,
    });
    }
    catch(err){
        user.passwordResetCode = undefined,
        user.passwordResetExpired = undefined,
        user.passwordResetVerified = undefined,

        await user.save();
        return next(new ApiError('there is an error in sending email',500));
    }
    res.status(200).json({status:"success", message:"Reset code sent to email"})
});


//@desc verify password reset code
//@route POST /api/v2/auth/verifyResetCode
//@access public
exports.verifyPassResetCode = asyncHandler (async (req, res ,next)=>{
    // 1) get user based on reset code
    const hashedResetCode = crypto
        .createHash('sha256')
        .update(resetCode)
        .digest('hex');
    const user = User.findOne({
        passwordResetCode :hashedResetCode,
        passwordResetExpired:{$gt:Date.now()},
    });
    if(!user){
        return next(new ApiError('reset code invalid or expired'));
    }

    // 2) reset code valid
    user.passwordResetVerified = true;
    await user.save();

    res.status(200).json({
        status:"success",
    })
})

//@desc reset password
//@route POST /api/v2/auth/resetPassword
//@access public
exports.resetPassword = asyncHandler(async (req, res, next)=>{
    // 1) get user based on email
    const user = await User.findOne({email:req.body.email});
    if(!user){
        return next(new ApiError(`there us no user with email ${req.body.email}`))
    }
    // 2) check if reset code is verified
    if(!user.passwordResetVerified){
        return next(new ApiError('reset code not verified ',400));
    }

    user.password =req.body.newPassword;
    user.passwordResetCode = undefined;
    user.passwordResetExpired = undefined;
    user.passwordResetVerified = undefined;
    await user.save();

    // 3) if every thing is ok , generate token 
    const token = createToken(user._id);
    res.status(200).json({token});

})


