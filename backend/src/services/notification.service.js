const crypto = require('crypto');
const { models } = require('../config/sequelize');

const sendWebhook = async (url, payload, secret) => {
  if (!url) {
    return null;
  }

  const body = JSON.stringify(payload);
  const signature = crypto.createHmac('sha256', secret || '').update(body).digest('hex');

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Signature': signature,
    },
    body,
  });

  if (!response.ok) {
    throw new Error(`Webhook responded with status ${response.status}`);
  }

  return true;
};

const queueMerchantNotification = async ({ merchant, transaction, operation, eventType }) => {
  if (!merchant.webhookUrl) {
    return null;
  }

  const payload = {
    eventType,
    transactionId: transaction.publicId,
    operationId: operation.id,
    status: operation.status,
    amount: operation.amount,
    currency: operation.currency,
    failureReason: operation.failureReason,
    timestamp: new Date().toISOString(),
  };

  const record = await models.WebhookNotification.create({
    merchantId: merchant.id,
    transactionId: transaction.id,
    operationId: operation.id,
    payload,
    status: 'pending',
  });

  try {
    await sendWebhook(merchant.webhookUrl, payload, merchant.webhookSecret);
    await record.update({ status: 'delivered', lastError: null });
  } catch (error) {
    await record.update({
      status: 'failed',
      retryCount: record.retryCount + 1,
      lastError: error.message,
    });
  }

  return record;
};

module.exports = {
  queueMerchantNotification,
};
