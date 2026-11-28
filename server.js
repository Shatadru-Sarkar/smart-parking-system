const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const DATA_FILE = path.join(__dirname, 'parking_data.json');

// Default initial parking lot data
function getInitialData() {
  const spots = [];

  // Zone A: 12 spots (Standard Cars & Bikes)
  for (let i = 1; i <= 12; i++) {
    const isBike = i > 8;
    const spotId = `A-${i < 10 ? '0' + i : i}`;
    const isOccupied = i === 2 || i === 5;
    
    spots.push({
      id: spotId,
      zone: 'Zone A (Ground Floor)',
      type: isBike ? 'Bike' : 'Car',
      hourlyRate: isBike ? 20 : 40,
      isOccupied: isOccupied,
      currentBooking: isOccupied ? {
        bookingId: `BK-100${i}`,
        spotId: spotId,
        zone: 'Zone A (Ground Floor)',
        driverName: i === 2 ? 'Rahul Sharma' : 'Ananya Roy',
        phone: i === 2 ? '9876543210' : '9812345678',
        vehicleNumber: i === 2 ? 'DL-01-AB-1234' : 'MH-04-XY-9876',
        vehicleType: 'Car',
        startTime: new Date(Date.now() - 35 * 60000).toISOString(),
        durationHours: 2,
        endTime: new Date(Date.now() + 85 * 60000).toISOString(),
        baseAmount: 80,
        penaltyAmount: 0,
        totalAmount: 80,
        paymentMethod: 'UPI'
      } : null
    });
  }

  // Zone B: 10 spots (Standard Cars)
  for (let i = 1; i <= 10; i++) {
    const spotId = `B-${i < 10 ? '0' + i : i}`;
    const isOccupied = i === 3;
    
    // B-03 is deliberately set with an expired end time to showcase the Overdue Penalty feature in viva demo!
    spots.push({
      id: spotId,
      zone: 'Zone B (Basement 1)',
      type: 'Car',
      hourlyRate: 40,
      isOccupied: isOccupied,
      currentBooking: isOccupied ? {
        bookingId: 'BK-2003',
        spotId: spotId,
        zone: 'Zone B (Basement 1)',
        driverName: 'Vikram Singh',
        phone: '9845012345',
        vehicleNumber: 'KA-05-MM-4455',
        vehicleType: 'Car',
        startTime: new Date(Date.now() - 145 * 60000).toISOString(), // started 145m ago
        durationHours: 2, // 120m duration -> overdue by 25 minutes!
        endTime: new Date(Date.now() - 25 * 60000).toISOString(),
        baseAmount: 80,
        penaltyAmount: 75, // 50 base + 25 min = 75 penalty
        totalAmount: 155,
        paymentMethod: 'Fastag'
      } : null
    });
  }

  // Zone C: 6 spots (EV Charging)
  for (let i = 1; i <= 6; i++) {
    const spotId = `EV-${i < 10 ? '0' + i : i}`;
    const isOccupied = i === 1;

    spots.push({
      id: spotId,
      zone: 'Zone C (EV Charging Area)',
      type: 'EV Car',
      hourlyRate: 60,
      isOccupied: isOccupied,
      currentBooking: isOccupied ? {
        bookingId: 'BK-3001',
        spotId: spotId,
        zone: 'Zone C (EV Charging Area)',
        driverName: 'Priya Verma',
        phone: '9820054321',
        vehicleNumber: 'WB-02-EV-0001',
        vehicleType: 'EV Car',
        startTime: new Date(Date.now() - 20 * 60000).toISOString(),
        durationHours: 2,
        endTime: new Date(Date.now() + 100 * 60000).toISOString(),
        baseAmount: 120,
        penaltyAmount: 0,
        totalAmount: 120,
        paymentMethod: 'Card'
      } : null
    });
  }

  // Active bookings list - perfectly synchronised with every occupied spot!
  const bookings = spots
    .filter(s => s.isOccupied && s.currentBooking)
    .map(s => ({
      ...s.currentBooking,
      status: 'Active'
    }));

  // Add 1 completed past booking for historical revenue demonstration
  bookings.push({
    bookingId: 'BK-0912',
    spotId: 'A-01',
    zone: 'Zone A (Ground Floor)',
    driverName: 'Suresh Kumar',
    phone: '9833445566',
    vehicleNumber: 'DL-08-CC-1122',
    vehicleType: 'Car',
    startTime: new Date(Date.now() - 240 * 60000).toISOString(),
    durationHours: 2,
    endTime: new Date(Date.now() - 120 * 60000).toISOString(),
    checkoutTime: new Date(Date.now() - 110 * 60000).toISOString(),
    baseAmount: 80,
    penaltyAmount: 60, // 10 min overstay penalty
    totalAmount: 140,
    paymentMethod: 'Fastag',
    status: 'Completed'
  });

  return { spots, bookings };
}

// Read database
function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initial = getInitialData();
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);

    // Integrity safeguard: ensure every occupied spot has an active booking record
    let dataChanged = false;
    data.spots.forEach(spot => {
      if (spot.isOccupied && spot.currentBooking) {
        const found = data.bookings.find(b => b.bookingId === spot.currentBooking.bookingId);
        if (!found) {
          data.bookings.unshift({
            ...spot.currentBooking,
            status: 'Active'
          });
          dataChanged = true;
        } else {
          // Ensure zone is always populated
          if (!found.zone) {
            found.zone = spot.zone;
            dataChanged = true;
          }
        }
      }
    });

    if (dataChanged) {
      saveData(data);
    }

    return data;
  } catch (err) {
    console.error('Error reading data file, resetting to initial:', err.message);
    const initial = getInitialData();
    return initial;
  }
}

// Save database
function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error saving data:', err.message);
  }
}

// REST API Endpoints

// 1. Get all parking spots
app.get('/api/spots', (req, res) => {
  const data = loadData();
  res.json({ success: true, count: data.spots.length, data: data.spots });
});

// 2. Book a parking spot
app.post('/api/book', (req, res) => {
  const { spotId, driverName, phone, vehicleNumber, vehicleType, durationHours, paymentMethod } = req.body;

  if (!spotId || !driverName || !vehicleNumber || !durationHours) {
    return res.status(400).json({ success: false, message: 'All booking fields are required.' });
  }

  const data = loadData();
  const spot = data.spots.find(s => s.id === spotId);

  if (!spot) {
    return res.status(404).json({ success: false, message: 'Parking spot not found.' });
  }

  if (spot.isOccupied) {
    return res.status(400).json({ success: false, message: 'Spot is already occupied!' });
  }

  const hours = parseFloat(durationHours) || 1;
  const baseAmount = spot.hourlyRate * hours;
  const bookingId = 'BK-' + Math.floor(100000 + Math.random() * 900000);
  const now = new Date().toISOString();
  const endTime = new Date(Date.now() + hours * 3600000).toISOString();

  const newBooking = {
    bookingId,
    spotId: spot.id,
    zone: spot.zone,
    driverName,
    phone: phone || 'N/A',
    vehicleNumber: vehicleNumber.toUpperCase(),
    vehicleType: vehicleType || spot.type,
    startTime: now,
    durationHours: hours,
    endTime,
    baseAmount,
    penaltyAmount: 0,
    totalAmount: baseAmount,
    paymentMethod: paymentMethod || 'UPI / QR',
    status: 'Active'
  };

  spot.isOccupied = true;
  spot.currentBooking = newBooking;

  data.bookings.unshift(newBooking);
  saveData(data);

  res.status(201).json({
    success: true,
    message: `Spot ${spot.id} successfully booked!`,
    booking: newBooking
  });
});

// 3. Release / Vacate a spot (calculates overtime penalty if applicable)
app.post('/api/release/:id', (req, res) => {
  const spotId = req.params.id;
  const { penaltyPaid } = req.body || {};
  const data = loadData();
  const spot = data.spots.find(s => s.id === spotId);

  if (!spot) {
    return res.status(404).json({ success: false, message: 'Spot not found.' });
  }

  if (!spot.isOccupied) {
    return res.status(400).json({ success: false, message: 'Spot is already vacant.' });
  }

  let finalPenalty = parseFloat(penaltyPaid) || 0;
  let checkoutTime = new Date().toISOString();

  // Update in bookings array
  if (spot.currentBooking) {
    const bId = spot.currentBooking.bookingId;
    const bRecord = data.bookings.find(b => b.bookingId === bId);
    if (bRecord) {
      // Auto-calculate penalty if not explicitly supplied
      if (finalPenalty === 0 && bRecord.endTime) {
        const diffMs = Date.now() - new Date(bRecord.endTime).getTime();
        if (diffMs > 0) {
          const overdueMinutes = Math.floor(diffMs / 60000);
          finalPenalty = 50 + (overdueMinutes * 1); // Rs 50 base fine + Rs 1/min
        }
      }

      bRecord.penaltyAmount = finalPenalty;
      bRecord.totalAmount = (bRecord.baseAmount || bRecord.totalAmount) + finalPenalty;
      bRecord.status = 'Completed';
      bRecord.checkoutTime = checkoutTime;
    }
  }

  spot.isOccupied = false;
  spot.currentBooking = null;

  saveData(data);

  res.json({
    success: true,
    message: `Spot ${spotId} vacated successfully.`,
    penaltyAmount: finalPenalty
  });
});

// 4. Get all booking records
app.get('/api/bookings', (req, res) => {
  const data = loadData();
  res.json({ success: true, count: data.bookings.length, data: data.bookings });
});

// 5. System Statistics & Financial Ledger for Admin
app.get('/api/stats', (req, res) => {
  const data = loadData();
  const totalSpots = data.spots.length;
  const occupiedSpots = data.spots.filter(s => s.isOccupied).length;
  const availableSpots = totalSpots - occupiedSpots;

  // Financial breakdown
  let baseRevenue = 0;
  let penaltyRevenue = 0;

  data.bookings.forEach(b => {
    baseRevenue += (b.baseAmount || b.totalAmount || 0);
    penaltyRevenue += (b.penaltyAmount || 0);
  });

  const totalRevenue = baseRevenue + penaltyRevenue;

  res.json({
    success: true,
    data: {
      totalSpots,
      occupiedSpots,
      availableSpots,
      occupancyRate: totalSpots > 0 ? Math.round((occupiedSpots / totalSpots) * 100) : 0,
      totalRevenue,
      baseRevenue,
      penaltyRevenue,
      activeBookingsCount: occupiedSpots,
      transactions: data.bookings
    }
  });
});

// 6. Admin Authentication endpoint
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    return res.json({ success: true, message: 'Authentication successful', token: 'ADMIN_SESSION_TOKEN_2026' });
  }
  return res.status(401).json({ success: false, message: 'Invalid Admin ID or Password. Default is admin / admin123' });
});

// 7. Reset to demo data
app.post('/api/reset', (req, res) => {
  const initial = getInitialData();
  saveData(initial);
  res.json({ success: true, message: 'Data reset to default demo state.' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`🚗 Smart Parking Spot Finder & Booking Server`);
  console.log(`📡 Server running at: http://localhost:${PORT}`);
  console.log(`===================================================`);
});
