const db = require('../config/db');

// Create a new booking
exports.createBooking = (bookingData, callback) => {
  const sql = `
    INSERT INTO bookings (
      user_id, space_id, booking_date, start_time, end_time,
      total_amount, payment_status, vehicle_type, duration, slot_number, lot
    )
    VALUES (?, ?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, bookingData, callback);
};

// Update slot availability in parking_spaces
exports.updateSlotAvailability = (spaceId, isAvailable, callback) => {
  const sql = `UPDATE parking_spaces SET is_available = ? WHERE space_id = ?`;
  db.query(sql, [isAvailable, spaceId], callback);
};

// Get all bookings for a specific user
exports.getBookingsByUser = (userId, callback) => {
  const sql = `SELECT * FROM bookings WHERE user_id = ? ORDER BY booking_date DESC`;
  db.query(sql, [userId], callback);
};
