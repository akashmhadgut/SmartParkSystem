const express = require('express');
const router = express.Router();
const db = require('../config/dbPromise'); // ✅ Promise-based DB connection

// ✅ Get all parking spaces for a specific owner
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

// 🔁 Toggle availability of a parking space
router.patch('/toggle/:space_id', async (req, res) => {
  const spaceId = req.params.space_id;

  try {
    // Step 1: Get current status
    const [result] = await db.query(
      "SELECT is_available FROM parking_spaces WHERE space_id = ?",
      [spaceId]
    );

    if (result.length === 0) {
      return res.status(404).json({ message: "Slot not found" });
    }

    const currentStatus = result[0].is_available;
    const newStatus = currentStatus === 1 ? 0 : 1;

    // Step 2: Update slot
    await db.query(
      "UPDATE parking_spaces SET is_available = ? WHERE space_id = ?",
      [newStatus, spaceId]
    );

    res.json({ message: "Slot availability updated", newStatus });
  } catch (err) {
    console.error("❌ Error toggling slot:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// 🔧 Update a parking space (Edit Slot)
router.put('/:space_id', async (req, res) => {
  const spaceId = req.params.space_id;
  const { slot_label, floor_number, vehicle_type } = req.body;

  try {
    const [result] = await db.query(
      `UPDATE parking_spaces
       SET slot_label = ?, floor_number = ?, vehicle_type = ?
       WHERE space_id = ?`,
      [slot_label, floor_number, vehicle_type, spaceId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Slot not found" });
    }

    res.json({ message: "Slot updated successfully" });
  } catch (err) {
    console.error("❌ Error updating slot:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// ❌ Delete a parking space
router.delete('/:space_id', async (req, res) => {
  const spaceId = req.params.space_id;

  try {
    const [result] = await db.query(
      `DELETE FROM parking_spaces WHERE space_id = ?`,
      [spaceId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Slot not found" });
    }

    res.json({ message: "Slot deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting slot:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// ➕ Add a new slot
router.post('/add', async (req, res) => {
  const { slot_label, floor_number, vehicle_type, owner_id } = req.body;

  try {
    const [lot] = await db.query(
      `SELECT lot_id FROM parking_lots WHERE owner_id = ? LIMIT 1`,
      [owner_id]
    );

    if (lot.length === 0) {
      return res.status(400).json({ message: "Parking lot not found for owner." });
    }

    const lot_id = lot[0].lot_id;

    await db.query(
      `INSERT INTO parking_spaces (lot_id, slot_label, floor_number, vehicle_type, is_available)
       VALUES (?, ?, ?, ?, 1)`,
      [lot_id, slot_label, floor_number, vehicle_type]
    );

    res.json({ message: "Slot added successfully" });
  } catch (err) {
    console.error("❌ Error adding slot:", err);
    res.status(500).json({ message: "Server error" });
  }
});



module.exports = router;
