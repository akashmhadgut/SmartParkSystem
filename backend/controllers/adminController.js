const db = require('../db');

// Get all parking lots
exports.getAllParkingLots = (req, res) => {
  const sql = 'SELECT * FROM parking_lots';
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ message: 'Database error', err });
    res.json(result);
  });
};

// Add new parking lot + auto generate spaces
exports.addParkingLot = (req, res) => {
  const { owner_id, name, address, city, latitude, longitude, price, total_floors, total_slots } = req.body;

  const insertLotSql = `
    INSERT INTO parking_lots (owner_id, name, address, city, latitude, longitude, price, total_floors, total_slots)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(insertLotSql, [owner_id, name, address, city, latitude, longitude, price, total_floors, total_slots], (err, result) => {
    if (err) return res.status(500).json({ message: 'Lot insertion failed', err });

    const lotId = result.insertId;
    const insertSpacesSql = `INSERT INTO parking_spaces (lot_id, floor_number, slot_label, is_available, vehicle_type) VALUES ?`;
    const spaceData = [];

    for (let floor = 1; floor <= total_floors; floor++) {
      const prefix = String.fromCharCode(64 + floor); // A, B, C...
      const slotsPerFloor = total_slots / total_floors;

      for (let i = 1; i <= slotsPerFloor; i++) {
        const slotLabel = `${prefix}${String(i).padStart(2, '0')}`; // A01, A02...
        spaceData.push([lotId, floor, slotLabel, 1, 'car']);
      }
    }

    db.query(insertSpacesSql, [spaceData], (err2) => {
      if (err2) return res.status(500).json({ message: 'Space creation failed', err2 });
      res.json({ message: 'Lot and spaces created successfully', lot_id: lotId });
    });
  });
};

// Update parking lot
exports.updateParkingLot = (req, res) => {
  const lotId = req.params.id;
  const { name, address, city, latitude, longitude, price, total_floors, total_slots } = req.body;
  const sql = `
    UPDATE parking_lots 
    SET name=?, address=?, city=?, latitude=?, longitude=?, price=?, total_floors=?, total_slots=?
    WHERE lot_id=?
  `;
  db.query(sql, [name, address, city, latitude, longitude, price, total_floors, total_slots, lotId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Update failed', err });
    res.json({ message: 'Parking lot updated successfully' });
  });
};

// Delete parking lot
exports.deleteParkingLot = (req, res) => {
  const lotId = req.params.id;
  const sql = 'DELETE FROM parking_lots WHERE lot_id=?';
  db.query(sql, [lotId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Delete failed', err });
    res.json({ message: 'Parking lot deleted successfully' });
  });
};

// Get all spaces of a lot
exports.getSpacesByLotId = (req, res) => {
  const lotId = req.params.lot_id;
  const sql = `SELECT * FROM parking_spaces WHERE lot_id = ? ORDER BY floor_number ASC, slot_label ASC`;
  db.query(sql, [lotId], (err, results) => {
    if (err) return res.status(500).json({ message: 'DB error', err });
    res.json(results);
  });
};

// Update parking slot (availability/type)
exports.updateParkingSlot = (req, res) => {
  const spaceId = req.params.space_id;
  const { is_available, vehicle_type } = req.body;
  const sql = `
    UPDATE parking_spaces
    SET is_available = ?, vehicle_type = ?
    WHERE space_id = ?
  `;
  db.query(sql, [is_available, vehicle_type, spaceId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Update failed', err });
    res.json({ message: 'Slot updated successfully' });
  });
};
