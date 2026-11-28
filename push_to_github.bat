@echo off
setlocal enabledelayedexpansion

echo =========================================================
echo   ParkSmart - Pushing to GitHub (Shatadru-Sarkar)
echo =========================================================
echo.

set "GIT_CMD=git"
where git >nul 2>nul
if %errorlevel% neq 0 (
    if exist "C:\flutter_windows_3.47.1-stable\flutter\bin\mingit\cmd\git.exe" (
        set "GIT_CMD=C:\flutter_windows_3.47.1-stable\flutter\bin\mingit\cmd\git.exe"
    )
)

echo [1/3] Staging all files and screenshots...
"%GIT_CMD%" add .

echo [2/3] Checking commit...
"%GIT_CMD%" commit -m "feat: complete Smart Parking Spot Finder & Booking System" >nul 2>nul

echo [3/3] Pushing to https://github.com/Shatadru-Sarkar/smart-parking-system.git ...
echo.
"%GIT_CMD%" push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo =========================================================
    echo   SUCCESS! Your project is now live on GitHub!
    echo   View it at: https://github.com/Shatadru-Sarkar/smart-parking-system
    echo =========================================================
) else (
    echo.
    echo =========================================================
    echo   NOTE: A browser popup or Windows prompt may appear
    echo   asking you to sign in to GitHub to authorize the push.
    echo   Sign in and the upload will complete!
    echo =========================================================
)

pause
