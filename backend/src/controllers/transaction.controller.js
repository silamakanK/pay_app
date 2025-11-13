const asyncHandler = require('../middlewares/asyncHandler');
const { badRequest } = require('../utils/errors');
const transactionService = require('../services/transaction.service');

const createMerchantApiTransaction = asyncHandler(async (req, res) => {
  const { amount, currency, reference, customer, billing, metadata } = req.body;

  if (!amount) {
    throw badRequest('amount is required');
  }

  const result = await transactionService.createTransaction(req.merchant, {
    amount,
    currency,
    reference,
    customer,
    billing,
    metadata,
  });

  res.status(201).json({
    success: true,
    data: {
      transactionId: result.transaction.publicId,
      paymentUrl: result.paymentUrl,
      paymentSlug: result.transaction.paymentSlug,
      status: result.transaction.status,
    },
  });
});

const getMerchantApiTransaction = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const transaction = await transactionService.getMerchantTransaction(req.merchant.id, id);

  res.json({
    success: true,
    data: transaction,
  });
});

const createRefund = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { amount } = req.body;

  const result = await transactionService.createRefundOperation({
    merchantId: req.merchant.id,
    transactionIdentifier: id,
    amount,
  });

  res.status(202).json({
    success: true,
    data: {
      operationId: result.operation.id,
      status: result.operation.status,
    },
  });
});

module.exports = {
  createMerchantApiTransaction,
  getMerchantApiTransaction,
  createRefund,
};
