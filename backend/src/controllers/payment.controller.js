const asyncHandler = require('../middlewares/asyncHandler');
const transactionService = require('../services/transaction.service');
const pspClient = require('../integrations/pspClient');
const { badRequest, forbidden } = require('../utils/errors');

const sanitizeTransaction = (transaction) => ({
  publicId: transaction.publicId,
  amount: transaction.amount,
  currency: transaction.currency,
  status: transaction.status,
  reference: transaction.reference,
  paymentSlug: transaction.paymentSlug,
  merchant: {
    id: transaction.merchant.id,
    companyName: transaction.merchant.companyName,
    redirectUrlSuccess: transaction.merchant.redirectUrlSuccess,
    redirectUrlCancel: transaction.merchant.redirectUrlCancel,
  },
});

const getPaymentSession = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const transaction = await transactionService.getTransactionBySlug(slug);

  if (transaction.status === 'cancelled' || transaction.status === 'failed') {
    throw forbidden('Transaction no longer available');
  }

  res.json({
    success: true,
    data: sanitizeTransaction(transaction),
  });
});

const submitPayment = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { card } = req.body;

  if (!card || !card.number || !card.expMonth || !card.expYear || !card.cvc) {
    throw badRequest('Card information is incomplete');
  }

  const transaction = await transactionService.getTransactionBySlug(slug);
  const captureOperation = transaction.operations.find((op) => op.type === 'capture');

  if (!captureOperation) {
    throw badRequest('Capture operation missing');
  }

  if (transaction.status !== 'pending') {
    throw forbidden('Transaction already processed');
  }

  await transactionService.markOperationProcessing({
    transactionId: transaction.id,
    operationId: captureOperation.id,
    metadata: {
      cardLast4: card.number.slice(-4),
    },
    nextStatus: 'awaiting_psp',
  });

  await pspClient.dispatchCapture({
    transaction,
    operation: captureOperation,
    card,
  });

  res.status(202).json({
    success: true,
    message: 'Payment submitted and awaiting confirmation',
  });
});

module.exports = {
  getPaymentSession,
  submitPayment,
};
