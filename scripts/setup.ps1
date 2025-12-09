# ARC App Setup Script (PowerShell)
# This script helps you set up the development environment

$ErrorActionPreference = "Stop"

Write-Host "🎨 ARC App Setup Script" -ForegroundColor Cyan
Write-Host "=======================" -ForegroundColor Cyan
Write-Host ""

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

function Print-Info {
    param([string]$message)
    Write-Host "ℹ $message" -ForegroundColor Blue
}

# Check Node.js
Write-Host "Checking prerequisites..."
try {
    $nodeVersion = node -v
    $nodeVersionNumber = [int]($nodeVersion -replace 'v|\..*', '')
    if ($nodeVersionNumber -lt 18) {
        Print-Warning "Node.js version is less than 18. Recommended: v18 or higher"
    } else {
        Print-Success "Node.js $nodeVersion is installed"
    }
} catch {
    Print-Error "Node.js is not installed"
    Write-Host "Please install Node.js from https://nodejs.org/"
    exit 1
}

# Check npm
try {
    $npmVersion = npm -v
    Print-Success "npm $npmVersion is installed"
} catch {
    Print-Error "npm is not installed"
    exit 1
}

# Install dependencies
Write-Host ""
Write-Host "Installing dependencies..."
try {
    npm install | Out-Null
    Print-Success "Dependencies installed successfully"
} catch {
    Print-Error "Failed to install dependencies"
    exit 1
}

# Check for Expo CLI
Write-Host ""
Write-Host "Checking Expo CLI..."
try {
    $null = Get-Command expo -ErrorAction Stop
    Print-Success "Expo CLI is installed"
} catch {
    Print-Warning "Expo CLI is not installed globally"
    $response = Read-Host "Would you like to install it now? (y/n)"
    if ($response -eq "y" -or $response -eq "Y") {
        npm install -g expo-cli
        Print-Success "Expo CLI installed"
    } else {
        Print-Info "You can install it later with: npm install -g expo-cli"
    }
}

# Check for EAS CLI
Write-Host ""
Write-Host "Checking EAS CLI..."
try {
    $null = Get-Command eas -ErrorAction Stop
    Print-Success "EAS CLI is installed"
} catch {
    Print-Warning "EAS CLI is not installed globally"
    $response = Read-Host "Would you like to install it now? (y/n)"
    if ($response -eq "y" -or $response -eq "Y") {
        npm install -g eas-cli
        Print-Success "EAS CLI installed"
    } else {
        Print-Info "You can install it later with: npm install -g eas-cli"
    }
}

# Check .env file
Write-Host ""
Write-Host "Checking environment configuration..."
if (Test-Path ".env") {
    Print-Success ".env file exists"
} else {
    Print-Warning ".env file not found"
    if (Test-Path ".env.example") {
        $response = Read-Host "Would you like to copy .env.example to .env? (y/n)"
        if ($response -eq "y" -or $response -eq "Y") {
            Copy-Item ".env.example" ".env"
            Print-Success ".env file created from .env.example"
            Print-Warning "Please update .env with your actual API keys"
        }
    }
}

# Check if EAS is configured
Write-Host ""
Write-Host "Checking EAS configuration..."
try {
    $null = Get-Command eas -ErrorAction Stop
    try {
        $username = eas whoami 2>&1
        Print-Success "You are logged in to EAS as: $username"
    } catch {
        Print-Warning "You are not logged in to EAS"
        $response = Read-Host "Would you like to login now? (y/n)"
        if ($response -eq "y" -or $response -eq "Y") {
            eas login
        } else {
            Print-Info "You can login later with: eas login"
        }
    }
} catch {
    Print-Info "Install EAS CLI to use build features"
}

# Platform-specific checks
Write-Host ""
Write-Host "Checking platform-specific requirements..."

# Check for Android SDK
try {
    $null = Get-Command adb -ErrorAction Stop
    Print-Success "Android SDK is installed (adb found)"
} catch {
    Print-Warning "Android SDK not found in PATH"
    Print-Info "Install Android Studio and configure SDK"
}

# Summary
Write-Host ""
Write-Host "================================"
Write-Host "Setup Summary" -ForegroundColor Cyan
Write-Host "================================"
Print-Success "✓ Node.js and npm are ready"
Print-Success "✓ Project dependencies installed"

Write-Host ""
Write-Host "Next Steps:"
Write-Host "1. Update .env with your API keys (if not already done)"
Write-Host "2. Login to EAS: eas login"
Write-Host "3. Configure EAS build: eas build:configure"
Write-Host "4. Start development: npm start"
Write-Host ""
Print-Info "For detailed instructions, see SETUP.md"
Write-Host ""
Print-Success "Setup complete! Happy coding! 🚀"
