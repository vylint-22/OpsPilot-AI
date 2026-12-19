
const express = require('express');
const router = express.Router();

const { getDailySummary } = require('../controllers/report.controller');
const verifyN8nSecret = require('../middleware/verifyN8nSecret');

router.get('/daily-summary', verifyN8nSecret, getDailySummary);

module.exports = router;
