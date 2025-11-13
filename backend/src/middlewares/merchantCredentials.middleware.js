const bcrypt = require('bcryptjs');
const asyncHandler = require('./asyncHandler');
const { badRequest, unauthorized, forbidden } = require('../utils/errors');
const { models } = require('../config/sequelize');

const authenticateMerchantClient = asyncHandler(async (req, res, next) => {
  const clientToken = req.header('x-client-token');
  const clientSecret = req.header('x-client-secret');

  if (!clientToken || !clientSecret) {
    throw badRequest('Missing merchant API credentials');
  }

  const credential = await models.MerchantCredential.findOne({
    where: { clientToken, isActive: true },
    include: [{ model: models.Merchant, as: 'merchant' }],
  });

  if (!credential) {
    throw unauthorized('Invalid merchant credentials');
  }

  const isValid = await bcrypt.compare(clientSecret, credential.clientSecretHash);
  if (!isValid) {
    throw unauthorized('Invalid merchant credentials');
  }

  if (credential.expiresAt && credential.expiresAt < new Date()) {
    throw forbidden('Merchant credentials expired');
  }

  if (!credential.merchant || credential.merchant.status !== 'approved') {
    throw forbidden('Merchant account not approved');
  }

  req.merchant = credential.merchant;
  req.merchantCredential = credential;

  next();
});

module.exports = {
  authenticateMerchantClient,
};
