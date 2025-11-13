const express = require('express');
const realtimeController = require('../controllers/realtime.controller');

const router = express.Router();

router.get('/events', realtimeController.registerSse);

module.exports = router;
