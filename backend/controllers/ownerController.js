const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const ownerModel = require('../models/ownerModel');

exports.register = (req, res) => {
  const { name, email, phone, password } = req.body;

  ownerModel.findOwnerByEmail(email, (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (result.length) return res.status(400).json({ error: 'Email already exists' });

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newOwner = [name, email, hashedPassword, phone];

    ownerModel.createOwner(newOwner, (err) => {
      if (err) return res.status(500).json({ error: 'Registration failed' });
      res.status(201).json({ message: 'Owner registered successfully' });
    });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  ownerModel.findOwnerByEmail(email, (err, result) => {
    if (err || result.length === 0) return res.status(404).json({ error: 'Owner not found' });

    const owner = result[0];
    const isMatch = bcrypt.compareSync(password, owner.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: owner.owner_id }, process.env.JWT_SECRET, { expiresIn: '2h' });

    res.json({
      message: 'Login successful',
      token,
      owner: {
        id: owner.id,         // ✅ correct!
        name: owner.name,
        email: owner.email
      }
    });
  
  });
};

exports.getOwner = (req, res) => {
  const ownerId = req.params.id;

  ownerModel.findOwnerById(ownerId, (err, result) => {
    if (err || result.length === 0) return res.status(404).json({ error: 'Owner not found' });
    res.json(result[0]);
  });
};