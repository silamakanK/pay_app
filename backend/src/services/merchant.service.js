const crypto = require('crypto');
const { sequelize, models } = require('../config/sequelize');
const { badRequest, notFound } = require('../utils/errors');
const { hashPassword } = require('../utils/crypto');
const credentialService = require('./merchantCredential.service');

const registerMerchant = async (payload) => {
  const {
    companyName,
    contactEmail,
    password,
    contactPhone,
    defaultCurrency,
    redirectUrlSuccess,
    redirectUrlCancel,
    webhookUrl,
  } = payload;

  const existingUser = await models.User.findOne({ where: { email: contactEmail } });
  if (existingUser) {
    throw badRequest('An account already exists with this email');
  }

  const webhookSecret = crypto.randomBytes(16).toString('hex');
  const passwordHash = await hashPassword(password);

  const result = await sequelize.transaction(async (trx) => {
    const user = await models.User.create(
      {
        email: contactEmail,
        passwordHash,
        role: 'merchant',
      },
      { transaction: trx }
    );

    const merchant = await models.Merchant.create(
      {
        companyName,
        contactEmail,
        contactPhone,
        defaultCurrency: (defaultCurrency || 'EUR').toUpperCase(),
        redirectUrlSuccess,
        redirectUrlCancel,
        webhookUrl,
        webhookSecret,
        status: 'pending',
        ownerUserId: user.id,
      },
      { transaction: trx }
    );

    return { user, merchant };
  });

  return {
    merchantId: result.merchant.id,
    status: result.merchant.status,
    webhookSecret,
  };
};

const listMerchants = async ({ status, limit = 25, offset = 0 }) => {
  const where = {};
  if (status) {
    where.status = status;
  }

  const { rows, count } = await models.Merchant.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    include: [
      {
        model: models.User,
        as: 'owner',
        attributes: ['id', 'email', 'status'],
      },
    ],
  });

  return {
    data: rows,
    pagination: {
      total: count,
      limit,
      offset,
    },
  };
};

const updateMerchantStatus = async (merchantId, status) => {
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    throw badRequest('Invalid status value');
  }

  const merchant = await models.Merchant.findByPk(merchantId, {
    include: [
      {
        model: models.MerchantCredential,
        as: 'credentials',
        where: { isActive: true },
        required: false,
      },
    ],
  });

  if (!merchant) {
    throw notFound('Merchant not found');
  }

  merchant.status = status;
  await merchant.save();

  let credentials = null;
  if (status === 'approved') {
    const hasActiveCredentials = merchant.credentials && merchant.credentials.length > 0;
    if (!hasActiveCredentials) {
      credentials = await credentialService.rotateCredentials(merchant.id);
    }
  }

  return {
    merchant,
    credentials,
  };
};

const getMerchantById = async (merchantId) => {
  const merchant = await models.Merchant.findByPk(merchantId, {
    include: [
      { model: models.MerchantCredential, as: 'credentials' },
      { model: models.Transaction, as: 'transactions' },
    ],
  });

  if (!merchant) {
    throw notFound('Merchant not found');
  }

  return merchant;
};

module.exports = {
  registerMerchant,
  listMerchants,
  updateMerchantStatus,
  getMerchantById,
};
