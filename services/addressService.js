const asyncHandler = require("express-async-handler");

const User = require("../models/userModel");

// @desc   add address to user addresses list
// @route  POST /api/v1/addresses
// access  private/User
exports.addAddress = asyncHandler (async(req,res,next)=>{
    const user = await User.findByIdAndUpdate(req.user._id,
        {
        // $addToSet --> add Address object to user addresses array if Address not exist
        $addToSet:{ addresses: req.body},
        },
        { new : true}
    );
    res.status(200).json({ 
        status :'success',
        message: 'Address added succeessfully ',
        data : user.addresses
    })
})

// @desc   remove Address from user addresses list
// @route  DELETE /api/v1/addresses/:addressId
// access  private/User
exports.removeAddress = asyncHandler (async(req,res,next)=>{
    const user = await User.findByIdAndUpdate(req.user._id,
        {
        // $pull --> remove Address object from user array if AddressId exist
        $pull:{ addresses: {_id:req.params.addressId}},
        },
        { new : true}
    );
    res.status(200).json({ 
        status :'success',
        message: 'Address removed succeessfully',
        data : user.addresses
    })
})

// @desc   get logged user addresses list
// @route  DELETE /api/v1/addresses
// access  private/User
exports.getLoggedUserAddress = asyncHandler (async(req,res,next)=>{
    const user = await User.findById(req.user._id).populate('addresses');
    res.status(200).json({
        status:'success',
        results : user.addresses.length,
        data:user.addresses
    })

})

