const asyncHandler = require("express-async-handler");

const User = require("../models/userModel");
const { Result } = require("express-validator");

// @desc   add product to wishlist
// @route  POST /api/v1/wishlist
// access  private/User
exports.addProductToWishList = asyncHandler (async(req,res,next)=>{
    const user = await User.findByIdAndUpdate(req.user._id,
        {
        // $addToSet --> add productId to wishlist array if productId not exist
        $addToSet:{ wishlist: req.body.productId},
        },
        { new : true}
    );
    res.status(200).json({ 
        status :'success',
        message: 'Product added succeessfully to you wishlist',
        data : user.wishlist
    })
})

// @desc   remove product from wishlist
// @route  DELETE /api/v1/wishlist/:productId
// access  private/User
exports.removeProductFromWishList = asyncHandler (async(req,res,next)=>{
    const user = await User.findByIdAndUpdate(req.user._id,
        {
        // $pull --> remove productId from wishlist array if productId exist
        $pull:{ wishlist: req.params.productId},
        },
        { new : true}
    );
    res.status(200).json({ 
        status :'success',
        message: 'Product removed succeessfully from you wishlist',
        data : user.wishlist
    })
})

// @desc   get logged user wishlist
// @route  DELETE /api/v1/wishlist
// access  private/User
exports.getLoggedUserWishlist = asyncHandler (async(req,res,next)=>{
    const user = await User.findById(req.user._id).populate('wishlist');
    res.status(200).json({
        status:'success',
        results : user.wishlist.length,
        data:user.wishlist
    })

})

