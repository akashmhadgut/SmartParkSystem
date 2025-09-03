const db = require('../config/db');

// CREATE owner
exports.createOwner = (owner, callback) => {
  const sql = `
    INSERT INTO parking_owners (name, email, password, phone)
    VALUES (?, ?, ?, ?)
  `;
  db.query(sql, owner, callback);
};

// FIND owner by email
exports.findOwnerByEmail = (email, callback) => {
  db.query('SELECT * FROM parking_owners WHERE email = ?', [email], callback);
};

// FIND owner by ID
exports.findOwnerById = (id, callback) => {
  db.query('SELECT * FROM parking_owners WHERE owner_id = ?', [id], callback);
};