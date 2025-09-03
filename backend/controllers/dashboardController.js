const db = require('../config/db');

// ✅ Admin Dashboard Summary
exports.getAdminDashboard = async (req, res) => {
  const ownerId = req.body.owner_id;

  try {
    // Total spaces
    const [totalSpaces] = await db.promise().query(`
      SELECT COUNT(*) AS totalSpaces 
      FROM parking_spaces 
      WHERE lot_id IN (
        SELECT lot_id FROM parking_lots WHERE owner_id = ?
      )
    `, [ownerId]);

    // ✅ Active bookings: Only if booking is ongoing (between start and end time)
    const [activeBookings] = await db.promise().query(`
      SELECT COUNT(*) AS activeBookings 
      FROM bookings 
      WHERE payment_status = 'Paid' 
      AND NOW() BETWEEN start_time AND end_time
      AND space_id IN (
        SELECT space_id FROM parking_spaces 
        WHERE lot_id IN (
          SELECT lot_id FROM parking_lots WHERE owner_id = ?
        )
      )
    `, [ownerId]);

    // Available spaces
    const [availableSpaces] = await db.promise().query(`
      SELECT COUNT(*) AS available 
      FROM parking_spaces 
      WHERE is_available = 1 
      AND lot_id IN (
        SELECT lot_id FROM parking_lots WHERE owner_id = ?
      )
    `, [ownerId]);

    // Revenue today
    const [todayRevenue] = await db.promise().query(`
      SELECT SUM(total_amount) AS revenue 
      FROM bookings 
      WHERE DATE(booking_date) = CURDATE() 
      AND space_id IN (
        SELECT space_id FROM parking_spaces 
        WHERE lot_id IN (
          SELECT lot_id FROM parking_lots WHERE owner_id = ?
        )
      )
    `, [ownerId]);

    res.json({
      totalSpaces: totalSpaces[0].totalSpaces || 0,
      activeBookings: activeBookings[0].activeBookings || 0,
      availableSpaces: availableSpaces[0].available || 0,
      revenue: todayRevenue[0].revenue || 0
    });

  } catch (err) {
    console.error("Dashboard Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// ✅ Recent Bookings for Admin (New)
exports.getRecentBookings = (req, res) => {
  const { owner_id } = req.body;

  const sql = `
    SELECT 
      b.booking_id,
      u.first_name AS user_name,
      b.slot_number,
      b.vehicle_type,
      b.start_time,
      b.end_time,
      b.payment_status
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN parking_spaces ps ON b.space_id = ps.space_id
    JOIN parking_lots pl ON ps.lot_id = pl.lot_id
    WHERE pl.owner_id = ?
    ORDER BY b.booking_date DESC
    LIMIT 5
  `;

  db.query(sql, [owner_id], (err, results) => {
    if (err) {
      console.error("Error fetching recent bookings:", err);
      return res.status(500).json({ message: "Failed to fetch recent bookings" });
    }

    res.status(200).json({ recentBookings: results });
  });
};
