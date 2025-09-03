const db = require('../config/db');

// CREATE a new parking lot
exports.createLot = (lot) => {
    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO parking_lots (
          owner_id, name, address, city,
          latitude, longitude, price,
          total_slots, total_floors
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      db.query(sql, [
        lot.ownerId,
        lot.name,
        lot.address,
        lot.city,
        lot.latitude,
        lot.longitude,
        lot.price,
        lot.total_slots,
        lot.total_floors
      ], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  };
  

// CREATE parking spaces (bulk insert)
exports.createSlots = (slots) => {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO parking_spaces (lot_id, floor_number, slot_label, vehicle_type, is_available)
      VALUES ?
    `;
    db.query(sql, [slots], (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
};

// GET all lots by owner_id
exports.getLotsByOwnerId = (ownerId) => {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM parking_lots WHERE owner_id = ?', [ownerId], (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
};

// GET all slots by lot_id
exports.getSlotsByLotId = (lotId) => {
  return new Promise((resolve, reject) => {
    db.query('SELECT * FROM parking_spaces WHERE lot_id = ?', [lotId], (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
};

// GET available slots by lot_id and floor_number (optional filter)
exports.getAvailableSlots = (lotId, floorNumber) => {
  return new Promise((resolve, reject) => {
    let sql = 'SELECT * FROM parking_spaces WHERE lot_id = ? AND is_available = TRUE';
    const values = [lotId];
    if (floorNumber) {
      sql += ' AND floor_number = ?';
      values.push(floorNumber);
    }
    db.query(sql, values, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
};

// DELETE a parking lot (cascading slots will be deleted if FK ON DELETE CASCADE is set)
exports.deleteParkingLot = (lotId) => {
  return new Promise((resolve, reject) => {
    db.query('DELETE FROM parking_lots WHERE lot_id = ?', [lotId], (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
};


exports.getAllLots = () => {
  return new Promise((resolve, reject) => {
      const query = `
          SELECT lot_id, owner_id, name, address, city, 
                 latitude, longitude, price, total_slots, total_floors 
          FROM parking_lots`;
          
      pool.query(query, (err, results) => {
          if (err) {
              reject(err);
              return;
          }
          resolve(results);
      });
  });
};
