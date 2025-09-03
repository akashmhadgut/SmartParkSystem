// services/geocode.js
const axios = require('axios');

async function getCoordinatesFromAddress(address) {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
    const response = await axios.get(url, {
      headers: { 'User-Agent': 'SmartParkingSystem/1.0' },
    });

    if (response.data && response.data.length > 0) {
      const { lat, lon } = response.data[0];
      return { latitude: lat, longitude: lon };
    } else {
      return null; // address not found
    }
  } catch (error) {
    console.error('Geocoding error:', error.message);
    return null;
  }
}

module.exports = { getCoordinatesFromAddress };
