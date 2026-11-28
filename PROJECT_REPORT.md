# 🚗 Smart Parking Spot Finder & Booking System
### Academic Web Development Project Report & Submission Guide

---

## 1. Project Overview & Abstract
Urban population growth and increased vehicle ownership have made finding parking spots in commercial complexes, tech parks, hospitals, and universities a major daily struggle. Drivers waste an average of 15–20 minutes circling blocks, causing severe traffic congestion, excessive fuel consumption, and environmental pollution.

**ParkSmart (Smart Parking Spot Finder & Booking System)** is an intelligent web-based solution that digitizes parking slot discovery, reservation, and facility operations. Drivers can view real-time slot availability across multiple floors/zones (Ground Floor, Basement, EV Fast Charging, Two-Wheelers), reserve a spot in advance, receive a digital scannable QR ticket, and monitor remaining time. Facility operators have a secured administrative portal to manage lots, inspect detailed revenue ledgers, and enforce automated overstay penalties for vehicles exceeding their booked duration.

---

## 2. Technologies Used

| Layer | Technology | Role & Purpose |
| :--- | :--- | :--- |
| **Frontend** | **HTML5** | Semantic structure, accessible form controls, modal popups, and tabbed view navigation. |
| **Styling** | **CSS3** | Modern responsive grid & flexbox layout, color-coded parking slots, glassmorphism UI, and print-optimized ticket styling. |
| **Client-Side Logic**| **JavaScript (ES6+)** | Dynamic DOM rendering, live filtering, price calculation, real-time timer countdown, overstay penalty calculation, and QR code canvas rendering. |
| **Backend (MEAN)** | **Node.js & Express.js** | High-performance asynchronous REST API server handling parking spot state, reservations, admin authentication, and financial statistics. |
| **Database** | **JSON Datastore / MongoDB** | Atomic slot status tracking, booking history storage, and customer transaction logs. |

---

## 3. Key System Features

1. **Interactive 2D Parking Bay Layout:**
   - Visual representation of parking bays categorized by vehicle type: 🚗 Standard Car, 🏍️ Two-Wheeler (Bike), ⚡ Electric Vehicle (EV) with Fast Charger.
   - Clear visual indicators: **Green** for Available, **Red** for Occupied.

2. **Real-Time Search & Filtering:**
   - Filter parking slots by Zone/Floor (Ground Floor, Basement 1, EV Zone).
   - Filter by Vehicle Type (Car, Bike, EV Car).
   - Real-time search bar to locate specific spot IDs (e.g., `A-01`, `B-03`, `EV-01`).

3. **Digital Parking Pass with Scannable QR Code:**
   - Automatically generates a professional digital parking pass upon booking.
   - Includes unique Booking Reference ID, Spot Code, Timestamp, Tariff, and **Scannable QR Code** (rendered via HTML5 canvas).
   - One-click **"Print Ticket / Save PDF"** button with automated print styling.

4. **Automated Overtime / Overstay Penalty System:**
   - Every booking tracks scheduled entry and expiration time.
   - If a driver fails to return and vacate their vehicle before the booked duration ends:
     - The booking card triggers an animated **"⚠️ OVERDUE"** warning badge.
     - An overtime timer tracks elapsed overstay minutes.
     - A dynamic penalty fee is calculated (**₹50 flat base fine + ₹1/minute**).
     - When clicking "Vacate Spot", an itemized **Penalty Checkout Settlement Modal** opens showing scheduled duration vs overstay duration and the total fee required to clear the exit barrier.

5. **Secured Facility Administrator Panel:**
   - Protected by credential authentication:
     - **Admin Username:** `admin`
     - **Admin Password:** `admin123`
   - Complete privacy: **Public users cannot see total revenue**.
   - Admin-only financial dashboard showing:
     - Total Revenue Collected (₹)
     - Base Scheduled Tariff Revenue (₹)
     - Overstay Penalty Revenue Collected (₹)
     - Current utilization percentage and active overstay vehicle alerts.
   - **Detailed Revenue Ledger Table**: Itemized transactions documenting when and how every rupee was generated (Booking ID, Date & Time, Spot & Zone, Vehicle Reg, Driver Name, Base Tariff, Overtime Penalty, and Payment Method).

---

## 4. REST API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/spots` | Retrieves all parking spots and their live occupancy status. |
| `POST` | `/api/book` | Reserves an available parking spot and creates a booking record. |
| `POST` | `/api/release/:id` | Releases/vacates a spot, settling any overtime penalty fees. |
| `GET` | `/api/bookings` | Fetches all active and completed reservation records. |
| `GET` | `/api/stats` | Returns total spots, occupancy rate, and detailed financial ledger (Admin only). |
| `POST` | `/api/admin/login` | Authenticates administrator credentials (`admin` / `admin123`). |
| `POST` | `/api/reset` | Resets the system back to the default demo state. |

---

## 5. How to Run the Project (For Evaluation)

### Method 1: Running with the Node.js / Express Server
1. Double-click `start.bat`.
2. The terminal will start the server and automatically launch `http://localhost:3000` in your browser.
3. You will see **"Node/Express API Active"** in the top right corner.

### Method 2: Offline One-Click Method (No Setup Needed)
1. Double-click `open_without_server.bat` (or open `index.html` in your browser).
2. All features (including overstay penalty calculation and admin panel) work seamlessly.

---

## 6. Viva / Oral Examination Q&A

### Q1: How does the overtime penalty mechanism work?
> **Answer:** When a booking is confirmed, the system stores an `endTime` timestamp (`startTime + durationHours * 3600000`). If the vehicle is not vacated before `endTime`, the system automatically detects the overstay condition (`now > endTime`), computes the exact overdue minutes, and applies an automated penalty formula (₹50 base fine + ₹1 per overdue minute), requiring payment settlement before vacating.

### Q2: How did you implement security for the Admin Panel?
> **Answer:** The administrative console is restricted behind an authentication gate. The user interface conditionally renders a secure login form requiring validated admin credentials (`admin` / `admin123`). Financial revenue metrics and detailed transaction ledgers are shielded from regular users.

### Q3: How is data consistency maintained between spots and bookings?
> **Answer:** We implemented atomic synchronization: every slot with `isOccupied: true` maps directly to an active booking entity containing vehicle registration, driver details, and timing timestamps, ensuring 100% data consistency.
