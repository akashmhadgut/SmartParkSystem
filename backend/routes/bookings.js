const express = require('express');
const router = express.Router();
const db = require('../config/dbPromise');

// ✅ GET bookings for a specific owner (admin)
router.get('/owner/:ownerId', async (req, res) => {
  const { ownerId } = req.params;

  try {
    const [results] = await db.query(`
      SELECT 
        b.booking_id,
        CONCAT(u.first_name, ' ', u.last_name) AS user_name,
        b.slot_number,
        b.vehicle_type,
        b.start_time,
        b.end_time,
        b.total_amount,
        b.payment_status
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN parking_spaces ps ON b.space_id = ps.space_id
      JOIN parking_lots pl ON ps.lot_id = pl.lot_id
      WHERE pl.owner_id = ?
      ORDER BY b.booking_id DESC
    `, [ownerId]);

    res.json(results);
  } catch (err) {
    console.error("❌ Error fetching bookings for owner:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
