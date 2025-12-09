// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname, {
  // [Web-only]: Enables CSS support in Metro.
  isCSSEnabled: true,
});

// Required for the `react-native-reanimated` plugin
config.resolver.sourceExts.push('cjs');

// Add alias resolver for @ symbol
config.resolver.alias = {
  '@': path.resolve(__dirname),
};

// Add Node.js polyfills for web and React Native web compatibility
config.resolver.extraNodeModules = {
  // Node.js polyfills
  events: require.resolve('events/'),
  stream: require.resolve('stream-browserify'),
  https: require.resolve('stream-http'),
  http: require.resolve('stream-http'),
  net: require.resolve('node-libs-browser/mock/net'),
  tls: require.resolve('node-libs-browser/mock/tls'),
  fs: require.resolve('node-libs-browser/mock/empty'),
  path: require.resolve('path-browserify'),
  zlib: require.resolve('browserify-zlib'),
  crypto: require.resolve('crypto-browserify'),
  // Note: react-native-web transformation is handled by babel-preset-expo
  // Removed explicit react-native alias to prevent module resolution conflicts
};

module.exports = config;