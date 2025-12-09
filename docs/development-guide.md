# ARC App Development Guide

## Development Environment Setup

This guide will walk you through setting up your development environment for the ARC App.

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Git
- Expo CLI
- A code editor (VS Code recommended)
- iOS Simulator (for Mac) or Android Emulator

### Installation Steps

1. **Clone the repository**

```bash
git clone https://github.com/your-username/arcapp.git
cd arcapp
```

2. **Install dependencies**

```bash
npm install
# or 
yarn install
```

3. **Install Expo CLI globally** (if not already installed)

```bash
npm install -g expo-cli
```

4. **Start the development server**

```bash
npx expo start
```

This will start the Expo development server and open a web interface where you can choose to run the app on:
- iOS simulator
- Android emulator
- Web browser
- Physical device (using Expo Go app)

## Project Structure

The ARC App uses Expo Router for navigation, which organizes screens based on the filesystem:

```
app/
├── (tabs)/                  # Tab navigation screens
│   ├── discover.tsx         # Discovery feed
│   ├── create.tsx           # Quest creation screen
│   ├── explore.tsx          # Map exploration
│   ├── notifications.tsx    # User notifications
│   └── profile/             # Profile tab
│       └── index.tsx        # User's own profile
├── settings/                # Settings screens
│   ├── index.tsx            # Main settings
│   ├── account.tsx          # Account settings
│   ├── appearance.tsx       # Theme settings
│   └── creator.tsx          # Creator settings
├── user/                    # User screens
│   └── [id].tsx             # Public user profile
├── quest/                   # Quest screens
│   └── [id].tsx             # Quest detail screen
├── _layout.tsx              # Root layout
└── index.tsx                # Entry point
```

## Key Technologies

The ARC App utilizes the following technologies:

- **React Native**: Mobile app framework
- **Expo**: Development platform
- **Expo Router**: File-based routing
- **React Query**: Server state management
- **StyleSheet API**: Styling components
- **Context API**: Theme and auth state management

## Development Workflow

### 1. Making Changes

- Always create a new branch for features or fixes
- Follow the naming convention: `feature/feature-name` or `fix/bug-name`

### 2. Testing

- Test on both iOS and Android platforms
- Use Expo's built-in testing tools

### 3. Building

To create a production build:

```bash
expo build:android  # For Android
expo build:ios      # For iOS
```

## Styling Guidelines

We use React Native StyleSheet API for styling components with these guidelines:

- Use the theme context for colors and typography
- Group related styles together
- Follow naming conventions:
  - `container` for wrapper views
  - `content` for content containers
  - Use descriptive names like `buttonPrimary` instead of generic ones

Example:

```jsx
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    padding: 12,
    borderRadius: 8,
  },
});
```

## State Management

- **Local Component State**: Use React's `useState` for component-specific state
- **Theme & Auth**: Access via context providers
- **Server Data**: Use React Query for fetching, caching, and updating

## Common Issues and Solutions

### Expo Build Errors

If you encounter build errors with Expo:

1. Clear the cache: `expo r -c`
2. Verify Node version is compatible
3. Update Expo SDK if needed

### Navigation Issues

For issues with Expo Router:

1. Check that route names match file structure
2. Verify params are correctly passed and typed
3. Ensure layouts are properly configured

## Contribution Guidelines

1. **Code Style**: Follow eslint and prettier configurations
2. **Commits**: Use conventional commit format
3. **Pull Requests**: Provide detailed descriptions of changes
4. **Documentation**: Update relevant docs for new features

## API Integration

The app connects to backend services via REST APIs:

- Base URL: `https://api.arcapp.dev/v1`
- Authentication: JWT tokens in Authorization header
- Error handling: Check response status and handle accordingly

## Performance Considerations

- Use `memo` and `useCallback` for optimizing re-renders
- Implement list virtualization for long scrollable content
- Optimize images and assets for mobile
- Use proper React Query caching strategies
