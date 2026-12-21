# Campus Trail

A React Native (Expo) mobile app that turns a slide presentation into a **location-based walking trail** around the UQ St Lucia campus. Each slide is pinned to a real place, and a slide only unlocks when you physically walk inside its 100 m circle. A live camera photo at each stop completes it and unlocks the next one, leaving you with a photo journal pinned to a map.

## Features
- **Trail builder:** pin slides to places on a map, move and remove pins (create, edit and delete through a REST API).
- **Location-based unlocking:** live GPS compared with each stop's coordinates using `geolib`; the phone buzzes on arrival (`expo-haptics`) and stops stay locked until you arrive.
- **Camera check-ins:** the camera opens only inside the next stop's circle; each photo is saved with where it was taken and how far from the stop.
- **Journal map:** completed stops and photos shown on a map.
- **Test mode:** simulate walking without leaving your desk, and graceful handling when location permission is denied.

## Tech stack
React Native, Expo (SDK 57), Expo Router, `expo-location`, `react-native-maps`, `expo-camera`, `expo-haptics`, AsyncStorage, `geolib`, token-authenticated REST API.

## Run it
```bash
npm install
cp .env.example .env        # set EXPO_PUBLIC_API_BASE_URL and EXPO_PUBLIC_API_TOKEN
npx expo start               # scan the QR code with Expo Go
```
The app expects a REST API with `presentation`, `slide` and `trailstop` entities (`presentation_id`, `slide_id`, `latitude`, `longitude`, `place_name`). The original course backend is not public, so you will need to provide your own.

A detailed walkthrough of the original assessment is in [`docs/ASSESSMENT_TESTING_GUIDE.md`](docs/ASSESSMENT_TESTING_GUIDE.md).
