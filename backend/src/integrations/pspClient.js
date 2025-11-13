const config = require('../config/env');

const postToPsp = async (path, body) => {
  const url = `${config.psp.baseUrl}${path}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`PSP request failed (${response.status}): ${text}`);
  }

  return response.json();
};

const buildBasePayload = ({ transaction, operation, delayMs, metadata }) => ({
  operationId: operation.id,
  transactionPublicId: transaction.publicId,
  operationType: operation.type,
  amount: operation.amount,
  currency: operation.currency,
  callbackUrl: `${config.platformUrl.replace(/\/$/, '')}/api/v1/webhooks/psp`,
  callbackSecret: config.psp.callbackSecret,
  metadata: metadata || {},
  delayMs,
});

const dispatchCapture = async ({ transaction, operation, card, delayMs }) => {
  const payload = {
    ...buildBasePayload({ transaction, operation, delayMs }),
    card,
  };

  return postToPsp('/psp/payments', payload);
};

const dispatchRefund = async ({ transaction, operation, delayMs }) => {
  const payload = buildBasePayload({ transaction, operation, delayMs });
  return postToPsp('/psp/refunds', payload);
};

module.exports = {
  dispatchCapture,
  dispatchRefund,
};
