const express = require('express');

const {
    createReviewValedator,
    updateReviewValedator,
    getReviewValedator,
    deleteReviewValedator
} = require('../utills/validators/reviewValidator');
const {
    getReview,
    getReviews,
    createReview,
    updateReview,
    deleteReview,
    createFilterObj,
    setProductIdAndUserToBody
} = require('../services/reviewService');

const AuthService = require('../services/authService');

const router = express.Router({mergeParams:true});

router.route('/')
    .get(createFilterObj,getReviews)
    .post(
        AuthService.protect,
        AuthService.allowedTo('user'),
        setProductIdAndUserToBody,
        createReviewValedator,
        createReview
    );
    
router.route('/:id')
    .get(getReviewValedator,getReview)
    .put(   
        AuthService.protect,
        AuthService.allowedTo('user'),
        updateReviewValedator,
        updateReview
    )

    .delete(
        AuthService.protect,
        AuthService.allowedTo('admin','manager','user'),
        deleteReviewValedator,
        deleteReview
    );

module.exports = router;