const factory = require('./handlersFactory');
const Review = require("../models/reviewModel");


// Nested route 
// GET  /api/v1/products/:productId/reviews
exports.createFilterObj = (req,res,next)=>{
    let filterObject ={};
    if(req.params.productId) filterObject = {product : req.params.productId};
    req.filterObj = filterObject;
    next();
}
exports.setProductIdAndUserToBody =(req,res,next)=>{
    // nested route
    if(! req.body.product) req.body.product = req.params.productId;
    if(!req.body.user) req.body.user = req.user._id
    next();
}

// @desc   get list of reviews
// @route  GET /api/v1/revoiews
// access  public
exports.getReviews = factory.getAll(Review)

// @desc   get specific review by id
// @route  GET /api/v1/reviews
// access  public
exports.getReview = factory.getOne(Review)



// @desc   create review
// @route  POST /api/v1/reviews
// access  private/protect/User
exports.createReview = factory.createOne(Review)

// @desc   update specific review by id
// @route  PUT /api/v1/reviews/:id
// access  private/protect/User
exports.updateReview = factory.updateOne(Review);

// @desc   delete specific review
// @route  DELETE /api/v1/reviews/:id
// access  private/protect/User-Admin-Manager
exports.deleteReview = factory.deleteOne(Review)
