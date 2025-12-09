# ARC App Build Script (PowerShell)
# This script helps you build the app for iOS and Android

$ErrorActionPreference = "Stop"

Write-Host "🎨 ARC App Build Script" -ForegroundColor Cyan
Write-Host "=======================" -ForegroundColor Cyan
Write-Host ""

# Function to print colored output
function Print-Success {
    param([string]$message)
    Write-Host "✓ $message" -ForegroundColor Green
}

function Print-Error {
    param([string]$message)
    Write-Host "✗ $message" -ForegroundColor Red
}

function Print-Warning {
    param([string]$message)
    Write-Host "⚠ $message" -ForegroundColor Yellow
}

# Check if EAS CLI is installed
try {
    $null = Get-Command eas -ErrorAction Stop
    Print-Success "EAS CLI is installed"
} catch {
    Print-Error "EAS CLI is not installed"
    Write-Host "Please install it with: npm install -g eas-cli"
    exit 1
}

# Check if user is logged in
try {
    $null = eas whoami 2>&1
    Print-Success "You are logged in to EAS"
} catch {
    Print-Warning "You are not logged in to EAS"
    Write-Host "Please log in with: eas login"
    exit 1
}

# Show menu
Write-Host ""
Write-Host "Select build type:"
Write-Host "1. Development (iOS Simulator + Android APK)"
Write-Host "2. Preview (TestFlight + Android APK)"
Write-Host "3. Production (App Store + Play Store)"
Write-Host "4. iOS Only (Development)"
Write-Host "5. iOS Only (Preview)"
Write-Host "6. iOS Only (Production)"
Write-Host "7. Android Only (Development)"
Write-Host "8. Android Only (Preview)"
Write-Host "9. Android Only (Production)"
Write-Host "0. Exit"
Write-Host ""

$choice = Read-Host "Enter your choice [0-9]"

switch ($choice) {
    "1" {
        Write-Host ""
        Print-Warning "Building development version for both platforms..."
        eas build --platform all --profile development
    }
    "2" {
        Write-Host ""
        Print-Warning "Building preview version for both platforms..."
        eas build --platform all --profile preview
    }
    "3" {
        Write-Host ""
        Print-Warning "Building production version for both platforms..."
        eas build --platform all --profile production
    }
    "4" {
        Write-Host ""
        Print-Warning "Building iOS development version..."
        eas build --platform ios --profile development
    }
    "5" {
        Write-Host ""
        Print-Warning "Building iOS preview version..."
        eas build --platform ios --profile preview
    }
    "6" {
        Write-Host ""
        Print-Warning "Building iOS production version..."
        eas build --platform ios --profile production
    }
    "7" {
        Write-Host ""
        Print-Warning "Building Android development version..."
        eas build --platform android --profile development
    }
    "8" {
        Write-Host ""
        Print-Warning "Building Android preview version..."
        eas build --platform android --profile preview
    }
    "9" {
        Write-Host ""
        Print-Warning "Building Android production version..."
        eas build --platform android --profile production
    }
    "0" {
        Write-Host "Exiting..."
        exit 0
    }
    default {
        Print-Error "Invalid choice"
        exit 1
    }
}

Write-Host ""
Print-Success "Build started! Check EAS dashboard for progress:"
$username = eas whoami
Write-Host "https://expo.dev/accounts/$username/projects"
Write-Host ""
Print-Warning "You can also check build status with: eas build:list"
