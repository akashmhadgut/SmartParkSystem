const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Route Imports
const userRoutes = require('./routes/userRoutes');
const ownerRoutes = require('./routes/ownerRoutes');
const parkingLotRoutes = require('./routes/parkingLots');
const slotRoutes = require('./routes/slots');
const bookingRoutes = require('./routes/bookingRoutes');
const exitScannerRoutes = require('./routes/exitScannerRoutes');
const overstayRoutes = require('./routes/overstayRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const parkingSpacesRoutes = require('./routes/parkingSpaces');
const bookings= require('./routes/bookings');
const support=require('./routes/support');
const reports=require('./routes/reports');

// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../frontend')));

// ✅ API Routes
app.use('/api/users', userRoutes);
app.use('/api/owners', ownerRoutes);
app.use('/api/parking-lots', parkingLotRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/spaces', parkingSpacesRoutes);
app.use('/api/bookings', bookings);
app.use('/api/support',support);
app.use('/api/reports',reports);
app.use('/api', exitScannerRoutes);
app.use('/api', overstayRoutes);




// ✅ Start background task to release expired slots
//require('./utils/releaseExpiredSlots');

// ✅ Root route
app.get('/', (req, res) => {
  res.send('🚗 Smart Parking API is running');
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
