const express = require('express');
const router = express.Router();
const db = require('../config/dbPromise');

// 🔁 Revenue per day for a specific owner (last 7 days)
router.get('/revenue/:ownerId', async (req, res) => {
  const { ownerId } = req.params;

  try {
const [rows] = await db.query(`
  SELECT 
    DATE(b.start_time) AS date,
    SUM(b.total_amount) AS revenue
  FROM bookings b
  JOIN parking_spaces ps ON b.space_id = ps.space_id
  JOIN parking_lots pl ON ps.lot_id = pl.lot_id
  WHERE pl.owner_id = ?
    AND b.payment_status = 'Paid'
  GROUP BY DATE(b.start_time)
  ORDER BY DATE(b.start_time)
`, [ownerId]);


    res.json(rows);
  } catch (err) {
    console.error("❌ Revenue fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// 🔁 Booking count per day for a specific owner
router.get('/bookings/:ownerId', async (req, res) => {
  const { ownerId } = req.params;

  try {
    const [rows] = await db.query(`
      SELECT 
        DATE(b.start_time) AS date,
        COUNT(*) AS count
      FROM bookings b
      JOIN parking_spaces ps ON b.space_id = ps.space_id
      JOIN parking_lots pl ON ps.lot_id = pl.lot_id
      WHERE pl.owner_id = ?
        AND DATE(b.start_time) >= CURDATE() - INTERVAL 6 DAY
      GROUP BY DATE(b.start_time)
      ORDER BY DATE(b.start_time)
    `, [ownerId]);

    res.json(rows);
  } catch (err) {
    console.error("❌ Booking count fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
