const db = require('../config/db');

// Book a parking slot
exports.bookSlot = (req, res) => {
  const {
    user_id,
    parking_slot_id,
    start_time,
    end_time,
    vehicle_type,
    duration,
    total_amount,
    slot_number,
    lot
  } = req.body;

  if (!user_id || !parking_slot_id || !start_time || !end_time || !vehicle_type || !duration || !total_amount) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const sql = `
    INSERT INTO bookings 
    (user_id, space_id, start_time, end_time, vehicle_type, duration, total_amount, slot_number, lot, payment_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
  `;

  db.query(sql, [
    user_id,
    parking_slot_id,
    start_time,
    end_time,
    vehicle_type,
    duration,
    total_amount,
    slot_number,
    lot
  ], (err, result) => {
    if (err) {
      console.error("Error booking slot:", err);
      return res.status(500).json({ message: "Failed to book slot" });
    }

    updateSlotAvailability(parking_slot_id, false);

    res.status(201).json({ 
      message: "Booking successful", 
      booking_id: result.insertId 
    });
  });
};

// Helper to mark slot as unavailable
function updateSlotAvailability(slotId, isAvailable) {
  const sql = "UPDATE parking_spaces SET is_available = ? WHERE space_id = ?";
  db.query(sql, [isAvailable ? 1 : 0, slotId], (err) => {
    if (err) {
      console.error("Error updating slot availability:", err);
    }
  });
}

// Get all bookings for a user
exports.getUserBookings = (req, res) => {
  const userId = req.params.userId;

  const sql = `
    SELECT b.*, u.first_name as user_name
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    WHERE b.user_id = ?
    ORDER BY b.booking_date DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Error fetching bookings:", err);
      return res.status(500).json({ message: "Failed to fetch bookings" });
    }

    res.status(200).json(results);
  });
};

// Update payment status
exports.updatePaymentStatus = (req, res) => {
  const { bookingId, status } = req.body;

  const sql = "UPDATE bookings SET payment_status = ? WHERE booking_id = ?";

  db.query(sql, [status, bookingId], (err, result) => {
    if (err) {
      console.error("Error updating payment status:", err);
      return res.status(500).json({ message: "Failed to update payment status" });
    }

    res.status(200).json({ message: "Payment status updated successfully" });
  });
};

// Get booking details for bill
exports.getBookingDetails = (req, res) => {
  const bookingId = req.params.bookingId;

  const sql = `
    SELECT 
      b.*, 
      u.first_name AS user_name, 
      u.phone,
      l.name AS lot_name,
      l.latitude, 
      l.longitude 
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN parking_spaces ps ON b.space_id = ps.space_id
    JOIN parking_lots l ON ps.lot_id = l.lot_id
    WHERE b.booking_id = ?
  `;

  db.query(sql, [bookingId], (err, result) => {
    if (err) return res.status(500).json({ message: "Failed to fetch booking details" });
    if (!result.length) return res.status(404).json({ message: "Booking not found" });
    res.status(200).json(result[0]);
  });
};

// ✅ Booking summary for user dashboard
exports.getBookingSummary = (req, res) => {
  const userId = req.params.userId;

  const sql = `
    SELECT 
      COUNT(*) AS total,
      SUM(CASE WHEN NOW() BETWEEN start_time AND end_time THEN 1 ELSE 0 END) AS active,
      SUM(CASE WHEN NOW() > end_time THEN 1 ELSE 0 END) AS completed
    FROM bookings
    WHERE user_id = ?
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ message: "Failed to fetch summary" });

    const summary = result[0];
    res.status(200).json({
      total: summary.total || 0,
      active: summary.active || 0,
      completed: summary.completed || 0,
      vehicles: 1 // You can replace this with real logic
    });
  });
};

// ✅ Active vs Completed using QR scan status
exports.getSeparatedBookings = (req, res) => {
  const userId = req.params.userId;

  const sql = `
    SELECT 
      b.*, 
      CASE 
        WHEN ec.id IS NOT NULL THEN 'completed'
        ELSE 'active'
      END AS status
    FROM bookings b
    LEFT JOIN exit_charges ec ON b.booking_id = ec.booking_id
    WHERE b.user_id = ?
    ORDER BY b.booking_date DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Error fetching separated bookings:", err);
      return res.status(500).json({ message: "Failed to fetch bookings" });
    }

    const active = results.filter(b => b.status === 'active');
    const completed = results.filter(b => b.status === 'completed');

    res.status(200).json({
      activeBookings: active,
      completedBookings: completed
    });
  });
};

// Recent bookings for owner
exports.getRecentBookingsForAdmin = (req, res) => {
  const ownerId = req.body.owner_id;

  const sql = `
    SELECT 
      u.first_name AS user,
      b.slot_number AS space,
      b.vehicle_type AS vehicleType,
      b.start_time AS time,
      b.end_time AS end_time,
      b.payment_status AS status
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN parking_spaces ps ON b.space_id = ps.space_id
    JOIN parking_lots l ON ps.lot_id = l.lot_id
    WHERE l.owner_id = ?
    ORDER BY b.booking_date DESC
    LIMIT 5
  `;

  db.query(sql, [ownerId], (err, result) => {
    if (err) {
      console.error("Error fetching recent bookings:", err);
      return res.status(500).json({ message: "Failed to load recent bookings" });
    }

    res.status(200).json({ loanReq: result });
  });
};

// QR scanner booking verification
exports.verifyBooking = (req, res) => {
  const bookingId = req.params.bookingId;

  const sql = `
    SELECT 
      b.booking_id,
      b.payment_status,
      b.start_time,
      b.end_time,
      b.slot_number,
      b.vehicle_type,
      b.lot
    FROM bookings b
    WHERE b.booking_id = ?
  `;

  db.query(sql, [bookingId], (err, result) => {
    if (err) {
      console.error("Error verifying booking:", err);
      return res.status(500).json({ message: "Failed to verify booking" });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const booking = result[0];

    if (booking.payment_status !== 'Paid') {
      return res.status(403).json({ message: "Payment not completed" });
    }

    const now = new Date();
    const startTime = new Date(booking.start_time);
    const endTime = new Date(booking.end_time);

    if (now < startTime || now > endTime) {
      return res.status(403).json({ message: "Booking is not currently active" });
    }

    res.status(200).json({
      success: true,
      message: "Booking verified",
      assigned_slot: booking.slot_number,
      booking: {
        booking_id: booking.booking_id,
        slot_number: booking.slot_number,
        vehicle_type: booking.vehicle_type,
        lot: booking.lot
      }
    });
  });
};
