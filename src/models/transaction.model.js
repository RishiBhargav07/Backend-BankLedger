const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, 'From account is required'],
        index: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, 'To account is required'],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ['pending', 'completed', 'failed','reversed'],
            message: 'Status must be either pending, completed, failed or reversed'
        },
        default: 'pending'
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
    },
    indempotencyKey: {
        type: String,
        required: [true, 'Indempotency key is required'],
        index: true,
        unique: true
    }
}, {
    timestamps: true
});

const transactionModel = mongoose.model('Transaction', transactionSchema);

module.exports = transactionModel;