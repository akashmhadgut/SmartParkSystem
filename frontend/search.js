function initMap() {
    const centerLocation = { lat: 19.0760, lng: 72.8777 }; // Mumbai
  
    const map = new google.maps.Map(document.getElementById("map"), {
      zoom: 14,
      center: centerLocation,
    });
  
    const parkingSpots = [
      { lat: 19.0790, lng: 72.8810, name: "Parking Lot A" },
      { lat: 19.0750, lng: 72.8790, name: "Parking Lot B" },
      { lat: 19.0730, lng: 72.8750, name: "Parking Lot C" },
    ];
  
    parkingSpots.forEach((spot) => {
      const marker = new google.maps.Marker({
        position: { lat: spot.lat, lng: spot.lng },
        map: map,
        title: spot.name,
      });
  
      marker.addListener("click", () => {
        document.getElementById("bookingForm").style.display = "block";
      });
    });
  
    document.getElementById("bookingDetails").addEventListener("submit", function (e) {
      e.preventDefault();
      alert("Booking submitted!");
      this.reset();
      document.getElementById("bookingForm").style.display = "none";
    });
  }
  