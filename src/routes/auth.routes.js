const {Router} = require('express');
const authController = require('../controllers/auth.controller')
const emailController = require('../controllers/email.controller')

const authRouter = Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
authRouter.post('/register', authController.registerUserController);

/**
 * @route POST /api/auth/login
 * @desc Login a user
 * @access Public
 */
authRouter.post('/login', authController.loginUserController);

authRouter.post('/send-email', emailController.sendEmailController);

authRouter.post('/logout', authController.logoutUserController);

module.exports = authRouter;