# ParkSmart: User Manual & Operator Guide

This manual explains how to operate the Smart Parking Spot Finder & Booking System as both a driver and a facility administrator.

---

## Part 1: Driver User Guide

### 1. Locating Available Slots
1. Navigate to the **Find & Book** tab.
2. Review the top status counters for real-time counts of available and occupied spaces.
3. Use the filter dropdowns:
   - **Zone / Floor:** Switch between Ground Floor, Basement 1, and EV Charging Area.
   - **Vehicle Type:** Filter by Car (₹40/hr), Bike (₹20/hr), or EV Car (₹60/hr).
   - **Status:** View available bays only.
4. Green parking bays indicate available spots. Click on any green spot to open the reservation window.

### 2. Booking a Parking Spot
1. Enter your full name, 10-digit mobile number, and vehicle registration number (e.g. `DL-01-AB-1234`).
2. Select your planned duration of stay (1 to 8 hours).
3. The system will display the calculated tariff based on duration and vehicle category.
4. Choose your payment method (UPI / Fastag / Card / Cash) and click **Confirm & Book Spot**.

### 3. Using the Digital Parking Pass
1. A digital pass will appear immediately after booking.
2. The pass contains:
   - Unique Booking Reference ID
   - Assigned Slot Code and Floor Zone
   - Entry timestamp and duration
   - High-contrast 2D QR Code
3. Click **Print Ticket / Save PDF** to print a hard copy or save as a digital receipt.
4. Scan the QR code at the facility barrier gate to gain entry.

### 4. Monitoring Stay & Overstay Penalties
1. Navigate to the **My Bookings** tab to view your active reservation.
2. A live countdown timer tracks remaining parking time.
3. **Important:** Ensure you exit before the timer reaches `00:00:00`.
4. If your vehicle stays past the allotted time:
   - The card will display an **OVERDUE** badge.
   - An overstay penalty will begin accruing at **₹50 flat base fine + ₹1 per minute**.
5. When ready to exit, click **Vacate Spot** to finalize checkout.

---

## Part 2: Facility Administrator Guide

### 1. Logging In to the Admin Panel
1. Click the **Admin Panel** tab in the top navigation bar.
2. Enter the administrator credentials:
   - **Username:** `admin`
   - **Password:** `admin123`
3. Click **Login to Admin Console**.

### 2. Monitoring Occupancy & Revenue
- **Total Revenue Collected:** Combines base booking tariffs and penalty fees.
- **Base Tariff Revenue:** Scheduled booking income.
- **Overstay Penalties:** Late exit enforcement revenue.
- **Facility Utilization:** Real-time occupancy percentage.

### 3. Detailed Financial Ledger
- The **Revenue Ledger Table** itemizes every transaction:
  - Booking ID
  - Date & Timestamp
  - Slot ID & Floor Zone
  - Vehicle Registration & Driver Name
  - Duration & Base Tariff
  - Overtime Penalty (highlighted in red if incurred)
  - Total Fee & Payment Method
  - Session Status (Active or Completed)
- Click **Print Ledger** to export an audit-ready financial summary.

### 4. Manual Slot Overrides
1. In the **Master Parking Spots Directory**, operators can view all 28 physical spots.
2. Click **Release** on any occupied spot to manually vacate it.
3. Use the **Reset Demo Data** button to restore the default dataset for testing or demonstrations.
