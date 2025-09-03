// routes/parkingLots.js
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ✅ Route: GET /api/parking-lots/:city
// Fetch parking lots by city name (case-insensitive)
router.get('/:city', (req, res) => {
  
  const city = req.params.city.toLowerCase();
  console.log(city)
  const sql = `
    SELECT 
      lot_id, 
      name, 
      address, 
      city, 
      latitude, 
      longitude, 
      price, 
      total_slots 
    FROM parking_lots 
    WHERE LOWER(city) = ?
  `;

  db.query(sql, [city], (err, results) => {
    if (err) {
      console.error('❌ Database error in GET /api/parking-lots/:city:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    res.json(results);
  });
});

module.exports = router;
