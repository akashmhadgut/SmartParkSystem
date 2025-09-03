const express = require('express');
const router = express.Router();
const db = require('../config/dbPromise'); // ✅ Promise-based DB connection

// Get all parking spaces for a specific owner
router.get('/:owner_id', async (req, res) => {
  const ownerId = req.params.owner_id;

  try {
    const [spaces] = await db.query(`
      SELECT ps.space_id, ps.slot_label, ps.floor_number, ps.vehicle_type, ps.is_available
      FROM parking_spaces ps
      JOIN parking_lots pl ON ps.lot_id = pl.lot_id
      WHERE pl.owner_id = ?
    `, [ownerId]);

    res.json(spaces);
  } catch (err) {
    console.error('❌ Error fetching spaces:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
