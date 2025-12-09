#!/bin/bash

# ARC App Build Script
# This script helps you build the app for iOS and Android

set -e

echo "🎨 ARC App Build Script"
echo "======================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Check if EAS CLI is installed
if ! command -v eas &> /dev/null; then
    print_error "EAS CLI is not installed"
    echo "Please install it with: npm install -g eas-cli"
    exit 1
fi

print_success "EAS CLI is installed"

# Check if user is logged in
if ! eas whoami &> /dev/null; then
    print_warning "You are not logged in to EAS"
    echo "Please log in with: eas login"
    exit 1
fi

print_success "You are logged in to EAS"

# Show menu
echo ""
echo "Select build type:"
echo "1. Development (iOS Simulator + Android APK)"
echo "2. Preview (TestFlight + Android APK)"
echo "3. Production (App Store + Play Store)"
echo "4. iOS Only (Development)"
echo "5. iOS Only (Preview)"
echo "6. iOS Only (Production)"
echo "7. Android Only (Development)"
echo "8. Android Only (Preview)"
echo "9. Android Only (Production)"
echo "0. Exit"
echo ""

read -p "Enter your choice [0-9]: " choice

case $choice in
    1)
        echo ""
        print_warning "Building development version for both platforms..."
        eas build --platform all --profile development
        ;;
    2)
        echo ""
        print_warning "Building preview version for both platforms..."
        eas build --platform all --profile preview
        ;;
    3)
        echo ""
        print_warning "Building production version for both platforms..."
        eas build --platform all --profile production
        ;;
    4)
        echo ""
        print_warning "Building iOS development version..."
        eas build --platform ios --profile development
        ;;
    5)
        echo ""
        print_warning "Building iOS preview version..."
        eas build --platform ios --profile preview
        ;;
    6)
        echo ""
        print_warning "Building iOS production version..."
        eas build --platform ios --profile production
        ;;
    7)
        echo ""
        print_warning "Building Android development version..."
        eas build --platform android --profile development
        ;;
    8)
        echo ""
        print_warning "Building Android preview version..."
        eas build --platform android --profile preview
        ;;
    9)
        echo ""
        print_warning "Building Android production version..."
        eas build --platform android --profile production
        ;;
    0)
        echo "Exiting..."
        exit 0
        ;;
    *)
        print_error "Invalid choice"
        exit 1
        ;;
esac

echo ""
print_success "Build started! Check EAS dashboard for progress:"
echo "https://expo.dev/accounts/$(eas whoami)/projects"
echo ""
print_warning "You can also check build status with: eas build:list"
