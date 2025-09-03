const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Register
router.post('/register', userController.register);

// Login
router.post('/login', userController.login);

// Get user by ID
router.get('/:id', userController.getUser);

// Update user
router.put('/:id', userController.updateUser);

module.exports = router;
