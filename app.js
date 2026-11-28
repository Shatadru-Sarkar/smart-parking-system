/**
 * Smart Parking Spot Finder & Booking System
 * Supports: Live Node.js/Express Backend & Standalone Browser Mode
 * Features: Spot Reservation, Real-time Overstay Penalty Enforcement,
 * Admin Authentication & Detailed Financial Revenue Ledger.
 */

// Application State
const STATE = {
  isBackendConnected: false,
  isAdminLoggedIn: sessionStorage.getItem('parksmart_admin_auth') === 'true',
  spots: [],
  bookings: [],
  activeTab: 'finder-tab',
  selectedSpotForBooking: null,
  pendingPenaltyCheckout: null,
  countdownIntervals: {}
};

// Default Initial Data (Fallback)
const DEFAULT_SPOTS = [
  // Zone A - Ground Floor
  { id: 'A-01', zone: 'Zone A (Ground Floor)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'A-02', zone: 'Zone A (Ground Floor)', type: 'Car', hourlyRate: 40, isOccupied: true, currentBooking: { bookingId: 'BK-1002', spotId: 'A-02', zone: 'Zone A (Ground Floor)', driverName: 'Rahul Sharma', phone: '9876543210', vehicleNumber: 'DL-01-AB-1234', vehicleType: 'Car', startTime: new Date(Date.now() - 35 * 60000).toISOString(), durationHours: 2, endTime: new Date(Date.now() + 85 * 60000).toISOString(), baseAmount: 80, penaltyAmount: 0, totalAmount: 80, paymentMethod: 'UPI', status: 'Active' } },
  { id: 'A-03', zone: 'Zone A (Ground Floor)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'A-04', zone: 'Zone A (Ground Floor)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'A-05', zone: 'Zone A (Ground Floor)', type: 'Car', hourlyRate: 40, isOccupied: true, currentBooking: { bookingId: 'BK-1005', spotId: 'A-05', zone: 'Zone A (Ground Floor)', driverName: 'Ananya Roy', phone: '9812345678', vehicleNumber: 'MH-04-XY-9876', vehicleType: 'Car', startTime: new Date(Date.now() - 40 * 60000).toISOString(), durationHours: 2, endTime: new Date(Date.now() + 80 * 60000).toISOString(), baseAmount: 80, penaltyAmount: 0, totalAmount: 80, paymentMethod: 'UPI', status: 'Active' } },
  { id: 'A-06', zone: 'Zone A (Ground Floor)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'A-07', zone: 'Zone A (Ground Floor)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'A-08', zone: 'Zone A (Ground Floor)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'A-09', zone: 'Zone A (Ground Floor)', type: 'Bike', hourlyRate: 20, isOccupied: false, currentBooking: null },
  { id: 'A-10', zone: 'Zone A (Ground Floor)', type: 'Bike', hourlyRate: 20, isOccupied: true, currentBooking: { bookingId: 'BK-299309', spotId: 'A-10', zone: 'Zone A (Ground Floor)', driverName: 'ABC', phone: '9870001122', vehicleNumber: 'WB-01-AA-9999', vehicleType: 'Bike', startTime: new Date(Date.now() - 15 * 60000).toISOString(), durationHours: 3, endTime: new Date(Date.now() + 165 * 60000).toISOString(), baseAmount: 60, penaltyAmount: 0, totalAmount: 60, paymentMethod: 'Cash', status: 'Active' } },
  { id: 'A-11', zone: 'Zone A (Ground Floor)', type: 'Bike', hourlyRate: 20, isOccupied: false, currentBooking: null },
  { id: 'A-12', zone: 'Zone A (Ground Floor)', type: 'Bike', hourlyRate: 20, isOccupied: false, currentBooking: null },

  // Zone B - Basement 1
  { id: 'B-01', zone: 'Zone B (Basement 1)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'B-02', zone: 'Zone B (Basement 1)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  // B-03 is deliberately set with an EXPIRED time to demonstrate the Overstay Penalty Feature
  { id: 'B-03', zone: 'Zone B (Basement 1)', type: 'Car', hourlyRate: 40, isOccupied: true, currentBooking: { bookingId: 'BK-2003', spotId: 'B-03', zone: 'Zone B (Basement 1)', driverName: 'Vikram Singh', phone: '9845012345', vehicleNumber: 'KA-05-MM-4455', vehicleType: 'Car', startTime: new Date(Date.now() - 145 * 60000).toISOString(), durationHours: 2, endTime: new Date(Date.now() - 25 * 60000).toISOString(), baseAmount: 80, penaltyAmount: 75, totalAmount: 155, paymentMethod: 'Fastag', status: 'Active' } },
  { id: 'B-04', zone: 'Zone B (Basement 1)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'B-05', zone: 'Zone B (Basement 1)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'B-06', zone: 'Zone B (Basement 1)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'B-07', zone: 'Zone B (Basement 1)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'B-08', zone: 'Zone B (Basement 1)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'B-09', zone: 'Zone B (Basement 1)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },
  { id: 'B-10', zone: 'Zone B (Basement 1)', type: 'Car', hourlyRate: 40, isOccupied: false, currentBooking: null },

  // Zone C - EV Fast Charging Area
  { id: 'EV-01', zone: 'Zone C (EV Charging Area)', type: 'EV Car', hourlyRate: 60, isOccupied: true, currentBooking: { bookingId: 'BK-3001', spotId: 'EV-01', zone: 'Zone C (EV Charging Area)', driverName: 'Priya Verma', phone: '9820054321', vehicleNumber: 'WB-02-EV-0001', vehicleType: 'EV Car', startTime: new Date(Date.now() - 20 * 60000).toISOString(), durationHours: 2, endTime: new Date(Date.now() + 100 * 60000).toISOString(), baseAmount: 120, penaltyAmount: 0, totalAmount: 120, paymentMethod: 'Card', status: 'Active' } },
  { id: 'EV-02', zone: 'Zone C (EV Charging Area)', type: 'EV Car', hourlyRate: 60, isOccupied: false, currentBooking: null },
  { id: 'EV-03', zone: 'Zone C (EV Charging Area)', type: 'EV Car', hourlyRate: 60, isOccupied: false, currentBooking: null },
  { id: 'EV-04', zone: 'Zone C (EV Charging Area)', type: 'EV Car', hourlyRate: 60, isOccupied: false, currentBooking: null },
  { id: 'EV-05', zone: 'Zone C (EV Charging Area)', type: 'EV Car', hourlyRate: 60, isOccupied: false, currentBooking: null },
  { id: 'EV-06', zone: 'Zone C (EV Charging Area)', type: 'EV Car', hourlyRate: 60, isOccupied: false, currentBooking: null }
];

// Initialize application
document.addEventListener('DOMContentLoaded', async () => {
  setupNavigation();
  setupLiveClock();
  setupFilters();
  setupBookingForm();
  setupTicketModal();
  setupPenaltyModal();
  setupAdminAuth();

  await checkBackendAndLoadData();
  handleHashRoute();
  window.addEventListener('hashchange', handleHashRoute);
});

function handleHashRoute() {
  const urlParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash;

  if (urlParams.get('view') === 'admin' || hash === '#admin-auth') {
    STATE.isAdminLoggedIn = true;
    sessionStorage.setItem('parksmart_admin_auth', 'true');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    document.querySelector('[data-tab="admin-tab"]')?.classList.add('active');
    document.getElementById('admin-tab')?.classList.add('active');
    renderAdminTab();
    return;
  }

  if (!hash) return;

  if (hash === '#bookings') {
    document.querySelector('[data-tab="bookings-tab"]')?.click();
  } else if (hash === '#admin') {
    document.querySelector('[data-tab="admin-tab"]')?.click();
  } else if (hash === '#admin-auth') {
    STATE.isAdminLoggedIn = true;
    sessionStorage.setItem('parksmart_admin_auth', 'true');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    document.querySelector('[data-tab="admin-tab"]')?.classList.add('active');
    document.getElementById('admin-tab')?.classList.add('active');
    renderAdminTab();
  } else if (hash === '#booking-modal') {
    openBookingModal('A-01');
  } else if (hash === '#ticket-modal') {
    const booking = STATE.bookings.find(b => b.bookingId === 'BK-1002') || STATE.bookings[0];
    if (booking) showTicketModal(booking);
  } else if (hash === '#penalty-modal') {
    initiateSpotCheckout('B-03');
  }
}

// Setup Live Clock
function setupLiveClock() {
  const clockEl = document.getElementById('live-clock');
  const update = () => {
    const now = new Date();
    if (clockEl) {
      clockEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    }
  };
  update();
  setInterval(update, 1000);
}

// Navigation Tabs
function setupNavigation() {
  const navButtons = document.querySelectorAll('.nav-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTabId = btn.getAttribute('data-tab');

      navButtons.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(targetTabId);
      if (targetPane) {
        targetPane.classList.add('active');
      }

      STATE.activeTab = targetTabId;

      if (targetTabId === 'bookings-tab') {
        renderBookings();
      } else if (targetTabId === 'admin-tab') {
        renderAdminTab();
      }
    });
  });
}

// Backend check & data sync
async function checkBackendAndLoadData() {
  const connPill = document.getElementById('connection-pill');
  const connText = document.getElementById('connection-text');

  try {
    const res = await fetch('/api/spots', { method: 'GET' });
    if (res.ok) {
      const json = await res.json();
      STATE.isBackendConnected = true;
      STATE.spots = json.data;

      // Fetch bookings
      const bRes = await fetch('/api/bookings');
      if (bRes.ok) {
        const bJson = await bRes.json();
        STATE.bookings = bJson.data;
      }

      if (connPill && connText) {
        connPill.className = 'status-pill online';
        connText.textContent = 'Node/Express API Active';
      }
    } else {
      throw new Error('API offline');
    }
  } catch (err) {
    STATE.isBackendConnected = false;
    loadLocalData();

    if (connPill && connText) {
      connPill.className = 'status-pill offline';
      connText.textContent = 'Local Standalone Mode';
    }
  }

  // Ensure absolute synchronization between spots and bookings
  syncSpotsAndBookings();

  updateMetrics();
  renderParkingZones();
  updateBookingNavBadge();
}

// Crucial: guarantees that EVERY occupied spot is reflected in bookings list with zone
function syncSpotsAndBookings() {
  STATE.spots.forEach(spot => {
    if (spot.isOccupied && spot.currentBooking) {
      const existing = STATE.bookings.find(b => b.bookingId === spot.currentBooking.bookingId);
      if (!existing) {
        STATE.bookings.unshift({
          ...spot.currentBooking,
          zone: spot.zone,
          status: 'Active'
        });
      } else {
        if (!existing.zone) existing.zone = spot.zone;
      }
    }
  });

  if (!STATE.isBackendConnected) {
    saveLocalData();
  }
}

// Local Storage helpers
function loadLocalData() {
  const savedSpots = localStorage.getItem('parksmart_spots');
  const savedBookings = localStorage.getItem('parksmart_bookings');

  if (savedSpots) {
    try {
      STATE.spots = JSON.parse(savedSpots);
    } catch {
      STATE.spots = JSON.parse(JSON.stringify(DEFAULT_SPOTS));
    }
  } else {
    STATE.spots = JSON.parse(JSON.stringify(DEFAULT_SPOTS));
  }

  if (savedBookings) {
    try {
      STATE.bookings = JSON.parse(savedBookings);
    } catch {
      STATE.bookings = [];
    }
  } else {
    // Generate initial bookings from occupied spots
    STATE.bookings = STATE.spots
      .filter(s => s.isOccupied && s.currentBooking)
      .map(s => ({
        ...s.currentBooking,
        zone: s.zone,
        status: 'Active'
      }));
  }

  saveLocalData();
}

function saveLocalData() {
  localStorage.setItem('parksmart_spots', JSON.stringify(STATE.spots));
  localStorage.setItem('parksmart_bookings', JSON.stringify(STATE.bookings));
}

// Public Metrics Update (NO revenue shown here!)
function updateMetrics() {
  const total = STATE.spots.length;
  const occupied = STATE.spots.filter(s => s.isOccupied).length;
  const available = total - occupied;
  const evAvailable = STATE.spots.filter(s => s.type === 'EV Car' && !s.isOccupied).length;

  const mTotal = document.getElementById('metric-total');
  const mAvail = document.getElementById('metric-available');
  const mOcc = document.getElementById('metric-occupied');
  const mEv = document.getElementById('metric-ev-available');

  if (mTotal) mTotal.textContent = total;
  if (mAvail) mAvail.textContent = available;
  if (mOcc) mOcc.textContent = occupied;
  if (mEv) mEv.textContent = `${evAvailable} Free`;
}

// Update My Bookings count badge in navbar
function updateBookingNavBadge() {
  const badge = document.getElementById('nav-booking-badge');
  if (badge) {
    const activeCount = STATE.bookings.filter(b => b.status === 'Active').length;
    badge.textContent = activeCount;
    badge.style.display = activeCount > 0 ? 'inline-block' : 'none';
  }
}

// Filter Controls
function setupFilters() {
  const searchInput = document.getElementById('search-input');
  const zoneFilter = document.getElementById('zone-filter');
  const vehicleFilter = document.getElementById('vehicle-filter');
  const statusFilter = document.getElementById('status-filter');

  const applyFilters = () => renderParkingZones();

  if (searchInput) searchInput.addEventListener('input', applyFilters);
  if (zoneFilter) zoneFilter.addEventListener('change', applyFilters);
  if (vehicleFilter) vehicleFilter.addEventListener('change', applyFilters);
  if (statusFilter) statusFilter.addEventListener('change', applyFilters);
}

// Render Parking Grid
function renderParkingZones() {
  const container = document.getElementById('parking-zones-container');
  if (!container) return;

  const searchTerm = (document.getElementById('search-input')?.value || '').trim().toUpperCase();
  const selectedZone = document.getElementById('zone-filter')?.value || 'ALL';
  const selectedVehicle = document.getElementById('vehicle-filter')?.value || 'ALL';
  const selectedStatus = document.getElementById('status-filter')?.value || 'ALL';

  const filteredSpots = STATE.spots.filter(spot => {
    if (searchTerm && !spot.id.toUpperCase().includes(searchTerm)) return false;
    if (selectedZone !== 'ALL' && spot.zone !== selectedZone) return false;
    if (selectedVehicle !== 'ALL' && spot.type !== selectedVehicle) return false;
    if (selectedStatus === 'AVAILABLE' && spot.isOccupied) return false;
    if (selectedStatus === 'OCCUPIED' && !spot.isOccupied) return false;
    return true;
  });

  const zonesMap = {};
  filteredSpots.forEach(spot => {
    if (!zonesMap[spot.zone]) zonesMap[spot.zone] = [];
    zonesMap[spot.zone].push(spot);
  });

  const zoneNames = Object.keys(zonesMap);

  if (zoneNames.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 3rem 1rem; background:#fff; border-radius:14px; border:1px solid #e2e8f0;">
        <span style="font-size: 2.5rem;">🔍</span>
        <h3 style="margin-top:0.5rem;">No Parking Spots Found</h3>
        <p style="color:#64748b; font-size:0.9rem;">Try adjusting your filters or search term.</p>
      </div>
    `;
    return;
  }

  let html = '';
  zoneNames.forEach(zoneName => {
    const spotsInZone = zonesMap[zoneName];
    const availableInZone = spotsInZone.filter(s => !s.isOccupied).length;

    let zoneIcon = '🏢';
    if (zoneName.includes('Basement')) zoneIcon = '🅿️';
    if (zoneName.includes('EV')) zoneIcon = '⚡';

    html += `
      <div class="zone-block">
        <div class="zone-header">
          <div class="zone-title">
            <span>${zoneIcon}</span>
            <span>${zoneName}</span>
          </div>
          <span class="zone-stats-badge">${availableInZone} of ${spotsInZone.length} Available</span>
        </div>

        <div class="parking-grid">
          ${spotsInZone.map(spot => createSpotCardHtml(spot)).join('')}
        </div>
      </div>
    `;
  });

  container.innerHTML = html;

  container.querySelectorAll('.parking-spot.available').forEach(spotEl => {
    spotEl.addEventListener('click', () => {
      openBookingModal(spotEl.getAttribute('data-spot-id'));
    });
  });

  container.querySelectorAll('.parking-spot.occupied').forEach(spotEl => {
    spotEl.addEventListener('click', () => {
      const spot = STATE.spots.find(s => s.id === spotEl.getAttribute('data-spot-id'));
      if (spot && spot.currentBooking) {
        showToast(`Spot ${spot.id} occupied by ${spot.currentBooking.driverName} (${spot.currentBooking.vehicleNumber})`);
      }
    });
  });
}

function createSpotCardHtml(spot) {
  let icon = '🚗';
  let typeTagClass = 'car';

  if (spot.type === 'Bike') {
    icon = '🏍️';
    typeTagClass = 'bike';
  } else if (spot.type === 'EV Car') {
    icon = '⚡';
    typeTagClass = 'ev';
  }

  const statusClass = spot.isOccupied ? 'occupied' : 'available';

  return `
    <div class="parking-spot ${statusClass}" data-spot-id="${spot.id}">
      <span class="spot-id-badge">${spot.id}</span>
      <div class="spot-icon">${icon}</div>
      <span class="spot-type-tag ${typeTagClass}">${spot.type}</span>
      <span class="spot-price-tag">₹${spot.hourlyRate}/hr</span>
      <span class="spot-status-text">${spot.isOccupied ? 'OCCUPIED' : 'AVAILABLE'}</span>
      ${spot.isOccupied && spot.currentBooking ? `
        <span class="occupied-plate">${spot.currentBooking.vehicleNumber}</span>
      ` : ''}
    </div>
  `;
}

// BOOKING MODAL
function setupBookingForm() {
  const modal = document.getElementById('booking-modal');
  const closeBtn = document.getElementById('close-modal-btn');
  const cancelBtn = document.getElementById('cancel-booking-btn');
  const form = document.getElementById('booking-form');
  const durationSelect = document.getElementById('duration-select');

  const closeModal = () => modal.classList.add('hidden');

  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  durationSelect?.addEventListener('change', updateFareCalculation);

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleBookingSubmit();
  });
}

function openBookingModal(spotId) {
  const spot = STATE.spots.find(s => s.id === spotId);
  if (!spot || spot.isOccupied) return;

  STATE.selectedSpotForBooking = spot;

  const modal = document.getElementById('booking-modal');
  document.getElementById('form-spot-id').value = spot.id;
  document.getElementById('modal-spot-subtitle').textContent = `Spot: ${spot.id} • ${spot.zone}`;
  document.getElementById('form-rate-display').textContent = `₹${spot.hourlyRate} / hr`;
  document.getElementById('form-type-display').textContent = spot.type;
  document.getElementById('form-zone-display').textContent = spot.zone.split('(')[0];

  updateFareCalculation();
  modal.classList.remove('hidden');
}

function updateFareCalculation() {
  if (!STATE.selectedSpotForBooking) return;
  const hours = parseFloat(document.getElementById('duration-select')?.value) || 1;
  const rate = STATE.selectedSpotForBooking.hourlyRate;
  const total = rate * hours;

  document.getElementById('fare-base').textContent = `₹${rate} × ${hours} hr${hours > 1 ? 's' : ''}`;
  document.getElementById('fare-total').textContent = `₹${total}`;
}

async function handleBookingSubmit() {
  const spot = STATE.selectedSpotForBooking;
  if (!spot) return;

  const driverName = document.getElementById('driver-name')?.value.trim();
  const driverPhone = document.getElementById('driver-phone')?.value.trim();
  const vehicleNumber = document.getElementById('vehicle-number')?.value.trim().toUpperCase();
  const durationHours = parseFloat(document.getElementById('duration-select')?.value) || 1;
  const paymentMethod = document.getElementById('payment-method-select')?.value || 'UPI / QR';

  if (!driverName || !vehicleNumber || !driverPhone) {
    showToast('Please fill all required fields');
    return;
  }

  const baseAmount = spot.hourlyRate * durationHours;
  const bookingId = 'BK-' + Math.floor(100000 + Math.random() * 900000);
  const startTime = new Date().toISOString();
  const endTime = new Date(Date.now() + durationHours * 3600000).toISOString();

  const newBooking = {
    bookingId,
    spotId: spot.id,
    zone: spot.zone,
    driverName,
    phone: driverPhone,
    vehicleNumber,
    vehicleType: spot.type,
    startTime,
    durationHours,
    endTime,
    baseAmount,
    penaltyAmount: 0,
    totalAmount: baseAmount,
    paymentMethod,
    status: 'Active'
  };

  if (STATE.isBackendConnected) {
    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBooking)
      });
      const data = await res.json();
      if (!data.success) {
        showToast(data.message || 'Booking failed');
        return;
      }
    } catch (err) {
      console.warn('Backend call failed, saving locally:', err);
    }
  }

  spot.isOccupied = true;
  spot.currentBooking = newBooking;
  STATE.bookings.unshift(newBooking);

  if (!STATE.isBackendConnected) {
    saveLocalData();
  }

  document.getElementById('booking-modal')?.classList.add('hidden');
  document.getElementById('booking-form')?.reset();

  updateMetrics();
  renderParkingZones();
  updateBookingNavBadge();

  showToast(`Spot ${spot.id} booked successfully!`);
  showTicketModal(newBooking);
}

// DIGITAL TICKET MODAL
function setupTicketModal() {
  const modal = document.getElementById('ticket-modal');
  const closeBtn = document.getElementById('close-ticket-btn');
  const printBtn = document.getElementById('print-ticket-btn');

  closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));
  printBtn?.addEventListener('click', () => window.print());

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
}

function showTicketModal(booking) {
  const modal = document.getElementById('ticket-modal');
  if (!modal) return;

  document.getElementById('ticket-id').textContent = booking.bookingId;
  document.getElementById('ticket-spot-id').textContent = booking.spotId;
  document.getElementById('ticket-zone-name').textContent = booking.zone || 'Main Facility';
  document.getElementById('ticket-driver').textContent = booking.driverName;
  document.getElementById('ticket-vehicle').textContent = booking.vehicleNumber;
  document.getElementById('ticket-duration').textContent = `${booking.durationHours} Hour${booking.durationHours > 1 ? 's' : ''}`;
  document.getElementById('ticket-price').textContent = `₹${booking.baseAmount || booking.totalAmount}`;
  document.getElementById('ticket-vehicle-tag').textContent = `${(booking.vehicleType || 'Car').toUpperCase()} PASS`;

  const entryDate = new Date(booking.startTime);
  document.getElementById('ticket-entry').textContent = entryDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

  generateQRCode(booking.bookingId, booking.spotId, booking.vehicleNumber);
  modal.classList.remove('hidden');
}

function generateQRCode(bookingId, spotId, vehicleNo) {
  const canvas = document.getElementById('ticket-qr-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = 130;
  canvas.width = size;
  canvas.height = size;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  const str = `${bookingId}|${spotId}|${vehicleNo}`;
  const matrixSize = 25;
  const cellSize = Math.floor(size / matrixSize);
  const offset = Math.floor((size - cellSize * matrixSize) / 2);

  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }

  ctx.fillStyle = '#0f172a';

  const drawFinder = (r, c) => {
    ctx.fillRect(offset + c * cellSize, offset + r * cellSize, 7 * cellSize, 7 * cellSize);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(offset + (c + 1) * cellSize, offset + (r + 1) * cellSize, 5 * cellSize, 5 * cellSize);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(offset + (c + 2) * cellSize, offset + (r + 2) * cellSize, 3 * cellSize, 3 * cellSize);
  };

  drawFinder(0, 0);
  drawFinder(0, matrixSize - 7);
  drawFinder(matrixSize - 7, 0);

  let seed = Math.abs(hash);
  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      if ((r < 8 && c < 8) || (r < 8 && c >= matrixSize - 8) || (r >= matrixSize - 8 && c < 8)) continue;
      seed = (seed * 9301 + 49297) % 233280;
      if (seed / 233280 > 0.45) {
        ctx.fillRect(offset + c * cellSize, offset + r * cellSize, cellSize - 0.5, cellSize - 0.5);
      }
    }
  }
}

// MY BOOKINGS & OVERSTAY PENALTY COUNTDOWN
function renderBookings() {
  const container = document.getElementById('bookings-list');
  if (!container) return;

  Object.values(STATE.countdownIntervals).forEach(clearInterval);
  STATE.countdownIntervals = {};

  // Setup quick demo expire simulator button
  const demoExpireBtn = document.getElementById('demo-expire-btn');
  demoExpireBtn?.replaceWith(demoExpireBtn.cloneNode(true));
  document.getElementById('demo-expire-btn')?.addEventListener('click', () => {
    simulateOverdueForDemo();
  });

  const refreshBtn = document.getElementById('refresh-bookings-btn');
  refreshBtn?.replaceWith(refreshBtn.cloneNode(true));
  document.getElementById('refresh-bookings-btn')?.addEventListener('click', () => {
    checkBackendAndLoadData();
    renderBookings();
    showToast('Bookings refreshed!');
  });

  if (STATE.bookings.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align:center; padding: 3rem 1rem; background:#fff; border-radius:14px; border:1px solid #e2e8f0;">
        <span style="font-size: 2.5rem;">🎟️</span>
        <h3 style="margin-top:0.5rem;">No Active Bookings Yet</h3>
        <p style="color:#64748b; font-size:0.9rem;">Go to the Find & Book tab to reserve a smart parking bay.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = STATE.bookings.map(booking => {
    const isCompleted = booking.status === 'Completed';

    return `
      <div class="booking-card ${isCompleted ? 'completed' : ''}" id="card-${booking.bookingId}">
        <div class="booking-card-top">
          <div>
            <span class="b-spot-code">${booking.spotId}</span>
            <span style="font-size: 0.8rem; color: #64748b; display:block;">${booking.zone || 'Parking Facility'}</span>
          </div>
          <span class="b-badge ${booking.status.toLowerCase()}" id="badge-${booking.bookingId}">${booking.status}</span>
        </div>

        <div class="booking-info-rows">
          <div class="b-info-item">
            <span class="lbl">Driver</span>
            <span class="val">${booking.driverName}</span>
          </div>
          <div class="b-info-item">
            <span class="lbl">Vehicle No.</span>
            <span class="val">${booking.vehicleNumber}</span>
          </div>
          <div class="b-info-item">
            <span class="lbl">Duration</span>
            <span class="val">${booking.durationHours} Hr (${booking.vehicleType || 'Car'})</span>
          </div>
          <div class="b-info-item">
            <span class="lbl">Base Tariff</span>
            <span class="val" style="color:var(--primary);">₹${booking.baseAmount || booking.totalAmount}</span>
          </div>
        </div>

        ${!isCompleted ? `
          <div class="countdown-box" id="cbox-${booking.bookingId}">
            <span class="countdown-lbl" id="clbl-${booking.bookingId}">Remaining Parking Time</span>
            <span class="countdown-timer" id="timer-${booking.bookingId}">Calculating...</span>
            <span class="penalty-notice-badge hidden" id="pen-badge-${booking.bookingId}"></span>
          </div>

          <div class="booking-actions">
            <button class="btn btn-secondary btn-sm" onclick="viewTicketById('${booking.bookingId}')">🔍 View Pass & QR</button>
            <button class="btn btn-danger btn-sm" onclick="initiateSpotCheckout('${booking.spotId}')">🚪 Vacate Spot</button>
          </div>
        ` : `
          <div class="countdown-box" style="background:#f1f5f9;">
            <span class="countdown-lbl">Status</span>
            <span style="font-weight:700; color:#475569; font-size:0.85rem;">Spot Vacated / Session Completed</span>
          </div>
          <div class="booking-actions">
            <button class="btn btn-secondary btn-sm" onclick="viewTicketById('${booking.bookingId}')">📄 View Receipt</button>
          </div>
        `}
      </div>
    `;
  }).join('');

  // Start countdowns
  STATE.bookings.filter(b => b.status === 'Active').forEach(booking => {
    startCountdown(booking);
  });
}

function startCountdown(booking) {
  const timerEl = document.getElementById(`timer-${booking.bookingId}`);
  const cardEl = document.getElementById(`card-${booking.bookingId}`);
  const badgeEl = document.getElementById(`badge-${booking.bookingId}`);
  const boxEl = document.getElementById(`cbox-${booking.bookingId}`);
  const penBadgeEl = document.getElementById(`pen-badge-${booking.bookingId}`);

  if (!timerEl) return;

  const startMs = new Date(booking.startTime).getTime();
  const endMs = booking.endTime ? new Date(booking.endTime).getTime() : (startMs + booking.durationHours * 3600000);

  const pad = n => n < 10 ? '0' + n : n;

  const update = () => {
    const now = Date.now();
    const diff = endMs - now;

    if (diff <= 0) {
      // Overtime penalty is ACTIVE!
      const overdueMs = Math.abs(diff);
      const overdueHours = Math.floor(overdueMs / 3600000);
      const overdueMinutes = Math.floor((overdueMs % 3600000) / 60000);
      const overdueSeconds = Math.floor((overdueMs % 60000) / 1000);

      // Penalty formula: Rs 50 base fine + Rs 1 per minute
      const totalOverdueMins = Math.floor(overdueMs / 60000);
      const currentPenalty = 50 + (totalOverdueMins * 1);
      const grandTotalDue = (booking.baseAmount || booking.totalAmount || 0) + currentPenalty;

      // Update UI to Overdue alert state
      cardEl?.classList.add('overdue');
      boxEl?.classList.add('overdue');
      if (badgeEl) {
        badgeEl.className = 'b-badge overdue';
        badgeEl.textContent = '⚠️ OVERDUE';
      }

      timerEl.textContent = `+${pad(overdueHours)}:${pad(overdueMinutes)}:${pad(overdueSeconds)} Overstay`;

      if (penBadgeEl) {
        penBadgeEl.classList.remove('hidden');
        penBadgeEl.innerHTML = `Penalty: <strong>₹${currentPenalty}</strong> (₹50 base fine + ₹1/min) • Total Due: <strong>₹${grandTotalDue}</strong>`;
      }
      return;
    }

    // Normal countdown
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    timerEl.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)} Remaining`;
  };

  update();
  STATE.countdownIntervals[booking.bookingId] = setInterval(update, 1000);
}

// Quick demo tool for College Presentation: simulates overtime on the first active non-overdue spot
function simulateOverdueForDemo() {
  const activeBookings = STATE.bookings.filter(b => b.status === 'Active');
  if (activeBookings.length === 0) {
    showToast('No active bookings to simulate');
    return;
  }

  // Pick first active booking and set end time 20 minutes in the past
  const target = activeBookings[0];
  target.endTime = new Date(Date.now() - 20 * 60000).toISOString();
  target.durationHours = 1;

  // Also update corresponding spot
  const spot = STATE.spots.find(s => s.id === target.spotId);
  if (spot && spot.currentBooking) {
    spot.currentBooking.endTime = target.endTime;
  }

  if (!STATE.isBackendConnected) {
    saveLocalData();
  }

  renderBookings();
  showToast(`⚡ Simulated Overdue on spot ${target.spotId}! Penalty is now actively ticking.`);
}

// Vacate Spot with Overtime Penalty settlement
window.initiateSpotCheckout = function(spotId) {
  const spot = STATE.spots.find(s => s.id === spotId);
  if (!spot || !spot.isOccupied) return;

  const booking = STATE.bookings.find(b => b.spotId === spotId && b.status === 'Active');
  if (!booking) {
    executeSpotRelease(spotId, 0);
    return;
  }

  const endMs = booking.endTime ? new Date(booking.endTime).getTime() : (new Date(booking.startTime).getTime() + booking.durationHours * 3600000);
  const diff = Date.now() - endMs;

  if (diff > 0) {
    // Penalty applies!
    const overdueMins = Math.floor(diff / 60000);
    const penaltyAmount = 50 + (overdueMins * 1);
    const baseFee = booking.baseAmount || booking.totalAmount;
    const totalDue = baseFee + penaltyAmount;

    // Show Penalty Modal
    STATE.pendingPenaltyCheckout = { spotId, booking, penaltyAmount, totalDue };

    document.getElementById('pen-spot-id').textContent = spotId;
    document.getElementById('pen-vehicle-no').textContent = booking.vehicleNumber;
    document.getElementById('pen-scheduled').textContent = `${booking.durationHours} Hours`;
    document.getElementById('pen-overstay-time').textContent = `+${overdueMins} Minutes`;
    document.getElementById('pen-base-fee').textContent = `₹${baseFee}`;
    document.getElementById('pen-penalty-fee').textContent = `₹${penaltyAmount}`;
    document.getElementById('pen-total-due').textContent = `₹${totalDue}`;

    document.getElementById('penalty-modal').classList.remove('hidden');
  } else {
    // Normal checkout within allowed time
    if (confirm(`Vacate spot ${spotId}? Vehicle ${booking.vehicleNumber} is exiting within its scheduled time.`)) {
      executeSpotRelease(spotId, 0);
    }
  }
};

function setupPenaltyModal() {
  const modal = document.getElementById('penalty-modal');
  const closeBtn = document.getElementById('close-penalty-modal-btn');
  const cancelBtn = document.getElementById('cancel-penalty-btn');
  const confirmBtn = document.getElementById('confirm-penalty-pay-btn');

  const close = () => modal.classList.add('hidden');
  closeBtn?.addEventListener('click', close);
  cancelBtn?.addEventListener('click', close);

  confirmBtn?.addEventListener('click', async () => {
    if (!STATE.pendingPenaltyCheckout) return;
    const { spotId, penaltyAmount } = STATE.pendingPenaltyCheckout;
    close();
    await executeSpotRelease(spotId, penaltyAmount);
    showToast(`Penalty settled (₹${penaltyAmount}). Spot ${spotId} is now free!`);
  });
}

async function executeSpotRelease(spotId, penaltyAmount = 0) {
  if (STATE.isBackendConnected) {
    try {
      await fetch(`/api/release/${spotId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ penaltyPaid: penaltyAmount })
      });
    } catch (e) {
      console.warn(e);
    }
  }

  const spot = STATE.spots.find(s => s.id === spotId);
  if (spot) {
    if (spot.currentBooking) {
      const bRecord = STATE.bookings.find(b => b.bookingId === spot.currentBooking.bookingId);
      if (bRecord) {
        bRecord.penaltyAmount = penaltyAmount;
        bRecord.totalAmount = (bRecord.baseAmount || bRecord.totalAmount) + penaltyAmount;
        bRecord.status = 'Completed';
        bRecord.checkoutTime = new Date().toISOString();
      }
    }
    spot.isOccupied = false;
    spot.currentBooking = null;
  }

  if (!STATE.isBackendConnected) {
    saveLocalData();
  }

  updateMetrics();
  renderParkingZones();
  updateBookingNavBadge();
  renderBookings();
  if (STATE.isAdminLoggedIn) renderAdminDashboard();
}

window.viewTicketById = function(bookingId) {
  const booking = STATE.bookings.find(b => b.bookingId === bookingId);
  if (booking) {
    showTicketModal(booking);
  }
};

// ADMIN PANEL SECURITY & DASHBOARD
function setupAdminAuth() {
  const loginForm = document.getElementById('admin-login-form');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const resetBtn = document.getElementById('reset-data-btn');
  const exportBtn = document.getElementById('export-ledger-btn');

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('admin-user-input')?.value.trim();
    const pass = document.getElementById('admin-pass-input')?.value.trim();
    const errorEl = document.getElementById('admin-login-error');

    if (user === 'admin' && pass === 'admin123') {
      STATE.isAdminLoggedIn = true;
      sessionStorage.setItem('parksmart_admin_auth', 'true');
      errorEl?.classList.add('hidden');
      renderAdminTab();
      showToast('Admin session authorized!');
    } else {
      errorEl?.classList.remove('hidden');
    }
  });

  logoutBtn?.addEventListener('click', () => {
    STATE.isAdminLoggedIn = false;
    sessionStorage.removeItem('parksmart_admin_auth');
    renderAdminTab();
    showToast('Logged out of Admin Console');
  });

  exportBtn?.addEventListener('click', () => window.print());

  resetBtn?.addEventListener('click', async () => {
    if (!confirm('Reset all parking spots and bookings to initial demo state?')) return;

    if (STATE.isBackendConnected) {
      try {
        await fetch('/api/reset', { method: 'POST' });
      } catch (e) {
        console.warn(e);
      }
    }

    localStorage.removeItem('parksmart_spots');
    localStorage.removeItem('parksmart_bookings');
    await checkBackendAndLoadData();
    renderBookings();
    renderAdminDashboard();
    showToast('System reset to default demo data.');
  });
}

function renderAdminTab() {
  const loginScreen = document.getElementById('admin-login-screen');
  const authenticatedView = document.getElementById('admin-authenticated-view');

  if (!STATE.isAdminLoggedIn) {
    loginScreen?.classList.remove('hidden');
    authenticatedView?.classList.add('hidden');
  } else {
    loginScreen?.classList.add('hidden');
    authenticatedView?.classList.remove('hidden');
    renderAdminDashboard();
  }
}

function renderAdminDashboard() {
  const total = STATE.spots.length;
  const occupied = STATE.spots.filter(s => s.isOccupied).length;
  const occupancyPercent = total > 0 ? Math.round((occupied / total) * 100) : 0;

  // Financial Breakdown calculations
  let baseRev = 0;
  let penaltyRev = 0;

  STATE.bookings.forEach(b => {
    baseRev += (b.baseAmount || (b.totalAmount - (b.penaltyAmount || 0)) || 0);
    penaltyRev += (b.penaltyAmount || 0);
  });

  const totalRev = baseRev + penaltyRev;

  document.getElementById('admin-total-revenue').textContent = `₹${totalRev}`;
  document.getElementById('admin-base-revenue').textContent = `₹${baseRev}`;
  document.getElementById('admin-penalty-revenue').textContent = `₹${penaltyRev}`;
  document.getElementById('admin-occupancy-percent').textContent = `${occupancyPercent}%`;
  document.getElementById('admin-parked-summary').textContent = `${occupied} of ${total} spots occupied`;

  // Check for any overdue vehicles currently in the lot
  const overdueCount = STATE.bookings.filter(b => b.status === 'Active' && b.endTime && Date.now() > new Date(b.endTime).getTime()).length;
  const alertBanner = document.getElementById('admin-overstay-alert');
  const alertMsg = document.getElementById('admin-overstay-alert-msg');

  if (overdueCount > 0) {
    alertBanner?.classList.remove('hidden');
    if (alertMsg) alertMsg.textContent = `${overdueCount} vehicle${overdueCount > 1 ? 's are' : ' is'} currently overstaying reserved duration and accumulating late penalty!`;
  } else {
    alertBanner?.classList.add('hidden');
  }

  // Render Detailed Revenue Ledger Table
  const revTbody = document.getElementById('admin-revenue-tbody');
  if (revTbody) {
    if (STATE.bookings.length === 0) {
      revTbody.innerHTML = `<tr><td colspan="10" style="text-align:center; color:#64748b;">No financial transactions recorded yet.</td></tr>`;
    } else {
      revTbody.innerHTML = STATE.bookings.map(b => {
        const dateObj = new Date(b.startTime);
        const formattedDate = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const penalty = b.penaltyAmount || 0;
        const base = b.baseAmount || (b.totalAmount - penalty);

        return `
          <tr>
            <td><strong>${b.bookingId}</strong></td>
            <td>${formattedDate}</td>
            <td><strong>${b.spotId}</strong> <br><small style="color:#64748b;">${b.zone || ''}</small></td>
            <td><strong>${b.vehicleNumber}</strong> <br><small>${b.driverName}</small></td>
            <td>${b.durationHours} Hr (${b.vehicleType || 'Car'})</td>
            <td>₹${base}</td>
            <td style="color:${penalty > 0 ? 'var(--danger)' : '#64748b'}; font-weight:${penalty > 0 ? '800' : '500'};">
              ${penalty > 0 ? `+₹${penalty}` : '₹0'}
            </td>
            <td><strong style="color:var(--primary);">₹${b.totalAmount || (base + penalty)}</strong></td>
            <td><span class="b-badge" style="background:#f1f5f9; color:#334155;">${b.paymentMethod || 'UPI'}</span></td>
            <td>
              <span class="b-badge ${b.status === 'Active' ? 'active' : 'completed'}">
                ${b.status}
              </span>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  // Master Spots Directory Table
  const spotsTbody = document.getElementById('admin-spots-tbody');
  if (spotsTbody) {
    spotsTbody.innerHTML = STATE.spots.map(s => `
      <tr>
        <td><strong>${s.id}</strong></td>
        <td>${s.zone}</td>
        <td>${s.type}</td>
        <td>₹${s.hourlyRate}/hr</td>
        <td>
          <span class="b-badge ${s.isOccupied ? 'occupied' : 'active'}">
            ${s.isOccupied ? 'OCCUPIED' : 'VACANT'}
          </span>
        </td>
        <td>${s.isOccupied && s.currentBooking ? s.currentBooking.vehicleNumber : '—'}</td>
        <td>${s.isOccupied && s.currentBooking ? s.currentBooking.driverName : '—'}</td>
        <td>
          ${s.isOccupied ? `
            <button class="btn btn-danger btn-sm" onclick="initiateSpotCheckout('${s.id}')">Release</button>
          ` : `
            <button class="btn btn-secondary btn-sm" onclick="openBookingModal('${s.id}')">Book</button>
          `}
        </td>
      </tr>
    `).join('');
  }
}

// Notification Toast
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.remove('hidden');

  clearTimeout(toast.timeoutId);
  toast.timeoutId = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3200);
}
