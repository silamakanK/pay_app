const asyncHandler = require('../middlewares/asyncHandler');
const merchantService = require('../services/merchant.service');
const credentialService = require('../services/merchantCredential.service');
const transactionService = require('../services/transaction.service');
const { badRequest } = require('../utils/errors');

const publicRegistration = asyncHandler(async (req, res) => {
  const {
    companyName,
    contactEmail,
    password,
    contactPhone,
    defaultCurrency,
    redirectUrlSuccess,
    redirectUrlCancel,
    webhookUrl,
  } = req.body;

  if (!companyName || !contactEmail || !password) {
    throw badRequest('companyName, contactEmail and password are required');
  }

  const result = await merchantService.registerMerchant({
    companyName,
    contactEmail,
    password,
    contactPhone,
    defaultCurrency,
    redirectUrlSuccess,
    redirectUrlCancel,
    webhookUrl,
  });

  res.status(201).json({
    success: true,
    data: result,
    message: 'Registration submitted. Await admin approval.',
  });
});

const listMerchants = asyncHandler(async (req, res) => {
  const { status, limit, offset } = req.query;

  const result = await merchantService.listMerchants({
    status,
    limit: limit ? Number(limit) : undefined,
    offset: offset ? Number(offset) : undefined,
  });

  res.json({
    success: true,
    data: result,
  });
});

const updateMerchantStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    throw badRequest('status is required');
  }

  const result = await merchantService.updateMerchantStatus(id, status);

  res.json({
    success: true,
    data: {
      merchant: {
        id: result.merchant.id,
        companyName: result.merchant.companyName,
        status: result.merchant.status,
        contactEmail: result.merchant.contactEmail,
      },
      credentials: result.credentials
        ? {
            clientToken: result.credentials.clientToken,
            clientSecret: result.credentials.clientSecret,
          }
        : null,
    },
  });
});

const getCurrentMerchant = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      merchant: req.merchant,
    },
  });
});

const rotateCredentials = asyncHandler(async (req, res) => {
  const result = await credentialService.rotateCredentials(req.merchant.id);

  res.status(201).json({
    success: true,
    data: {
      clientToken: result.clientToken,
      clientSecret: result.clientSecret,
    },
  });
});

const listOwnTransactions = asyncHandler(async (req, res) => {
  const { limit, offset } = req.query;

  const data = await transactionService.listMerchantTransactions(req.merchant.id, {
    limit: limit ? Number(limit) : undefined,
    offset: offset ? Number(offset) : undefined,
  });

  res.json({
    success: true,
    data,
  });
});

const getMerchant = asyncHandler(async (req, res) => {
  const merchant = await merchantService.getMerchantById(req.params.id);

  const safeMerchant = {
    id: merchant.id,
    companyName: merchant.companyName,
    status: merchant.status,
    contactEmail: merchant.contactEmail,
    contactPhone: merchant.contactPhone,
    redirectUrlSuccess: merchant.redirectUrlSuccess,
    redirectUrlCancel: merchant.redirectUrlCancel,
    defaultCurrency: merchant.defaultCurrency,
    credentials: (merchant.credentials || []).map((cred) => ({
      id: cred.id,
      clientToken: cred.clientToken,
      isActive: cred.isActive,
      lastRotatedAt: cred.lastRotatedAt,
    })),
  };

  res.json({
    success: true,
    data: safeMerchant,
  });
});

module.exports = {
  publicRegistration,
  listMerchants,
  updateMerchantStatus,
  getCurrentMerchant,
  rotateCredentials,
  listOwnTransactions,
  getMerchant,
};
