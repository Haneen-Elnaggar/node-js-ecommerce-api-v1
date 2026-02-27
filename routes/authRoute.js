const express = require('express');
const {
    signupValedator,
    loginValedator
    } =require('../utills/validators/authValidator')
const {
    signup,
    login,
    forgetPassword,
    verifyPassResetCode,
    resetPassword
} = require('../services/authService');


const router = express.Router();


router.post('/signup',signupValedator,signup);
router.post('/login',loginValedator,login);
router.post('/forgotPassword',forgetPassword);
router.post('/verifyResetCode',verifyPassResetCode);
router.put('/resetPassword',resetPassword);


module.exports = router;