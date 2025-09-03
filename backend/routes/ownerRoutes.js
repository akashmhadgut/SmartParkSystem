const express = require('express');
const router = express.Router();
const ownerController = require('../controllers/ownerController');
const registrationController = require('../controllers/registerController'); // <-- ADD

// Register (use full registration process)
router.post('/register', registrationController.registerOwner); // <-- UPDATE

// Login
router.post('/login', ownerController.login);

// Get Owner by ID
router.get('/:id', ownerController.getOwner);

module.exports = router;