const express = require('express');
const merchantController = require('../controllers/merchant.controller');

const router = express.Router();

router.post('/merchants', merchantController.publicRegistration);

module.exports = router;
