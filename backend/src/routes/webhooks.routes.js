const express = require('express');
const webhookController = require('../controllers/webhook.controller');

const router = express.Router();

router.post('/psp', webhookController.handlePspWebhook);

module.exports = router;
