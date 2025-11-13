const express = require('express');
const merchantController = require('../controllers/merchant.controller');
const { authenticate, requireAdmin } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/merchants', merchantController.listMerchants);
router.get('/merchants/:id', merchantController.getMerchant);
router.patch('/merchants/:id/status', merchantController.updateMerchantStatus);

module.exports = router;
