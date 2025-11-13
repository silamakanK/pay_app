const express = require('express');
const crypto = require('crypto');

const app = express();
app.use(express.json());

const PORT = Number(process.env.PSP_PORT || 4001);
const DEFAULT_DELAY_MS = Number(process.env.PSP_DELAY_MS || 8000);
const SUCCESS_RATE = Number(process.env.PSP_SUCCESS_RATE || 0.85);

const sendCallback = async (callbackUrl, callbackSecret, body) => {
  try {
    const payload = JSON.stringify(body);
    const signature = crypto.createHmac('sha256', callbackSecret).update(payload).digest('hex');

    const response = await fetch(callbackUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-PSP-Signature': signature,
      },
      body: payload,
    });

    if (!response.ok) {
      console.warn('[psp-emulator] Callback failed', response.status);
    }
  } catch (error) {
    console.error('[psp-emulator] Callback error', error.message);
  }
};

const scheduleOperation = (operation, delayMs) => {
  setTimeout(() => {
    const isSuccess = Math.random() < SUCCESS_RATE;
    const status = isSuccess ? 'succeeded' : 'failed';

    const body = {
      event: 'operation.result',
      operationId: operation.operationId,
      transactionPublicId: operation.transactionPublicId,
      operationType: operation.operationType,
      amount: operation.amount,
      currency: operation.currency,
      status,
      failureReason: isSuccess ? null : 'card_declined',
      pspOperationId: `psp_${Date.now()}`,
      metadata: operation.metadata || {},
    };

    sendCallback(operation.callbackUrl, operation.callbackSecret, body);
  }, delayMs);
};

const validatePayload = (body) => {
  const required = ['operationId', 'transactionPublicId', 'operationType', 'amount', 'currency', 'callbackUrl', 'callbackSecret'];
  for (const field of required) {
    if (!body[field]) {
      return `Missing field ${field}`;
    }
  }
  return null;
};

app.get('/health', (req, res) => {
  res.json({ status: 'ok', delayMs: DEFAULT_DELAY_MS, successRate: SUCCESS_RATE });
});

app.post('/psp/payments', (req, res) => {
  const validationError = validatePayload(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  scheduleOperation(req.body, Number(req.body.delayMs || DEFAULT_DELAY_MS));
  return res.status(202).json({ status: 'accepted', operationId: req.body.operationId });
});

app.post('/psp/refunds', (req, res) => {
  const validationError = validatePayload(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  scheduleOperation(req.body, Number(req.body.delayMs || DEFAULT_DELAY_MS));
  return res.status(202).json({ status: 'accepted', operationId: req.body.operationId });
});

app.listen(PORT, () => {
  console.log(`[psp-emulator] listening on ${PORT}`);
});
