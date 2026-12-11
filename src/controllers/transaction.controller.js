const transactionModel = require('../models/transaction.model');
const ledgerModel = require('../models/ledger.model');
const emailService = require('../services/email.service');
const accountModel = require('../models/account.model');
const mongoose = require('mongoose');

async function createTransactionController(req, res) {
  const { fromAccount, toAccount, amount, indempotencyKey } = req.body;

  if (!fromAccount || !toAccount || amount === undefined || !indempotencyKey) {
    return res.status(400).json({
      message: 'Please provide fromAccount, toAccount, amount and indempotencyKey',
    });
  }

  if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
    return res.status(400).json({
      message: 'Amount must be a positive number',
    });
  }

  if (String(fromAccount) === String(toAccount)) {
    return res.status(400).json({
      message: 'fromAccount and toAccount must be different',
    });
  }

  const [fromUserAccount, toUserAccount] = await Promise.all([
    accountModel.findById(fromAccount),
    accountModel.findById(toAccount),
  ]);

  if (!fromUserAccount || !toUserAccount) {
    return res.status(400).json({
      message: 'Invalid fromAccount or toAccount',
    });
  }

  const existingTransaction = await transactionModel.findOne({ indempotencyKey });
  if (existingTransaction) {
    if (existingTransaction.status === 'completed' || existingTransaction.status === 'pending') {
      return res.status(200).json({
        message:
          existingTransaction.status === 'completed'
            ? 'Transaction already completed'
            : 'Transaction is still pending',
        transaction: existingTransaction,
      });
    }
    return res.status(409).json({
      message: `Transaction is ${existingTransaction.status}`,
      transaction: existingTransaction,
    });
  }

  if (fromUserAccount.status !== 'active' || toUserAccount.status !== 'active') {
    return res.status(400).json({
      message: 'Both accounts must be active to perform a transaction',
    });
  }

  const balance = await fromUserAccount.getBalance();
  if (balance < amount) {
    return res.status(400).json({
      message: `Insufficient balance in fromAccount. Current balance is ${balance} and transaction amount is ${amount}`,
    });
  }

  const session = await mongoose.startSession();
  let transaction;

  try {
    session.startTransaction();

    const created = await transactionModel.create(
      [
        {
          fromAccount,
          toAccount,
          amount,
          indempotencyKey,
          status: 'pending',
        },
      ],
      { session }
    );
    transaction = created[0];

    await ledgerModel.create(
      [
        {
          account: fromAccount,
          amount,
          transaction: transaction._id,
          type: 'debit',
        },
        {
          account: toAccount,
          amount,
          transaction: transaction._id,
          type: 'credit',
        },
      ],
      { session, ordered: true }
    );

    transaction = await transactionModel.findOneAndUpdate(
      { _id: transaction._id },
      { status: 'completed' },
      { session, new: true }
    );

    await session.commitTransaction();
    session.endSession();
  } catch (error) {
    await session.abortTransaction().catch(() => {});
    session.endSession();

    if (error.code === 11000) {
      const duplicate = await transactionModel.findOne({ indempotencyKey });
      return res.status(200).json({
        message: 'Duplicate request handled via idempotencyKey',
        transaction: duplicate,
      });
    }

    return res.status(400).json({
      message: 'Transaction failed due to an error; retry later',
      error: error.message,
    });
  }

  try {
    await emailService.sendTransactionEmail(
      req.user.email,
      req.user.username,
      amount,
      toUserAccount._id
    );
  } catch (emailErr) {
    console.error('Failed to send transaction email:', emailErr.message);
  }

  return res.status(201).json({
    message: 'Transaction completed successfully',
    transaction,
  });
}

async function createInitialFundsController(req, res) {
  const { toAccount, amount, indempotencyKey } = req.body;

  if (!toAccount || amount === undefined || !indempotencyKey) {
    return res.status(400).json({
      message: 'Please provide toAccount, amount and indempotencyKey',
    });
  }

  if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
    return res.status(400).json({
      message: 'Amount must be a positive number',
    });
  }

  const [toUserAccount, fromUserAccount] = await Promise.all([
    accountModel.findById(toAccount),
    accountModel.findOne({ user: req.user._id }),
  ]);

  if (!toUserAccount) {
    return res.status(400).json({ message: 'Invalid toAccount' });
  }

  if (!fromUserAccount) {
    return res.status(400).json({ message: 'System user account not found' });
  }

  const session = await mongoose.startSession();
  let transaction;

  try {
    session.startTransaction();

    const created = await transactionModel.create(
      [
        {
          fromAccount: fromUserAccount._id,
          toAccount,
          amount,
          indempotencyKey,
          status: 'pending',
        },
      ],
      { session }
    );
    transaction = created[0];

    await ledgerModel.create(
      [
        {
          account: fromUserAccount._id,
          amount,
          transaction: transaction._id,
          type: 'debit',
        },
        {
          account: toAccount,
          amount,
          transaction: transaction._id,
          type: 'credit',
        },
      ],
      { session, ordered: true }
    );

    transaction = await transactionModel.findOneAndUpdate(
      { _id: transaction._id },
      { status: 'completed' },
      { session, new: true }
    );

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      message: 'Initial funds added successfully',
      transaction,
    });
  } catch (error) {
    await session.abortTransaction().catch(() => {});
    session.endSession();
    return res.status(400).json({
      message: 'Failed to add initial funds',
      error: error.message,
    });
  }
}

module.exports = { createTransactionController, createInitialFundsController };