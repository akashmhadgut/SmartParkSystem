const express = require('express');
const router = express.Router();
const db = require('../config/db'); // Update path if needed

// GET slots by lotId
router.get('/:lotId', (req, res) => {
  const lotId = req.params.lotId;
  const sql = 'SELECT * FROM parking_spaces WHERE lot_id = ?';

  db.query(sql, [lotId], (err, results) => {
    if (err) {
      console.error("Error fetching slots:", err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

module.exports = router;