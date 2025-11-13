const express = require('express');
const merchantController = require('../controllers/merchant.controller');
const transactionController = require('../controllers/transaction.controller');
const { authenticate, requireMerchant } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticate, requireMerchant);

router.get('/me', merchantController.getCurrentMerchant);
router.post('/credentials/rotate', merchantController.rotateCredentials);
router.get('/transactions', merchantController.listOwnTransactions);
router.post('/transactions/:id/refunds', transactionController.createRefund);

module.exports = router;
