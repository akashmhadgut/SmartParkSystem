//exitScannerController.js

const db = require('../config/db');

exports.markSlotAvailable = (req, res) => {
  const bookingId = parseInt(req.body.booking_id);
  if (!bookingId) {
    return res.status(400).json({ message: "❌ Valid Booking ID is required" });
  }

  // Step 1: Check if exit_charges already exists
  const checkExitQuery = 'SELECT id FROM exit_charges WHERE booking_id = ?';
  db.query(checkExitQuery, [bookingId], (errCheck, resultCheck) => {
    if (errCheck) {
      return res.status(500).json({ message: "❌ DB error on checking exit charge", errCheck });
    }

    if (resultCheck.length > 0) {
      // Exit already processed
      return finalizeExit(bookingId, res);
    }

    // Step 2: Get booking details
    const getBooking = `
      SELECT space_id, end_time, total_amount 
      FROM bookings 
      WHERE booking_id = ?
    `;

    db.query(getBooking, [bookingId], (err, results) => {
      if (err || results.length === 0) {
        return res.status(404).json({ message: "❌ Booking not found", err });
      }

      const { space_id, end_time, total_amount } = results[0];
      const now = new Date();
      const end = new Date(end_time);
      const extraHours = Math.max(0, Math.ceil((now - end) / (1000 * 60 * 60)));
      const extraCharge = extraHours * 20;
      const finalAmount = parseFloat(total_amount) + extraCharge;

      if (extraHours > 0) {
        // Overstay but no payment done, block exit
        return res.status(400).json({
          success: false,
          message: "🚫 Overstay detected. Please pay extra before exit."
        });
      }

      // Early leave, allow exit with 0 charge
      const insertExit = `
        INSERT INTO exit_charges (booking_id, extra_hours, extra_charge, final_amount)
        VALUES (?, 0, 0.00, ?)
      `;
      db.query(insertExit, [bookingId, total_amount], (err4) => {
        if (err4) {
          return res.status(500).json({ message: "❌ Failed to insert exit_charges", err4 });
        }

        return finalizeExit(bookingId, res);
      });
    });
  });
};

function finalizeExit(bookingId, res) {
  const getBooking = 'SELECT space_id FROM bookings WHERE booking_id = ?';
  db.query(getBooking, [bookingId], (err, results) => {
    if (err || results.length === 0) {
      return res.status(404).json({ message: "❌ Booking not found" });
    }

    const { space_id } = results[0];

    db.query('UPDATE bookings SET end_time = NOW() WHERE booking_id = ?', [bookingId]);
    db.query('UPDATE parking_spaces SET is_available = 1 WHERE space_id = ?', [space_id], (err2) => {
      if (err2) {
        return res.status(500).json({ message: "❌ Failed to update slot", err2 });
      }

      return res.status(200).json({
        success: true,
        message: "✅ Exit processed successfully. Slot is now available."
      });
    });
  });
}