# Frontend - Community App

## Setup
1. Install dependencies:
   - `npm install`
2. Run the web app:
   - `npm start`

## Cordova (Android)
Prerequisites:
- Node.js, npm
- Java JDK 17+
- Android SDK (Android Studio)
- Android platform tools in PATH

Steps:
1. Add Android platform:
   - `npm run cordova:add:android`
2. Build Android APK:
   - `npm run cordova:build:android`
3. Run on device/emulator:
   - `npm run cordova:run:android`

Notes:
- The Angular build is emitted to `frontend/cordova/www` before each Cordova build/run.
- If testing on a physical device, update `apiBaseUrl` to your machine's LAN IP instead of `localhost`.
## Cordova Plugins
Install plugins (from frontend/):
- 
pm run cordova:plugin:add:network`n- 
pm run cordova:plugin:add:secure-storage`n- 
pm run cordova:plugin:add:firebasex`n
Notes:
- Secure storage falls back to localStorage if the plugin is not available.
- Push notifications are stubbed; Firebase configuration is required for production.
