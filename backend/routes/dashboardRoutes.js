const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.post('/admin', dashboardController.getAdminDashboard);

router.post('/recent-bookings', dashboardController.getRecentBookings);


module.exports = router;
