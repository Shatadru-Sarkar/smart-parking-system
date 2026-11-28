# ParkSmart: Smart Parking Spot Finder & Booking System

An intelligent web application that automates parking bay discovery, reservation, digital ticket issuance, real-time overstay penalty enforcement, and facility financial management.

---

## 📸 Interface Preview

### 1. Spot Finder & Visual 2D Grid
Drivers can view parking slots across multiple floors and zones with real-time availability.
![Spot Finder](screenshots/01_spot_finder_grid.png)

### 2. Spot Reservation & Live Tariff Calculation
Drivers select duration and view automatic fare computation before confirming.
![Booking Modal](screenshots/02_spot_reservation_modal.png)

### 3. Digital Parking Pass with Scannable QR Code
Generates a digital ticket with entry timestamps, vehicle details, and gate QR code.
![Digital Ticket](screenshots/03_digital_parking_pass_qr.png)

### 4. Active Bookings & Overstay Warning
Real-time countdown timer. If parking duration is exceeded, an overdue penalty is computed.
![Active Bookings](screenshots/04_my_active_bookings_overstay.png)

### 5. Overtime Penalty Settlement
Vehicles overstaying their reservation settle late fines at the exit gate.
![Penalty Settlement](screenshots/05_overstay_penalty_checkout.png)

### 6. Secured Administrator Login
Access-restricted portal for facility supervisors and parking operators.
![Admin Login](screenshots/06_admin_login.png)

### 7. Facility Financial Revenue Ledger
Detailed transaction logs showing when and how every rupee was generated.
![Admin Financial Ledger](screenshots/07_admin_financial_ledger.png)

---

## 🌟 Key Features

- **Interactive 2D Parking Bay Map:** 28 slots categorized into Ground Floor, Basement 1, and EV Fast Charging.
- **Dynamic Search & Filtering:** Filter slots by vehicle type (Car, Bike, EV) and availability status.
- **Client-Side QR Code Engine:** Uses HTML5 Canvas to generate gate passes without third-party dependencies.
- **Overtime Penalty Enforcement:** Automatically computes overtime fines (`₹50 base fine + ₹1/minute`) when parking limits expire.
- **Secured Admin Workspace:** Dedicated administrative dashboard protected by credential login (`admin` / `admin123`).
- **Financial Ledger & Analytics:** Real-time metrics tracking occupancy rate, base booking income, and penalty revenue.

---

## 🛠️ Technology Architecture

- **Frontend:** HTML5, CSS3 (Responsive Grid/Flexbox), Vanilla JavaScript (ES6+ DOM API).
- **Backend:** Node.js runtime with Express.js RESTful routing.
- **Data Persistence:** JSON File Database with MongoDB-compatible schema design.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18 or higher) installed on your system.

### Installation & Launch

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/smart-parking-system.git
   cd smart-parking-system
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local server:**
   ```bash
   node server.js
   ```
   Open your browser and navigate to: `http://localhost:3000`

4. **Standalone Offline Mode (Zero Setup):**
   Simply open `index.html` directly in any web browser.

---

## 📑 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/spots` | Retrieve all 28 slots and their current occupancy |
| `POST` | `/api/book` | Reserve an available slot and create a booking |
| `POST` | `/api/release/:id` | Vacate a spot and record gate settlement |
| `GET` | `/api/bookings` | Fetch all active and completed reservation records |
| `GET` | `/api/stats` | Retrieve occupancy analytics and financial summaries |
| `POST` | `/api/admin/login` | Authenticate facility manager session |
| `POST` | `/api/reset` | Reset demo data to initial factory state |
