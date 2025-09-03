const express = require('express');
const router = express.Router();
const db = require('../config/db');
const cors = require('cors');

// Enable CORS for all routes
router.use(cors());

// Updated route to match frontend URL pattern
router.get('/api/parking-lots/:city', (req, res) => {
  const city = req.params.city.toLowerCase();
  const sql = 'SELECT lot_id, name, address, city, latitude, longitude, price, total_slots FROM parking_lots WHERE LOWER(city) = ?';

  db.query(sql, [city], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

module.exports = router;



