const bcrypt = require('bcryptjs');
const ownerModel = require('../models/ownerModel');
const lotModel = require('../models/lotModel');
const { getCoordinatesFromAddress } = require('../services/geocode'); // ← Add this

exports.registerOwner = async (req, res) => {
  const {
    name, email, password, phone, address,
    parking_lot_name, lot_address, city, state, zipcode,
    total_floors, slots_per_floor, vehicle_types
  } = req.body;

  if (!name || !email || !password || !phone || !address || !parking_lot_name || !lot_address ||
      !city || !state || !zipcode || !total_floors || !slots_per_floor || !vehicle_types) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Check if owner already exists
    const existingOwner = await new Promise((resolve, reject) => {
      ownerModel.findOwnerByEmail(email, (err, result) => {
        if (err) reject(err);
        resolve(result);
      });
    });

    if (existingOwner.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Hash the password
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Insert owner
    const ownerResult = await new Promise((resolve, reject) => {
      const newOwner = [name, email, hashedPassword, phone];
      ownerModel.createOwner(newOwner, (err, result) => {
        if (err) reject(err);
        resolve(result);
      });
    });

    const ownerId = ownerResult.insertId;

    // 🧠 Geocode address for lat/lng
    const fullAddress = `${lot_address}, ${city}, ${state}, ${zipcode}`;
    const coordinates = await getCoordinatesFromAddress(fullAddress);

    if (!coordinates) {
      return res.status(400).json({ error: 'Unable to find location from address' });
    }

    // Calculate total_slots and set default price (can be dynamic if needed)
const totalSlots = parseInt(total_floors) * parseInt(slots_per_floor);
const price = 50.00; // or make dynamic via req.body

// Insert parking lot
const lotResult = await lotModel.createLot({
  ownerId,
  name: parking_lot_name,
  address: lot_address,
  city,
  latitude: parseFloat(coordinates.latitude),
  longitude: parseFloat(coordinates.longitude),
  total_floors: parseInt(total_floors),
  total_slots: totalSlots,
  price: price
});


    const lotId = lotResult.insertId;

    // Prepare slots
    const parkingSpaces = [];
    const vehicleTypesArray = Array.isArray(vehicle_types) ? vehicle_types : vehicle_types.split(',');

    for (let floor = 1; floor <= total_floors; floor++) {
      for (let i = 1; i <= slots_per_floor; i++) {
        const vehicleType = vehicleTypesArray[i % vehicleTypesArray.length] || vehicleTypesArray[0];
        const slotLabel = `F${floor}_S${i}`;
        parkingSpaces.push([lotId, floor, slotLabel, vehicleType, true]);
      }
    }

    await lotModel.createSlots(parkingSpaces);

    res.status(201).json({
      message: 'Owner, lot, and slots created successfully',
      owner: { id: ownerId, name, email }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to complete registration' });
  }
};
 
exports.getAllParkingLots = async (req, res) => {
    try {
        const lots = await lotModel.getAllLots();
        
        // Transform the data to match the frontend expectations
        const transformedLots = lots.map(lot => ({
            name: lot.name,
            location: [lot.latitude, lot.longitude],
            spots: lot.total_slots,
            price: `₹${lot.price}/hour`,
            address: lot.address,
            slots: generateSlots(lot.total_slots, lot.lot_id),
            lot_id: lot.lot_id,
            total_floors: lot.total_floors
        }));

        res.json(transformedLots);
    } catch (err) {
        console.error('Error fetching parking lots:', err);
        res.status(500).json({ error: 'Failed to fetch parking lots' });
    }
};

// Helper function to generate slots
function generateSlots(totalSlots, lotId) {
    const slots = [];
    for (let i = 1; i <= totalSlots; i++) {
        slots.push({
            id: `S${i}`,
            lotId: lotId,
            occupied: false // Initially set as available
        });
    }
    return slots;
}
