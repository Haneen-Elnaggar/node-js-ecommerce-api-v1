const asyncHandler = require("express-async-handler");
const ApiError = require('../utills/apiError');
const Product = require('../models/productModel')
const Cart = require('../models/cartModel');
const Coupon = require('../models/couponModel');


const calcTotalPrice =(cart)=>{
    let totalPrice = 0;
    cart.cartItems.forEach((item)=>{
        totalPrice += (item.quantity * item.price);
    });
    cart.totalCartPrice =totalPrice;
    cart.totalPriceAfterDiscount = undefined
    return totalPrice;
}

//@desc add product to cart
//@route POST /api/v1/cart
//@access private/ User
exports.addProductToCart = asyncHandler (async (req,res,next)=>{
    const {productId,color} = req.body;

    const product = await Product.findById(productId);
    // get cart for logged user
    let cart = await Cart.findOne({user: req.user._id});
    if(!cart){
        // create cart for logged user with product
        cart = await Cart.create({
            user:req.user._id,
            cartItems:[{product:productId, color , price:product.price}]
        })
    }else{
        // product exist in cart -> update product quantity
        const productIndex = cart.cartItems.findIndex(item=> item.product.toString() === productId && item.color === req.body.color)
        if(productIndex > -1){
            const cartItem = cart.cartItems[productIndex];
            cartItem.quantity +=1;
            cart.cartItems[productIndex] = cartItem;
        }
        // product not exist in cart -> push product to cartItems array
        else{
            cart.cartItems.push({product:productId, color , price:product.price})
        }
    }

    // calculate total cart price
    calcTotalPrice(cart);
    
    await cart.save();
    res.status(200).json({ status : "success", message:"product added to cart successfully",numOfCartItems:cart.cartItems.length, data:cart});
});

//@desc get logged user cart
//@route GET /api/v1/cart
//@access private/ User
exports.getLoggedUserCart = asyncHandler (async (req,res,next)=>{
    const cart = await Cart.findOne({ user: req.user._id});
    if(!cart){
        return next(new ApiError(`there is no cart for this user id :${req.user._id}`,404));
    }
    res.status(200).json({ status:"success", numOfCartItems:cart.cartItems.length, data:cart})
});

//@desc remove specific cart item
//@route DELETE /api/v1/cart/:itemId
//@access private/ User
exports.removeSpecificCartItem = asyncHandler (async (req,res,next)=>{
    const cart = await Cart.findOneAndUpdate(
        {user:req.user._id},
        {
            $pull: {cartItems:{_id:req.params.itemId}}
        },
        {new : true}
    )
    calcTotalPrice(cart);
    cart.save();

    res.status(200).json({ status:"success", numOfCartItems:cart.cartItems.length, data:cart})

})


//@desc clear logged user cart
//@route DELETE /api/v1/cart
//@access private/ User
exports.clearCart = asyncHandler (async (req,res,next)=>{
    await Cart.findOneAndDelete({ user:req.user._id});
    res.status(204).send();
})


//@desc update specific cart iotem quantity
//@route PUT /api/v1/cart
//@access private/ User
exports.updatecartItemQuantity = asyncHandler (async (req,res,next)=>{
    const {quantity} = req.body;
    const cart = await Cart.findOne({user:req.user._id});
    if(!cart){
        return next(new ApiError(`there is no cart for user ${req.user._id}`,404));
    }

    const itemIndex = cart.cartItems.findIndex(
        (item) => item._id.toString() === req.params.itemId
    );
    if(itemIndex > -1){
        const cartItem = cart.cartItems[itemIndex];
        cartItem.quantity = quantity;
        cart.cartItems[itemIndex] = cartItem;
    }else{
        return next(new ApiError(`there is no item for this id ${req.params.itemId}`,404))
    }
    calcTotalPrice(cart);
    await cart.save();
    res.status(200).json({ status:"success", numOfCartItems:cart.cartItems.length, data:cart})
})

//@desc apply coupon on logged user cart
//@route PUT /api/v1/cart
//@access private/ User
exports.applyCoupon = asyncHandler (async (req,res,next)=>{
    // 1) get coupon based on coupon name
    const coupon = await Coupon.findOne({ name:req.body.coupon, expire: {$gt: Date.now()}});
    if(!coupon){
        return next(new ApiError(`coupon is invalid or expired`,404));
    }
    // 2) get logged user cart to get total cart price
    const cart = await Cart.findOne({user:req.user._id});
    const totalPrice =cart.totalCartPrice;

    //3) calculate price after discount
    const totalPriceAfterDiscount = (totalPrice - (totalPrice*coupon.discount) /100).toFixed(2);
    cart.totalPriceAfterDiscount = totalPriceAfterDiscount;

    await cart.save();
    res.status(200).json({ status:"success", numOfCartItems:cart.cartItems.length, data:cart})
})