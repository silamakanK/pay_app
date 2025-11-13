'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class MerchantCredential extends Model {
    static associate(models) {
      this.belongsTo(models.Merchant, {
        foreignKey: 'merchantId',
        as: 'merchant',
      });
    }
  }

  MerchantCredential.init(
    {
      clientToken: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      clientSecretHash: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      lastRotatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      merchantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'MerchantCredential',
      tableName: 'merchant_credentials',
    }
  );

  return MerchantCredential;
};
