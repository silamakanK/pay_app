const express = require('express');
const paymentController = require('../controllers/payment.controller');

const router = express.Router();

router.get('/:slug', paymentController.getPaymentSession);
router.post('/:slug/submit', paymentController.submitPayment);

module.exports = router;
