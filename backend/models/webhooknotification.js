'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class WebhookNotification extends Model {
    static associate(models) {
      this.belongsTo(models.Merchant, {
        foreignKey: 'merchantId',
        as: 'merchant',
      });

      this.belongsTo(models.Transaction, {
        foreignKey: 'transactionId',
        as: 'transaction',
      });

      this.belongsTo(models.Operation, {
        foreignKey: 'operationId',
        as: 'operation',
      });
    }
  }

  WebhookNotification.init(
    {
      merchantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      transactionId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      operationId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      payload: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('pending', 'delivered', 'failed'),
        allowNull: false,
        defaultValue: 'pending',
      },
      retryCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      lastError: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'WebhookNotification',
      tableName: 'webhook_notifications',
    }
  );

  return WebhookNotification;
};
