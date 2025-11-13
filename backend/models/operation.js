'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class Operation extends Model {
    static associate(models) {
      this.belongsTo(models.Transaction, {
        foreignKey: 'transactionId',
        as: 'transaction',
      });

      this.hasMany(models.WebhookNotification, {
        foreignKey: 'operationId',
        as: 'webhookNotifications',
      });
    }
  }

  Operation.init(
    {
      type: {
        type: DataTypes.ENUM('capture', 'refund'),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('pending', 'processing', 'succeeded', 'failed'),
        allowNull: false,
        defaultValue: 'pending',
      },
      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
      },
      pspOperationId: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      failureReason: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      transactionId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'Operation',
      tableName: 'operations',
    }
  );

  return Operation;
};
