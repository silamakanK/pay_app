'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class Merchant extends Model {
    static associate(models) {
      this.belongsTo(models.User, {
        foreignKey: 'ownerUserId',
        as: 'owner',
      });

      this.hasMany(models.MerchantCredential, {
        foreignKey: 'merchantId',
        as: 'credentials',
      });

      this.hasMany(models.Transaction, {
        foreignKey: 'merchantId',
        as: 'transactions',
      });

      this.hasMany(models.WebhookNotification, {
        foreignKey: 'merchantId',
        as: 'webhookNotifications',
      });
    }
  }

  Merchant.init(
    {
      companyName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      kbis: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      contactEmail: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { isEmail: true },
      },
      contactPhone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      defaultCurrency: {
        type: DataTypes.STRING(3),
        allowNull: false,
        defaultValue: 'EUR',
      },
      redirectUrlSuccess: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      redirectUrlCancel: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      webhookUrl: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      webhookSecret: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        allowNull: false,
        defaultValue: 'pending',
      },
      ownerUserId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Merchant',
      tableName: 'merchants',
    }
  );

  return Merchant;
};
