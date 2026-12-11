const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const accountController = require('../controllers/account.controller');


/**
 *  -POST /api/accounts/ 
 *  -description: Create a new account for the authenticated user
 *  - Protection: Protected
 */
router.post('/', authMiddleware.authMiddleware, accountController.createAccountController);

/**
 * GET /api/accounts/
 * - description: Get all accounts for the authenticated user
 * - Protection: Protected
 */
router.get('/', authMiddleware.authMiddleware, accountController.getUsersAccountsController);

/**
 * GET /api/accounts/balance/:accountId
 * - description: Get the balance of the authenticated user's account
 * - Protection: Protected
 */
router.get('/balance/:accountId', authMiddleware.authMiddleware, accountController.getUserBalanceController);

module.exports = router;




