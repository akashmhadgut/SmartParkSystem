const express = require('express');
const router = express.Router();
const db = require('../config/dbPromise');

// ✅ GET: Fetch latest booking's owner for a user
router.get('/latest-owner/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const [rows] = await db.query(`
      SELECT pl.owner_id
      FROM bookings b
      JOIN parking_lots pl ON b.lot = pl.name
      WHERE b.user_id = ?
      ORDER BY b.start_time DESC
      LIMIT 1
    `, [userId]);

    if (rows.length > 0) {
      res.json({ owner_id: rows[0].owner_id });
    } else {
      res.status(404).json({ message: "No bookings found for this user." });
    }
  } catch (err) {
    console.error("❌ Error getting owner ID:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ POST: Save support message
router.post('/', async (req, res) => {
  const { name, email, subject, message, owner_id } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    await db.query(
      "INSERT INTO support_messages (name, email, subject, message, owner_id) VALUES (?, ?, ?, ?, ?)",
      [name, email, subject, message, owner_id]
    );
    res.json({ message: "Support message submitted successfully" });
  } catch (err) {
    console.error("❌ Error saving support message:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ GET: Fetch all support messages for a specific admin (owner)
router.get('/:owner_id', async (req, res) => {
  const { owner_id } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT id, name, email, subject, message, created_at
       FROM support_messages
       WHERE owner_id = ?
       ORDER BY created_at DESC`,
      [owner_id]
    );
    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching support messages:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ DELETE: Remove a support message by ID
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    await db.query("DELETE FROM support_messages WHERE id = ?", [id]);
    res.json({ message: "Support message deleted." });
  } catch (err) {
    console.error("❌ Error deleting message:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
