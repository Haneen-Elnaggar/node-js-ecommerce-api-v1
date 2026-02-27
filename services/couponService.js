const factory = require('./handlersFactory');
const Coupon = require("../models/couponModel");


// @desc   get list of Coupons
// @route  GET /api/v1/coupons
// access  private (admin- manager)
exports.getCoupons = factory.getAll(Coupon)

// @desc   get specific Coupon by id
// @route  GET /api/v1/coupons
// access  private (admin- manager)
exports.getCoupon = factory.getOne(Coupon)

// @desc   create Coupon
// @route  POST /api/v1/Coupons
// access  private (admin- manager)
exports.createCoupon = factory.createOne(Coupon)

// @desc   update specific Coupon by id
// @route  PUT /api/v1/coupons/:id
// access  private (admin- manager)
exports.updateCoupon = factory.updateOne(Coupon);

// @desc   delete specific Coupon
// @route  DELETE /api/v1/coupons/:id
// access  private (admin- manager)
exports.deleteCoupon = factory.deleteOne(Coupon)
