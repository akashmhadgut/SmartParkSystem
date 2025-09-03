    const express = require('express');
const router = express.Router();
const exitScannerController = require('../controllers/exitScannerController');

// Route to handle exit QR scan and slot release
router.post('/exit-scan', exitScannerController.markSlotAvailable);

module.exports = router;