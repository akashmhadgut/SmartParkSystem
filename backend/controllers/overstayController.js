    // controllers/overstayController.js
const db = require('../config/db');

exports.calculateOverstayCharge = (req, res) => {
  const bookingId = parseInt(req.params.id);

  const getBooking = `
    SELECT end_time, total_amount 
    FROM bookings 
    WHERE booking_id = ?
  `;

  db.query(getBooking, [bookingId], (err, results) => {
    if (err || results.length === 0) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const endTime = new Date(results[0].end_time);
    const now = new Date();
    const totalAmount = parseFloat(results[0].total_amount);
    const extraHours = Math.max(0, Math.ceil((now - endTime) / (1000 * 60 * 60)));
    const extraCharge = extraHours * 40; // ₹20 per hour
    const finalAmount = totalAmount + extraCharge;

    return res.json({
      success: true,
      booking_id: bookingId,
      original_end_time: endTime.toLocaleString("en-IN"),
      checked_out_at: now.toLocaleString("en-IN"),
      extra_hours: extraHours,
      extra_charge: extraCharge,
      final_amount: finalAmount
    });
  });
};

exports.insertExitCharge = (req, res) => {
  const bookingId = req.body.booking_id;

  const getBooking = `
    SELECT end_time, total_amount 
    FROM bookings 
    WHERE booking_id = ?
  `;

  db.query(getBooking, [bookingId], (err, results) => {
    if (err || results.length === 0) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const endTime = new Date(results[0].end_time);
    const now = new Date();
    const totalAmount = parseFloat(results[0].total_amount);
    const extraHours = Math.max(0, Math.ceil((now - endTime) / (1000 * 60 * 60)));
    const extraCharge = extraHours * 40;
    const finalAmount = totalAmount + extraCharge;

    const insertQuery = `
      INSERT INTO exit_charges (booking_id, extra_hours, extra_charge, final_amount)
      VALUES (?, ?, ?, ?)
    `;

    db.query(insertQuery, [bookingId, extraHours, extraCharge, finalAmount], (err2) => {
      if (err2) {
        return res.status(500).json({ success: false, message: "Insert failed", error: err2 });
      }

      // update slot as available and booking end time
      db.query('UPDATE bookings SET end_time = NOW() WHERE booking_id = ?', [bookingId]);
      db.query('UPDATE parking_spaces SET is_available = 1 WHERE space_id = (SELECT space_id FROM bookings WHERE booking_id = ?)', [bookingId]);

      return res.json({ success: true, message: "Exit charge recorded and slot released" });
    });
  });
};