const express = require('express');
const transactionController = require('../controllers/transaction.controller');
const { authenticateMerchantClient } = require('../middlewares/merchantCredentials.middleware');

const router = express.Router();

router.use(authenticateMerchantClient);

router.post('/transactions', transactionController.createMerchantApiTransaction);
router.get('/transactions/:id', transactionController.getMerchantApiTransaction);

module.exports = router;
