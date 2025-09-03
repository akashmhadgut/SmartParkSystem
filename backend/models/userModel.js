const db = require('../config/db');

// CREATE user
exports.createUser = (user, callback) => {
  const sql = `
    INSERT INTO users (first_name, last_name, email, phone, vehicle_number, password)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, user, callback);
};

// FIND user by email (for login)
exports.findUserByEmail = (email, callback) => {
  db.query('SELECT * FROM users WHERE email = ?', [email], callback);
};

// FIND user by ID
exports.findUserById = (id, callback) => {
  db.query('SELECT * FROM users WHERE id = ?', [id], callback);
};

// UPDATE user profile
exports.updateUser = (data, id, callback) => {
  const sql = `
    UPDATE users SET first_name = ?, last_name = ?, phone = ?, vehicle_number = ? 
    WHERE id = ?
  `;
  db.query(sql, [...data, id], callback);
};
