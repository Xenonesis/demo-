# ARC App

> **🎯 New? Start with [START_HERE.md](./START_HERE.md) for a guided setup!**
>
> **⚡ Want to build fast? See [QUICK_BUILD_GUIDE.md](./QUICK_BUILD_GUIDE.md) - 30 minutes to your first build!**

## 🔮 Vision

To reshape how people live, share, and earn from their life's journey.

ARC exists to make real life feel like the main quest again — helping people break free from passive consumption and instead document, create, and build meaning through intentional experiences.

## 🎯 Mission

To empower anyone to turn their life into a legacy.

ARC gives users the tools to track personal "side quests," create immersive content from real life, build followings, earn from their journey, and discover meaningful quests from others — all in a platform where doing is the product.

## 🚀 Goals

### 🛠️ Product Goals:

- Make it frictionless to start a quest, log a moment, or share an update.
- Ensure free users get inspired by creators and feel the urge to create.
- Build a public profile system that serves as a personal adventure archive and storefront.
- Enable simple monetization via tipping, digital products, and paid subscriptions.

### 📈 Business Goals:

- Grow a core base of returning users (our leading indicator of community value).
- Drive conversion from:
  - Viewer → follower
  - Follower → creator
  - Creator → Arc+ monetizer
- Maximize active creator growth — the beating heart of the platform.
- Build a self-sustaining ecosystem where creators attract others by simply living intentionally.

## 🌟 North Star Metric

"Weekly Active Returning Users" who either publish or engage with quests.

This blends:
- Engagement (time in app, actions taken)
- Retention (returning users = stickiness)
- Creator funnel health (from lurker → publisher)

Other important supporting metrics:
- 💰 Monthly creator earnings
- 🔄 Follower-to-creator conversion rate
- 📥 Quest creation rate per user cohort
- 🔎 Time to first lore log posted
- 🧭 % of new users who create a quest in first session

## Overview

ARC App is a social platform that combines quest-based exploration with creator monetization tools. The application enables users to create, discover, and participate in quests while offering creators the ability to monetize their content through tipping, subscriptions, and digital product sales.

## Features

ARC App offers a variety of features across different user types:

- **Quest Creation & Discovery**: Create and participate in public quests
- **Lore Logs**: Document and share your quest experiences
- **Creator Tools**: Enable tipping, direct messaging, and subscription options
- **Digital Product Marketplace**: Create and sell digital products
- **User Profiles**: Showcase your quests, badges, and other achievements

For a detailed breakdown of features by user type (Free, Arc+, Subscribers), see our [Feature Comparison](./docs/feature-comparison.md) documentation.

## Technology Stack

- **Frontend**: React Native with Expo
- **Styling**: StyleSheet API
- **Navigation**: Expo Router
- **State Management**: React Query for server state, React Context for theme/auth

## 🚀 Quick Start

### Prerequisites
- Node.js v18 or higher
- npm or yarn
- Expo CLI: `npm install -g expo-cli eas-cli`

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/your-username/arcapp.git
   cd arcapp
   ```

2. Run the setup script
   ```bash
   # On macOS/Linux
   chmod +x scripts/setup.sh
   ./scripts/setup.sh
   
   # On Windows (PowerShell)
   .\scripts\setup.ps1
   ```
   
   Or manually install:
   ```bash
   npm install
   ```

3. Configure environment
   - The `.env` file is already configured with necessary keys
   - Update if you have custom Supabase or Stripe credentials

4. Start the development server
   ```bash
   npm start
   # or
   npm run dev
   ```

5. Run on your platform
   - Press `i` for iOS simulator (macOS only)
   - Press `a` for Android emulator
   - Press `w` for web
   - Scan QR code with Expo Go app on your phone

### Building for Production

See detailed instructions in [SETUP.md](./SETUP.md) and [BUILD_GUIDE.md](./BUILD_GUIDE.md)

Quick commands:
```bash
# Build for both platforms (production)
npm run build:prod

# Build iOS only
npm run build:ios

# Build Android only
npm run build:android

# Interactive build script
./scripts/build.sh  # macOS/Linux
.\scripts\build.ps1  # Windows
```

## Project Structure

- `app/` - Main application code
  - `(tabs)/` - Bottom tab navigation screens
    - `profile/` - User profile screens
  - `settings/` - App settings screens including creator settings
  - `user/` - Public user profile screens

## User Types

The app has three primary user types:

1. **Free Users**: Basic access to public content
2. **Arc+ Users**: Premium users with creator tools and advanced features
3. **Subscribers**: Users who subscribe to specific creators

## Creator Features

ARC App enables creators to monetize their content through:

- **Tipping**: Receive one-time payments from fans
- **Messaging**: Connect directly with audience through private messaging
- **Subscriptions**: Set up recurring revenue from subscribers
- **Digital Product Sales**: Create and sell digital products

## 📚 Documentation

### Getting Started
- **[QUICK_BUILD_GUIDE.md](./QUICK_BUILD_GUIDE.md)** - Get your first build in 30 minutes ⚡
- **[SETUP.md](./SETUP.md)** - Complete setup guide
- **[BUILD_GUIDE.md](./BUILD_GUIDE.md)** - Detailed build instructions

### Development
- **[STATUS.md](./STATUS.md)** - Current status and next steps
- **[IMPROVEMENTS.md](./IMPROVEMENTS.md)** - Recent improvements and changes
- **[docs/feature-comparison.md](./docs/feature-comparison.md)** - Features by user type

### Product
- **[PRD_ARC_App.md](./PRD_ARC_App.md)** - Product requirements document
- **[docs/creator-features.md](./docs/creator-features.md)** - Creator monetization features
- **[docs/quest-system.md](./docs/quest-system.md)** - Quest system documentation

## Contributing

To contribute to the project:

1. Fork the repository
2. Create a feature branch
3. Submit a pull request

## License

[License information goes here]
