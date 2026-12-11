const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const tokenBlackListModel = require('../models/blackList.model');


async function authMiddleware(req, res, next) {
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    const isBlacklisted = await tokenBlackListModel.findOne({ token });
    if (isBlacklisted) {
        return res.status(401).json({ message: 'Token is blacklisted' });
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id);
        // console.log('Decoded user:', decoded.username);
        req.user = user;
        next();

    }catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
}

async function authSystemMiddleware(req, res, next) {
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    const isBlacklisted = await tokenBlackListModel.findOne({ token });
    if (isBlacklisted) {
        return res.status(401).json({ message: 'Token is blacklisted' });
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id).select("+systemUser");
        if(!user || !user.systemUser) {
            return res.status(403).json({ message: 'Access denied. Not a system user.' });
        }
        req.user = user;
        next();
    }catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
}

module.exports = { authMiddleware, authSystemMiddleware };