const crypto = require('crypto');
const { sequelize, models } = require('../config/sequelize');
const config = require('../config/env');
const { badRequest, notFound, forbidden } = require('../utils/errors');
const pspClient = require('../integrations/pspClient');

const buildPaymentUrl = (paymentSlug) =>
  `${config.clientUrl.replace(/\/$/, '')}/checkout/${paymentSlug}`;

const createTransaction = async (merchant, payload) => {
  const { amount, currency, reference, customer = null, billing = null, metadata = null } = payload;

  if (!amount || Number(amount) <= 0) {
    throw badRequest('Amount must be greater than zero');
  }

  const paymentSlug = crypto.randomBytes(12).toString('hex');
  const finalCurrency = (currency || merchant.defaultCurrency || 'EUR').toUpperCase();

  const result = await sequelize.transaction(async (trx) => {
    const transaction = await models.Transaction.create(
      {
        merchantId: merchant.id,
        reference,
        amount,
        currency: finalCurrency,
        status: 'pending',
        customerInfo: customer,
        billingInfo: billing,
        metadata,
        paymentSlug,
      },
      { transaction: trx }
    );

    const operation = await models.Operation.create(
      {
        transactionId: transaction.id,
        type: 'capture',
        status: 'pending',
        amount,
        currency: finalCurrency,
      },
      { transaction: trx }
    );

    return { transaction, operation };
  });

  return {
    transaction: result.transaction,
    operation: result.operation,
    paymentUrl: buildPaymentUrl(paymentSlug),
  };
};

const listMerchantTransactions = async (merchantId, { limit = 20, offset = 0 } = {}) => {
  const { rows, count } = await models.Transaction.findAndCountAll({
    where: { merchantId },
    order: [['createdAt', 'DESC']],
    offset,
    limit,
    include: [{ model: models.Operation, as: 'operations' }],
  });

  return {
    transactions: rows,
    pagination: {
      total: count,
      limit,
      offset,
    },
  };
};

const getTransactionBySlug = async (paymentSlug) => {
  const transaction = await models.Transaction.findOne({
    where: { paymentSlug },
    include: [
      { model: models.Merchant, as: 'merchant' },
      { model: models.Operation, as: 'operations' },
    ],
  });

  if (!transaction) {
    throw notFound('Transaction not found');
  }

  return transaction;
};

const getMerchantTransaction = async (merchantId, identifier) => {
  const where = { merchantId };

  if (Number.isFinite(Number(identifier))) {
    where.id = Number(identifier);
  } else {
    where.publicId = identifier;
  }

  const transaction = await models.Transaction.findOne({
    where,
    include: [{ model: models.Operation, as: 'operations' }],
  });

  if (!transaction) {
    throw notFound('Transaction not found');
  }

  return transaction;
};

const markOperationProcessing = async ({
  transactionId,
  operationId,
  metadata = null,
  nextStatus = null,
}) => {
  const [transaction, operation] = await Promise.all([
    models.Transaction.findByPk(transactionId),
    models.Operation.findByPk(operationId),
  ]);

  if (!transaction) {
    throw notFound('Transaction not found');
  }

  if (nextStatus) {
    transaction.status = nextStatus;
  } else if (transaction.status === 'pending') {
    transaction.status = 'awaiting_psp';
  }
  await transaction.save();

  if (operation) {
    operation.status = 'processing';
    operation.metadata = metadata;
    await operation.save();
  }

  return { transaction, operation };
};

const createRefundOperation = async ({ merchantId, transactionIdentifier, amount }) => {
  const transaction = await getMerchantTransaction(merchantId, transactionIdentifier);

  if (!['succeeded', 'refunded'].includes(transaction.status)) {
    throw forbidden('Transaction not eligible for refund');
  }

  const captureOperation = transaction.operations.find(
    (op) => op.type === 'capture' && op.status === 'succeeded'
  );

  if (!captureOperation) {
    throw badRequest('Capture operation not completed');
  }

  const refundedSoFar = transaction.operations
    .filter((op) => op.type === 'refund' && ['succeeded', 'processing', 'pending'].includes(op.status))
    .reduce((sum, op) => sum + Number(op.amount), 0);

  const maxRefundable = Number(captureOperation.amount) - refundedSoFar;

  const refundAmount = amount ? Number(amount) : maxRefundable;

  if (refundAmount <= 0 || refundAmount > maxRefundable) {
    throw badRequest('Invalid refund amount');
  }

  const refundOperation = await models.Operation.create({
    transactionId: transaction.id,
    type: 'refund',
    status: 'pending',
    amount: refundAmount,
    currency: transaction.currency,
  });

  await markOperationProcessing({
    transactionId: transaction.id,
    operationId: refundOperation.id,
    metadata: { requestedBy: merchantId },
    nextStatus: 'awaiting_psp',
  });

  await pspClient.dispatchRefund({
    transaction,
    operation: { ...refundOperation.get(), id: refundOperation.id, type: 'refund' },
  });

  return { transaction, operation: refundOperation };
};

module.exports = {
  createTransaction,
  listMerchantTransactions,
  getTransactionBySlug,
  getMerchantTransaction,
  markOperationProcessing,
  createRefundOperation,
  buildPaymentUrl,
};
