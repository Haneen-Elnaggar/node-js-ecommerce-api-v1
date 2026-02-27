const asyncHandler = require("express-async-handler");
const { v4: uuidv4 } = require('uuid');
const sharp = require('sharp');
const bcrypt = require('bcryptjs')

const factory = require('./handlersFactory');
const {uploadSingleImage} = require('../middleware/uploadImageMiddleware');
const createToken = require('../utills/createToken');
const User = require("../models/userModel");
const { default: slugify } = require("slugify");


//upload single image
exports.uploadUserImage = uploadSingleImage('profileImg');

// image proccessing
exports.resizeImage =asyncHandler(async (req,res,next)=>{
    const filename = `user-${uuidv4()}-${Date.now()}.jpeg`;
    if(req.file){
        await sharp(req.file.buffer)
        .resize(600,600)
        .toFormat('jpeg')
        .jpeg({quality: 90})
        .toFile(`uploads/users/${filename}`);

        // save image into our db
        req.body.profileImg = filename 
    }
    next();
})


// @desc   get list of users
// @route  GET /api/v1/users
// access  private
exports.getUsers = factory.getAll(User)

// @desc   get specific user by id
// @route  GET /api/v1/users
// access  private
exports.getUser = factory.getOne(User)

// @desc   create user
// @route  POST /api/v1/users
// access  private
exports.createUser = factory.createOne(User)

// @desc   update specific user by id
// @route  PUT /api/v1/users/:id
// access  private
exports.updateUser = asyncHandler(async (req, res, next) => {
  const document = await User.findByIdAndUpdate(
    req.params.id,{
        name:req.body.name,
        slug:req.body.slug,
        phone:req.body.phone,
        email:req.body.email,
        profileImg:req.body.profileImg,
        role:req.body.role,
    },
    { new: true,}
  );

  if (!document) {
    return next(new ApiError(`no document for this id ${req.params.id}`, 404));
  }
  res.status(200).json({ data: document });
});

exports.changeUserPassword = asyncHandler(async (req, res, next) => {
  const document = await User.findByIdAndUpdate(
    req.params.id,{
      password:await bcrypt.hash(req.body.password,12),
      passwordChangedAt:Date.now()
    },
    { new: true,}
  );

  if (!document) {
    return next(new ApiError(`no document for this id ${req.params.id}`, 404));
  }
  res.status(200).json({ data: document });
});

// @desc   delete specific user
// @route  DELETE /api/v1/users/:id
// access  private
exports.deleteUser = factory.deleteOne(User)

// @desc   get logged user data
// @route  GET /api/v1/users
// access  private/protect
exports.getLoggedUserDate = asyncHandler( async(req,res,next)=>{
  req.params.id = req.user._id;
  next()
});

// @desc   update logged user [password]
// @route  PUT /api/v1/updateMyPassword
// access  private/protect
exports.updateLoggedUserPassword =asyncHandler( async(req,res,next)=>{
  // 1) update user password based user payload(req.user._id)
  const user = await User.findByIdAndUpdate(
    req.user._id,{
      password:await bcrypt.hash(req.body.password,12),
      passwordChangedAt:Date.now()
    },
    { new: true,}
  );

  // 2) generate token
  const token = createToken(user._id)

  res.status(200).json({data:user , token})
})

// @desc   update logged user data [without password, role]
// @route  PUT /api/v1/updateMe
// access  private/protect
exports.updateLoggedUserData = asyncHandler (async (req,res,next)=>{
  const updatedUser =await User.findByIdAndUpdate(req.user._id,{
    name:req.body.name,
    email:req.body.email,
    phone:req.body.phone
  },{new : true})

  res.status(200).json({data:updatedUser});
})

// @desc   deactivate logged user 
// @route  PUT /api/v1/deleteMe
// access  private/protect
exports.deletLoggedUserData = asyncHandler( async (req,res,next)=>{
  await User.findByIdAndUpdate(req.user._id, {active:false});
  res.status(204).json({status:"success"})
})