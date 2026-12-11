const accountModel = require('../models/account.model');

// Create a account using user id from the request object
async function createAccountController(req, res) {
    const user = req.user;
    const account = new accountModel({
        user: user.id,
        username: user.username,
    });
    await account.save();
    res.status(201).json({
        message: 'Account created successfully',
        account: account
    });

}

async function getUsersAccountsController(req, res) {
    const user = req.user;
    const accounts = await accountModel.find({ user: user._id });
    res.status(200).json({
        message: 'Accounts retrieved successfully',
        accounts: accounts
    });
}

async function getUserBalanceController(req, res) {
    const user = req.user;
    const { accountId } = req.params;
    const account = await accountModel.findOne({ _id: accountId, user: user._id });
    if (!account) {
        return res.status(404).json({
            message: 'Account not found'
        });
    }
    const balance = await account.getBalance();
    res.status(200).json({
        message: 'Account balance retrieved successfully',
        balance: balance
    });
}

module.exports = {
    createAccountController,
    getUsersAccountsController,
    getUserBalanceController
};
