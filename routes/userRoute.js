const express = require('express');
const {
    getUserValedator,
    updateUserValedator,
    deleteUserValedator,
    createUserValedator,
    changeUserPasswordValidator,
    updateLoggedUserValedator
    } =require('../utills/validators/userValidator')
const {
    getUser,
    getUsers,
    createUser,
    updateUser,
    deleteUser,
    uploadUserImage,
    resizeImage,
    changeUserPassword,
    getLoggedUserDate,
    updateLoggedUserPassword,
    updateLoggedUserData,
    deletLoggedUserData
} = require('../services/userService');

const AuthService = require('../services/authService');

const router = express.Router();

router.use(AuthService.protect)

router.get('/getMe',getLoggedUserDate,getUser)
router.put('/changeMyPassword',updateLoggedUserPassword)
router.put('/updateMe',updateLoggedUserValedator,updateLoggedUserData)
router.delete('/deleteMe',deletLoggedUserData);


router.use( AuthService.allowedTo('admin','manager'));

router.put('/changePassword/:id',changeUserPasswordValidator,changeUserPassword);

router.route('/')
    .get(getUsers)
    .post(
            uploadUserImage,
            resizeImage,
            createUserValedator,
            createUser
        );
    
router.route('/:id')
    .get(
            getUserValedator,
            getUser
        )
    .put(
            uploadUserImage,
            resizeImage,
            updateUserValedator,
            updateUser
        )
    .delete(
            deleteUserValedator,
            deleteUser
        );

module.exports = router;