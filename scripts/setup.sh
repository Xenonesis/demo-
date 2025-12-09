#!/bin/bash

# ARC App Setup Script
# This script helps you set up the development environment

set -e

echo "🎨 ARC App Setup Script"
echo "======================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

# Check Node.js
echo "Checking prerequisites..."
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_warning "Node.js version is less than 18. Recommended: v18 or higher"
else
    print_success "Node.js $(node -v) is installed"
fi

# Check npm
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed"
    exit 1
fi
print_success "npm $(npm -v) is installed"

# Install dependencies
echo ""
echo "Installing dependencies..."
if npm install; then
    print_success "Dependencies installed successfully"
else
    print_error "Failed to install dependencies"
    exit 1
fi

# Check for Expo CLI
echo ""
echo "Checking Expo CLI..."
if ! command -v expo &> /dev/null; then
    print_warning "Expo CLI is not installed globally"
    read -p "Would you like to install it now? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        npm install -g expo-cli
        print_success "Expo CLI installed"
    else
        print_info "You can install it later with: npm install -g expo-cli"
    fi
else
    print_success "Expo CLI is installed"
fi

# Check for EAS CLI
echo ""
echo "Checking EAS CLI..."
if ! command -v eas &> /dev/null; then
    print_warning "EAS CLI is not installed globally"
    read -p "Would you like to install it now? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        npm install -g eas-cli
        print_success "EAS CLI installed"
    else
        print_info "You can install it later with: npm install -g eas-cli"
    fi
else
    print_success "EAS CLI is installed"
fi

# Check .env file
echo ""
echo "Checking environment configuration..."
if [ -f ".env" ]; then
    print_success ".env file exists"
else
    print_warning ".env file not found"
    if [ -f ".env.example" ]; then
        read -p "Would you like to copy .env.example to .env? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            cp .env.example .env
            print_success ".env file created from .env.example"
            print_warning "Please update .env with your actual API keys"
        fi
    fi
fi

# Check if EAS is configured
echo ""
echo "Checking EAS configuration..."
if command -v eas &> /dev/null; then
    if eas whoami &> /dev/null; then
        print_success "You are logged in to EAS as: $(eas whoami)"
    else
        print_warning "You are not logged in to EAS"
        read -p "Would you like to login now? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            eas login
        else
            print_info "You can login later with: eas login"
        fi
    fi
else
    print_info "Install EAS CLI to use build features"
fi

# Platform-specific checks
echo ""
echo "Checking platform-specific requirements..."

# Check for Xcode (macOS only)
if [[ "$OSTYPE" == "darwin"* ]]; then
    if command -v xcodebuild &> /dev/null; then
        print_success "Xcode is installed"
    else
        print_warning "Xcode is not installed (required for iOS development)"
        print_info "Install from Mac App Store"
    fi
    
    if command -v pod &> /dev/null; then
        print_success "CocoaPods is installed"
    else
        print_warning "CocoaPods is not installed"
        print_info "Install with: sudo gem install cocoapods"
    fi
fi

# Check for Android Studio
if command -v adb &> /dev/null; then
    print_success "Android SDK is installed (adb found)"
else
    print_warning "Android SDK not found in PATH"
    print_info "Install Android Studio and configure SDK"
fi

# Summary
echo ""
echo "================================"
echo "Setup Summary"
echo "================================"
print_success "✓ Node.js and npm are ready"
print_success "✓ Project dependencies installed"

echo ""
echo "Next Steps:"
echo "1. Update .env with your API keys (if not already done)"
echo "2. Login to EAS: eas login"
echo "3. Configure EAS build: eas build:configure"
echo "4. Start development: npm start"
echo ""
print_info "For detailed instructions, see SETUP.md"
echo ""
print_success "Setup complete! Happy coding! 🚀"
