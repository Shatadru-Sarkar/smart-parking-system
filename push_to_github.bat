@echo off
setlocal enabledelayedexpansion

echo =========================================================
echo   ParkSmart - Push Project to GitHub
echo =========================================================
echo.

:: Detect git executable
set "GIT_CMD=git"
where git >nul 2>nul
if %errorlevel% neq 0 (
    if exist "C:\flutter_windows_3.47.1-stable\flutter\bin\mingit\cmd\git.exe" (
        set "GIT_CMD=C:\flutter_windows_3.47.1-stable\flutter\bin\mingit\cmd\git.exe"
    ) else (
        echo [ERROR] Git is not installed or not found on PATH.
        echo Please install Git for Windows from https://git-scm.com/
        pause
        exit /b 1
    )
)

echo [1/4] Checking Git repository initialization...
if not exist ".git" (
    echo Initializing new Git repository...
    "%GIT_CMD%" init
    "%GIT_CMD%" branch -M main
) else (
    echo Git repository already initialized.
)

echo.
echo [2/4] Staging project files...
"%GIT_CMD%" add .

echo.
echo [3/4] Creating commit...
"%GIT_CMD%" commit -m "feat: complete Smart Parking Spot Finder & Booking System with admin security and penalty engine"

echo.
echo [4/4] Remote Configuration
echo.
echo Please create a new empty repository on GitHub (https://github.com/new).
echo Then paste the repository URL below.
echo Example: https://github.com/your-username/smart-parking-system.git
echo.
set /p REPO_URL="Enter your GitHub Repository URL: "

if "%REPO_URL%"=="" (
    echo.
    echo No URL entered. All files are committed locally.
    echo You can push later using:
    echo   git remote add origin YOUR_URL
    echo   git push -u origin main
    pause
    exit /b 0
)

"%GIT_CMD%" remote remove origin >nul 2>nul
"%GIT_CMD%" remote add origin %REPO_URL%

echo.
echo Pushing project to GitHub main branch...
"%GIT_CMD%" push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo =========================================================
    echo   SUCCESS! Your project is now live on GitHub!
    echo =========================================================
) else (
    echo.
    echo [NOTE] If this is your first time pushing, Git may ask you
    echo to sign in with your GitHub account in a browser window.
)

pause
