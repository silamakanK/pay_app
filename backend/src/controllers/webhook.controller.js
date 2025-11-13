const crypto = require('crypto');
const asyncHandler = require('../middlewares/asyncHandler');
const webhookService = require('../services/webhook.service');
const config = require('../config/env');
const { unauthorized, badRequest } = require('../utils/errors');

const verifySignature = (body, signature) => {
  const payload = JSON.stringify(body);
  const expected = crypto
    .createHmac('sha256', config.psp.callbackSecret)
    .update(payload)
    .digest('hex');

  return expected === signature;
};

const handlePspWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-psp-signature'];
  if (!signature) {
    throw unauthorized('Missing signature');
  }

  if (!verifySignature(req.body, signature)) {
    throw unauthorized('Invalid signature');
  }

  const { event } = req.body;

  if (!event) {
    throw badRequest('Missing event field');
  }

  switch (event) {
    case 'operation.result':
      await webhookService.processOperationResult(req.body);
      break;
    default:
      console.log('[webhook] Unhandled event', event);
  }

  res.json({ success: true });
});

module.exports = {
  handlePspWebhook,
};
