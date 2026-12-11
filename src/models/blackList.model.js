const mongoose = require('mongoose');

const tokenBlackListSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: [true, 'Token is required'],
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

// Token will be removed from the blacklist after 3 days
tokenBlackListSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 3 });

const tokenBlackListModel = mongoose.model('TokenBlackList', tokenBlackListSchema);

module.exports = tokenBlackListModel;