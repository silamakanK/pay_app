const { sequelize, models } = require('../config/sequelize');
const { generateClientCredentials, hashSecret } = require('../utils/crypto');

const rotateCredentials = async (merchantId) => {
  const { clientToken, clientSecret } = generateClientCredentials();
  const clientSecretHash = await hashSecret(clientSecret);
  const now = new Date();

  const credential = await sequelize.transaction(async (trx) => {
    await models.MerchantCredential.update(
      { isActive: false },
      { where: { merchantId }, transaction: trx }
    );

    return models.MerchantCredential.create(
      {
        merchantId,
        clientToken,
        clientSecretHash,
        isActive: true,
        lastRotatedAt: now,
      },
      { transaction: trx }
    );
  });

  return {
    clientToken,
    clientSecret,
    credential,
  };
};

const listCredentials = async (merchantId) => {
  return models.MerchantCredential.findAll({
    where: { merchantId },
    order: [['createdAt', 'DESC']],
  });
};

module.exports = {
  rotateCredentials,
  listCredentials,
};
