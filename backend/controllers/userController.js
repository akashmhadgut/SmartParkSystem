const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

exports.register = (req, res) => {
  const { first_name, last_name, email, phone, vehicle_number, password } = req.body;

  userModel.findUserByEmail(email, (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (result.length) return res.status(400).json({ error: 'Email already exists' });

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = [first_name, last_name, email, phone, vehicle_number, hashedPassword];

    userModel.createUser(newUser, (err) => {
      if (err) return res.status(500).json({ error: 'User registration failed' });
      res.status(201).json({ message: 'User registered successfully' });
    });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  userModel.findUserByEmail(email, (err, result) => {
    if (err || result.length === 0) return res.status(404).json({ error: 'User not found' });

    const user = result[0];
    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '2h' });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.first_name + ' ' + user.last_name,
        email: user.email
      }
    });
  });
};

exports.getUser = (req, res) => {
  const userId = req.params.id;

  userModel.findUserById(userId, (err, result) => {
    if (err || result.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result[0]);
  });
};

exports.updateUser = (req, res) => {
  const userId = req.params.id;
  const { first_name, last_name, phone, vehicle_number } = req.body;
  const data = [first_name, last_name, phone, vehicle_number];

  userModel.updateUser(data, userId, (err) => {
    if (err) return res.status(500).json({ error: 'Update failed' });
    res.json({ message: 'Profile updated successfully' });
  });
};
