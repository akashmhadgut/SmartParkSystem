const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

// Enable CORS for the booking routes
router.use(require('cors')());

// Book a slot
router.post('/book-slot', bookingController.bookSlot);

// Update payment status (Pending → Paid)
router.post('/update-payment-status', bookingController.updatePaymentStatus);

// Get all bookings by a specific user
router.get('/user/:userId', bookingController.getUserBookings);

// Get full details of a booking (for bill generation)
router.get('/details/:bookingId', bookingController.getBookingDetails);

router.get('/summary/:userId', bookingController.getBookingSummary);

router.get('/user/:userId/separated', bookingController.getSeparatedBookings);

router.post('/adminList', bookingController.getRecentBookingsForAdmin);

// ✅ NEW: Verify booking by ID (for QR scanner)
router.get('/verify/:bookingId', bookingController.verifyBooking);



module.exports = router;