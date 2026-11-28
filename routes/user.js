const express = require('express');
const User = require('../models/user.js')
const asyncWrap = require('../utils/wrapAsync.js');
const passport = require('passport');
const { saveRedirectUrl } = require('../middleware.js');
const userController = require('../controllers/users.js');

const router = express.Router();

router.route('/login')
    .get(userController.renderLoginForm)
    .post(saveRedirectUrl,
        passport.authenticate('local',
            {
                failureRedirect: "/login",
                failureFlash: true
            }),
        userController.login
    );

router.route('/signup')
    .get(userController.renderSignupForm)
    .post(asyncWrap(userController.createUser));


router.get('/logout', userController.logout);

module.exports = router;