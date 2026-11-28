@echo off
echo ===================================================
echo   🚗 Smart Parking Spot Finder & Booking System
echo   Starting Node.js / Express Server...
echo ===================================================
echo.

:: Open the browser after 2 seconds
start "" http://localhost:3000

:: Start the server
node server.js

pause
