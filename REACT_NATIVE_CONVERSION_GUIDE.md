# React Native Conversion Guide

## Overview
Convert your React web app to React Native with Expo for cross-platform support (Web + Mobile).

## Why React Native with Expo?

### Benefits:
- **Single Codebase**: Write once, run on web, iOS, and Android
- **Web Support**: Expo supports web out of the box
- **Easy Development**: Hot reload, easy testing
- **Rich Ecosystem**: Access to native device features
- **Deployment**: Easy app store deployment

### Current vs Future Architecture:
```
Current: React Web App
├── Frontend (React + Bootstrap)
├── Backend (Node.js + Express)
└── Database (MongoDB)

Future: React Native + Expo
├── Mobile App (iOS/Android)
├── Web App (Same codebase)
├── Backend (Node.js + Express) - Same
└── Database (MongoDB) - Same
```

## Step 1: Install Expo CLI
```bash
npm install -g @expo/cli
```

## Step 2: Create New Expo Project
```bash
# Create new Expo project
npx create-expo-app TournamentApp --template blank

# Navigate to project
cd TournamentApp

# Install web support
npx expo install react-dom react-native-web @expo/webpack-config
```

## Step 3: Project Structure
```
TournamentApp/
├── App.js                 # Main app component
├── app.json              # Expo configuration
├── package.json          # Dependencies
├── src/
│   ├── components/       # Your existing components
│   ├── contexts/         # Auth context
│   ├── screens/          # Screen components
│   └── navigation/       # Navigation setup
├── assets/               # Images, fonts
└── backend/              # Your existing backend
```

## Step 4: Install Required Dependencies
```bash
# Navigation
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs

# Expo dependencies
npx expo install react-native-screens react-native-safe-area-context

# UI Components
npm install react-native-elements react-native-vector-icons

# HTTP requests
npm install axios

# State management
npm install @react-native-async-storage/async-storage

# PDF generation
npm install react-native-pdf-lib

# QR Code
npm install react-native-qrcode-svg
```

## Step 5: Component Migration

### Web Components → React Native Components
```javascript
// Web (React)
<div className="container">
  <h1>Title</h1>
  <button onClick={handleClick}>Click me</button>
</div>

// React Native
<View style={styles.container}>
  <Text style={styles.title}>Title</Text>
  <TouchableOpacity onPress={handleClick}>
    <Text>Click me</Text>
  </TouchableOpacity>
</View>
```

### Component Mapping:
- `div` → `View`
- `span/p` → `Text`
- `button` → `TouchableOpacity`
- `input` → `TextInput`
- `img` → `Image`
- `ul/li` → `FlatList`

## Step 6: Navigation Setup
```javascript
// App.js
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="TournamentDetails" component={TournamentDetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

## Step 7: Platform-Specific Code
```javascript
import { Platform } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 50 : 25,
  },
});

// Platform-specific components
const Button = Platform.select({
  ios: () => require('./ButtonIOS'),
  android: () => require('./ButtonAndroid'),
  web: () => require('./ButtonWeb'),
})();
```

## Step 8: Backend Integration
Your existing Node.js backend will work as-is. No changes needed!

## Step 9: Testing
```bash
# Web
npx expo start --web

# iOS Simulator
npx expo start --ios

# Android Emulator
npx expo start --android

# All platforms
npx expo start
```

## Step 10: Deployment

### Web Deployment
```bash
# Build for web
npx expo build:web

# Deploy to Vercel/Netlify
```

### Mobile App Deployment
```bash
# Build for app stores
npx expo build:android
npx expo build:ios

# Or use EAS Build
npx eas build --platform all
```

## Migration Checklist

### Phase 1: Setup
- [ ] Install Expo CLI
- [ ] Create new Expo project
- [ ] Install dependencies
- [ ] Set up project structure

### Phase 2: Component Migration
- [ ] Convert Login component
- [ ] Convert Register component
- [ ] Convert Dashboard components
- [ ] Convert Tournament components
- [ ] Convert Admin components

### Phase 3: Navigation
- [ ] Set up React Navigation
- [ ] Create screen components
- [ ] Implement navigation flow

### Phase 4: Platform Features
- [ ] Add mobile-specific features
- [ ] Implement push notifications
- [ ] Add camera for QR scanning
- [ ] Add device storage

### Phase 5: Testing & Deployment
- [ ] Test on web
- [ ] Test on iOS
- [ ] Test on Android
- [ ] Deploy to app stores

## Key Differences to Remember

### Styling
```javascript
// Web CSS
.container {
  display: flex;
  flex-direction: column;
  padding: 20px;
}

// React Native
const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    padding: 20,
  },
});
```

### Event Handling
```javascript
// Web
<button onClick={handleClick}>

// React Native
<TouchableOpacity onPress={handleClick}>
```

### Layout
```javascript
// Web
<div className="row">
  <div className="col-md-6">

// React Native
<View style={{ flexDirection: 'row' }}>
  <View style={{ flex: 1 }}>
```

## Benefits After Conversion

1. **Mobile App**: Native iOS/Android apps
2. **Web App**: Same codebase works on web
3. **App Store**: Publish to Google Play & App Store
4. **Push Notifications**: Real-time updates
5. **Camera Access**: QR code scanning
6. **Offline Support**: Local data storage
7. **Better Performance**: Native components

## Next Steps

1. **Start with Expo Setup**: Create the new project
2. **Migrate Core Components**: Login, Dashboard
3. **Add Navigation**: Screen-based navigation
4. **Test on All Platforms**: Web, iOS, Android
5. **Deploy**: Web + Mobile apps

This conversion will give you a professional mobile app while maintaining your web presence!
