// routes/overstayRoutes.js
const express = require('express');
const router = express.Router();
const overstayController = require('../controllers/overstayController');

router.get('/bookings/:id/overstay-charge', overstayController.calculateOverstayCharge);
router.post('/bookings/confirm-exit', overstayController.insertExitCharge);

module.exports = router;