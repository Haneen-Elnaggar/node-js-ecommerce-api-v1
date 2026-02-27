const express = require('express');

const {
    createCashOrder,
    filterOrdersForLoggeduser,
    findAllOrders,
    findSpecificOrders,
    udateOrderToPaid,
    udateOrderToDelivered,
    checkoutSession
}= require('../services/orderServie')
const AuthService = require('../services/authService');

const router = express.Router();
router.use(AuthService.protect);
router.get('/checkout-session/:cartId',AuthService.allowedTo('user'),checkoutSession)

router.route('/:cartId').post(AuthService.allowedTo('user'),createCashOrder);
router.get('/',AuthService.allowedTo('user','admin','manager'),filterOrdersForLoggeduser,findAllOrders);
router.get('/:id',findSpecificOrders);

router.put('/:id/pay',AuthService.allowedTo('admin'),udateOrderToPaid);
router.put('/:id/deliver',AuthService.allowedTo('admin'),udateOrderToDelivered);


module.exports = router;