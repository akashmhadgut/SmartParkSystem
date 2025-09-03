const db = require('../config/db');

// ✅ Updated: Get parking lots by partial match (city or address)
exports.getParkingLots = (req, res) => {
  const location = req.params.city.toLowerCase();
  console.log("📍 Location searched:", location);

  const sql = `
    SELECT * FROM parking_lots 
    WHERE LOWER(city) LIKE ? 
       OR LOWER(address) LIKE ?
  `;

  const value = `%${location}%`;

  db.query(sql, [value, value], (err, results) => {
    if (err) {
      console.error("❌ Error fetching parking lots:", err);
      return res.status(500).json({ message: "Failed to fetch parking lots" });
    }

    console.log(`✅ Found ${results.length} lot(s) for "${location}"`);
    res.status(200).json(results);
  });
};

// ✅ No change: Get slots in a parking lot
exports.getParkingSlots = (req, res) => {
  const lotId = req.params.lotId;

  const sql = "SELECT * FROM parking_spaces WHERE lot_id = ?";

  db.query(sql, [lotId], (err, results) => {
    if (err) {
      console.error("❌ Error fetching parking slots:", err);
      return res.status(500).json({ message: "Failed to fetch parking slots" });
    }

    res.status(200).json(results);
  });
};

// ✅ No change: Get all parking lots (admin use)
exports.getAllParkingLots = (req, res) => {
  const sql = "SELECT * FROM parking_lots";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Error fetching all parking lots:", err);
      return res.status(500).json({ message: "Failed to fetch parking lots" });
    }

    res.status(200).json(results);
  });
};

// ✅ No change: Update availability for a lot
exports.updateLotAvailability = (req, res) => {
  const { lotId, totalSlots, availableSlots } = req.body;

  const sql = "UPDATE parking_lots SET total_slots = ?, available_slots = ? WHERE lot_id = ?";

  db.query(sql, [totalSlots, availableSlots, lotId], (err) => {
    if (err) {
      console.error("❌ Error updating lot availability:", err);
      return res.status(500).json({ message: "Failed to update lot availability" });
    }

    res.status(200).json({ message: "✅ Lot availability updated successfully" });
  });
};
