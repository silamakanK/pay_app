const { sequelize, models } = require('../config/sequelize');
const { notFound } = require('../utils/errors');
const notificationService = require('./notification.service');
const eventBus = require('../realtime/eventBus');
const PspEvent = require('../models/mongo/pspEvent');

const processOperationResult = async (payload) => {
  const { operationId, status, failureReason, pspOperationId } = payload;

  const operation = await models.Operation.findByPk(operationId, {
    include: [
      {
        model: models.Transaction,
        as: 'transaction',
        include: [{ model: models.Merchant, as: 'merchant' }],
      },
    ],
  });

  if (!operation) {
    throw notFound('Operation not found');
  }

  const transaction = operation.transaction;
  if (!transaction) {
    throw notFound('Transaction not found for operation');
  }

  await sequelize.transaction(async (trx) => {
    operation.status = status;
    operation.failureReason = failureReason;
    operation.pspOperationId = pspOperationId;
    await operation.save({ transaction: trx });

    if (operation.type === 'capture') {
      transaction.status = status === 'succeeded' ? 'succeeded' : 'failed';
    } else if (operation.type === 'refund' && status === 'succeeded') {
      transaction.status = 'refunded';
    }

    if (status === 'failed' && operation.type === 'refund') {
      transaction.status = transaction.status === 'refunded' ? 'succeeded' : transaction.status;
    }

    await transaction.save({ transaction: trx });
  });

  eventBus.emit('transaction.updated', {
    transactionId: transaction.publicId,
    status: transaction.status,
    merchantId: transaction.merchantId,
    operation: {
      id: operation.id,
      type: operation.type,
      status: operation.status,
      failureReason: operation.failureReason,
    },
  });

  await notificationService.queueMerchantNotification({
    merchant: transaction.merchant,
    transaction,
    operation,
    eventType: `operation.${operation.type}.${operation.status}`,
  });

  if (PspEvent) {
    try {
      await PspEvent.create({
        operationId: operation.id,
        event: payload.event,
        status: operation.status,
        payload,
      });
    } catch (error) {
      console.warn('[webhook] Failed to persist PSP event', error.message);
    }
  }

  return { transaction, operation };
};

module.exports = {
  processOperationResult,
};
