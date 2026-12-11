const {Router} = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const transactionController = require('../controllers/transaction.controller');

const transactionRoutes = Router();

transactionRoutes.post('/', authMiddleware.authMiddleware, transactionController.createTransactionController);

transactionRoutes.post('/system/initial-funds',authMiddleware.authSystemMiddleware,transactionController.createInitialFundsController);

module.exports = transactionRoutes;