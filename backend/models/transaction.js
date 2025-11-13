'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class Transaction extends Model {
    static associate(models) {
      this.belongsTo(models.Merchant, {
        foreignKey: 'merchantId',
        as: 'merchant',
      });

      this.hasMany(models.Operation, {
        foreignKey: 'transactionId',
        as: 'operations',
      });

      this.hasMany(models.WebhookNotification, {
        foreignKey: 'transactionId',
        as: 'webhookNotifications',
      });
    }
  }

  Transaction.init(
    {
      publicId: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
        unique: true,
      },
      reference: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM(
          'pending',
          'awaiting_psp',
          'succeeded',
          'failed',
          'cancelled',
          'refunded'
        ),
        allowNull: false,
        defaultValue: 'pending',
      },
      customerInfo: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      billingInfo: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      paymentSlug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      merchantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'Transaction',
      tableName: 'transactions',
    }
  );

  return Transaction;
};
