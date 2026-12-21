# Campus Trail

**COMP7240 A3 React Native App**
Theme 1: CollabLive, *Presentation Trail*

---

## Vision Statement

Campus Trail is for a **student exploring the UQ St Lucia campus on foot**, for example during orientation week, on a self-guided field trip set by a tutor, or on the walk between classes. Before the walk, a presenter takes a presentation they made in PresentLive (my A2 web app) and **pins each slide to a real place**. The student then carries the presentation through the campus: the trail map shows every stop with a 100-metre circle, and **a slide only unlocks when the student physically walks inside its circle**. The phone buzzes on arrival and the slide opens. To complete the stop, the student **takes a photo of what they can see from that spot**. That photo is their evidence of being there, and it is what unlocks the next stop. At the end, the student has walked the whole presentation and has a **photo journal pinned to a map** of where each moment happened.

This only works on a phone, because the experience depends on *where the user is standing* and *what they see in front of them*. A laptop can't walk the trail, sense how close it is to the Great Court, or photograph it. The two advanced functionalities depend on each other:

1. **Location-based unlocking on a map** (`expo-location` + `react-native-maps` + `geolib`). The device's live position is compared with each stop's coordinates. It decides which slide is unlocked, drives the "you've arrived" haptic and banner, and blocks slides you haven't walked to.
2. **Camera check-in evidence** (`expo-camera`, with `expo-image-picker` as a fallback). The camera can only be used *inside* the next stop's circle (so it depends on #1). The photo it captures completes the stop and unlocks the next one (so it feeds back into #1). Each photo is saved with where it was taken and **how far from the stop** the user was standing (e.g. "taken 23 m from the stop"), and shown on the Journal map. A live camera photo is required; the photo library is only offered if the camera permission is denied. **Why this is more than an ordinary photo upload:** the camera only opens inside the next stop's 100 m circle, the photo is what *changes the app's state* (it completes the stop and unlocks the next one), and each photo is stored with *where* it was taken and *how far from the stop* the user was standing, which turns it into location-verified evidence rather than a picture attached to a form.

**Data sources combined:** course API data (presentations, slides and the new `trailstop` entity), device input (GPS position, camera), and local files and storage (photos and check-in records saved on the phone).

---

## Setup

1. `npm install`
2. The submitted zip **includes my `.env`**, so the app connects to my course API data straight away. (If it's missing, copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_BASE_URL` and `EXPO_PUBLIC_API_TOKEN`.)
3. My course API already has the **`trailstop`** entity this app adds: `presentation_id` (text), `slide_id` (text), `latitude` (number), `longitude` (number), `place_name` (text). `presentation` and `slide` are the same entities my A2 PresentLive app uses.
4. `npx expo start`, then scan the QR code with **Expo Go** (phone and laptop on the same Wi-Fi; use `npx expo start --tunnel` if it won't connect), or press `a` for the Android emulator.
5. **Expo sign-in:** recent Expo Go versions on iPhone ask you to be signed in to the **same Expo account** in Expo Go and in the terminal (`npx expo login`). If the phone says so, sign in to both with one free Expo account.
6. **SDK version:** the app uses **Expo SDK 57** on purpose. As announced on Ed (#236), the App Store version of Expo Go does not support SDK 58 yet, so SDK 57 is what runs on a real iPhone. If your Expo Go is already SDK 58 (for example on Android), install **Expo Go for SDK 57** from https://expo.dev/go, or press `a` to use an Android emulator. Expo CLI installs the matching Expo Go on the emulator automatically.

**Sample data:** my API already contains a presentation with several slides, and its slides are pinned to UQ St Lucia places, so the **Trails** tab shows a ready-made trail. Part A of the Testing Guide shows how to make (or remake) a trail yourself in one tap.

**One user, one device.** Campus Trail is a single-person experience (one student walking a trail), so no user picker or second device is needed.

---

## Testing Guide

> No walking is needed. **Test mode** in the app lets you move a simulated "you" around the map. You can also use the Android emulator's *Extended controls → Location* to set a GPS point.

**A. Make a trail (Setup tab, course API add/edit/delete)**
1. Open the app and tap the **Setup** tab.
2. Tap a presentation that has at least 3 slides.
3. Tap **Use UQ St Lucia sample places**. The first five slides are pinned (in order) to the Great Court, GP South, the UQU Shops, the UQ Lakes bus station and the Sport Courts. Each row now shows a purple number and a place name. *(Course API: `trailstop` records are created.)*
4. *(Edit)* On slide 2, tap **On map**, tap a different spot on the map, change the place name, and tap **Move pin here**. *(PATCH)*
5. *(Delete)* On the last pinned slide, tap **Remove**, then **Remove** again in the dialog. That slide disappears from the trail. *(DELETE)*
6. Tap **Open trail map**.

**B. Walk the trail (Advanced Functionality 1: location-based unlocking on a map)**
7. The map shows every stop as a numbered pin with a 100 m circle, joined by a dashed line in walking order. Stop 1 is gold (next), and the others are grey (locked).
8. A card explains why location is needed. Choose **Allow location** to use real GPS, **or** choose **Use test mode instead**. *(If you deny the permission, the card explains how to turn it back on, and test mode still works. That's the denial handling.)*
9. Test mode starts you about **250 m south of stop 1** (a walking figure on the map). The banner shows **"Next: Great Court, 250 m away. Get within 100 m to unlock."** Tap stop 2 in the list. A message says it's locked and explains why. Tap stop 1. It says you need to walk closer.
10. Tap **Go to next stop** (or **long-press** inside stop 1's circle to move there). The phone **buzzes**, the circle turns gold, and the banner changes to **"You've reached stop 1!"**. *(Long-press anywhere else to "walk" away again. The stop locks again.)*

**B2. With real, live location (no test mode)**
- In **Setup**, open a presentation and tap **Pin here** on one slide while standing where you are (for example, the demo room). Then open the trail map and tap **Allow location**. Your real GPS position (blue dot) is already inside that stop's circle, so it unlocks straight away and the phone buzzes. Walk more than 100 m away and it locks again.
- Pins for real places can also be dropped anywhere with **On map**, so a trail can be laid out around any building.

**C. Check in with a photo (Advanced Functionality 2: camera evidence)**
11. Tap **Open stop 1**. The slide's content appears (presentMD formatting from A2).
12. Tap **Take check-in photo**. A card explains the camera permission. Tap **Allow camera**. *(If you deny it, the card offers **Choose from my photos instead**, so the trail can still be finished.)*
13. Take a photo with the round shutter button, check the preview, then tap **Check in**. The phone gives a success buzz and you return to the stop, which now shows your photo and "taken __ m from the stop".
14. Tap **Back to the map**. Stop 1 is green with a ✓, the progress bar shows "1 of N", and **stop 2 is now the next stop**.
15. Repeat steps 10–13 for each stop. After the last one, the banner shows **Trail complete!** and the Trails tab shows a trophy.

**D. Journal (local persistence)**
16. Open the **Journal** tab. Every photo appears on a map where it was taken, grouped by trail, with time and a "test mode" label if it was simulated.
17. Tap the 🗑 on one check-in → **Delete**. The photo is removed, and that stop locks again on the trail map.
18. Close and reopen the app. Your check-ins are still there (saved on the phone).

**E. Error and offline states**
- Turn on **flight mode** and pull down on the Trails tab. An "You're offline" banner and an error message with **Try again** appear. Check-ins still save offline.
- Use a wrong token in `.env`. You'll see a friendly "API rejected the access token" message.
- A presentation with no pins shows an empty state with a **Pin slides to places** button. An empty journal explains what to do.

### Where each requirement is shown
| Requirement | Where |
|---|---|
| App design & navigation (Expo Router, tabs) | `app/(tabs)` (Trails / Journal / Setup), stack screens in `app/` |
| Mobile-first experience | Steps 7–15 |
| Advanced functionality 1 (location + map) | Steps 7–10, `app/trail/[id].jsx`, `context/LocationContext.jsx`, `utils/trail.js` |
| Advanced functionality 2 (camera) | Steps 12–14, `app/checkin/[stopId].jsx`, `components/CameraCapture.jsx` |
| Cohesive experience | Photo only allowed inside the circle; photo unlocks the next stop; photos mapped in the Journal |
| Data & persistence | Steps 3–5 (course API CRUD), steps 16–18 (local storage) |
| Permissions, errors, haptics | Steps 8, 12, section E; haptics on arrival, check-in, buttons |

---

## Tested on
- **Device:** iPhone 16 Pro (iOS 27.0.1), Expo Go 57.0.9 from the App Store
- **Expo SDK:** 57 (`expo` 57.0.31), React Native 0.86 (SDK 57 is what Expo Go on the App Store supports)

---

## Data Privacy and Responsible Use (COMP7240 research task)

- **Location is sensitive: it can reveal where someone studies, lives or walks alone.** Location is only used while the trail map is open (foreground permission, no background tracking). It is compared with stop coordinates **on the phone** and **never uploaded** to the course API. The permission is explained in plain language *before* the system prompt.
- **Denying a permission never blocks the user.** If location is refused, test mode lets the trail still be completed. If the camera is refused, the user can choose a photo from their library instead. This respects choice and supports users who can't or won't share their location (for example for safety reasons).
- **Photos can capture other people without consent.** The in-app prompt asks users to photograph *what they can see from the spot* (the place, not people). Photos are stored only in the app's private folder on the phone, never shared or uploaded, and can be deleted at any time from the Journal. Deleting removes the file itself, not just the record.
- **Check-ins combine time + place + photo, which forms a movement history.** That's why this record is kept **locally** and not in a shared database where other users or staff could see where a student was and when. No accounts or names are collected.
- **Safety while walking.** The app buzzes on arrival, so users don't need to stare at the screen while walking. Stops are on public, accessible campus paths, and the 100 m radius means users never need to enter buildings or restricted areas to unlock content.
- **Accessibility and range of users.** Users with limited mobility, or who are off campus, can complete the trail in test mode. Buttons are large (48 px), have accessibility labels, and statuses use icons and text as well as colour.
- **Presenters could pin stops at private or unsafe places** (someone's home, a closed construction site). Pins are made by the presenter, so the Setup screen steers them to **public landmarks** (the UQ sample places), and every pin shows its 100 m circle on the map before it is saved, so the presenter can see exactly where walkers will be sent.
- **Younger or first-year students on orientation tours** may not understand what a location permission means. The explanation card uses plain language ("Your location stays on this phone") *before* the system prompt, and the app never asks for background ("always") location.
- **Right to be forgotten.** Everything personal (photos, times, places) lives in the app's own storage on the phone. Deleting a check-in deletes the photo file too, and deleting the app removes all of it. Nothing personal is left on the shared course API.
- **International and low-data users.** Check-ins work fully offline (saved locally), so users without a data plan aren't excluded from completing a trail outdoors.
- **Responsible content.** Presenters choose where stops go. The Setup screen encourages public landmarks (sample UQ places) rather than private locations.

---

## Use of Generative AI

I used **Claude (Anthropic)** to help plan the app, explain React Native concepts, draft code (files are marked with an `// AI use:` comment at the top), and write this README. I reviewed, ran and tested the code, and I can explain each part. The structure follows the course Applied Classes: Week 9 (Expo Router tabs, Recipe App), Week 10 (MapView, `watchPositionAsync`, geolib distance and 100 m circles), and Week 11 (`CameraView`, `useCameraPermissions`, Image Picker).

## References

- COMP2140/7240 Applied Classes, Weeks 9–11 (2026). The University of Queensland.
- Expo. (2026). *Expo SDK 57 documentation* (Location, Camera, ImagePicker, Haptics, FileSystem). https://docs.expo.dev/versions/v57.0.0/
- react-native-maps contributors. (2026). *react-native-maps*. https://github.com/react-native-maps/react-native-maps
- geolib. (2026). *geolib: library to provide geo spatial operations*. https://github.com/manuelbieh/geolib
- Ionicons via `@expo/vector-icons`. https://icons.expo.fyi
