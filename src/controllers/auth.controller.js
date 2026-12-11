
const userModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendRegistrationEmail } = require('../services/email.service');
const { sendEmailController } = require('../controllers/email.controller');
const tokenBlackListModel = require('../models/blackList.model');
/**
 * @name registerUserController
 * @desc Register a new user requires username, email,password
 * @route POST /api/auth/register
 * @access Public
 */

 
async function registerUserController(req, res) {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'Please provide username, email and password'
            });
        }

        const isUserAlreadyExist = await userModel.findOne({
            $or: [{ username }]
        });

        if (isUserAlreadyExist) {
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        const user = await userModel.create({
            username,
            email,
            password
        });

        const token = jwt.sign(
            {
                id: user._id,
                username: user.username
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.cookie('token', token);

        // Send registration email
        try {
            await sendRegistrationEmail(user.email, user.username);
            console.log('Registration email sent successfully');
        } catch (emailError) {
            console.error('Email sending failed:', emailError.message);
        }

        return res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            },
            token: token
        });

    } catch (error) {
        console.log('Registration Error:', error);

        return res.status(500).json({
            message: 'Internal Server Error',
            error: error.message
        });
    }
}


/**
 * @name loginUserController
 * @desc Login a user requires email and password
 * @route POST /api/auth/login
 * @access Public
 */
async function loginUserController(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: 'Please provide email and password'
        });
    }

    const user = await userModel.findOne({ email });

    if (!user) {
        return res.status(400).json({
            message: 'User does not exist'
        });
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        return res.status(400).json({
            message: 'Invalid password'
        });
    }

    const token = jwt.sign(
        {
            id: user._id,
            username: user.username
        },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );

    res.cookie('token', token);

    return res.status(200).json({
        message: 'User logged in successfully',
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        },
        token: token
    });
}

async function logoutUserController(req, res) {
    // Add token to blacklisted tokens
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];
    if (!token) {
        return res.status(400).json({
            message: 'No token provided'
        });
    }
    
    res.clearCookie('token');
    await tokenBlackListModel.create({token: token});

    return res.status(200).json({
        message: 'User logged out successfully'
    });
}


module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController
};

