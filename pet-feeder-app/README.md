# PetArduino - offline pet food inventory (Expo, web + phone)

You already created the project, so start from step 1.

## 1. Install the packages (inside your PetArduino folder)

```bash
npx expo install @react-native-async-storage/async-storage react-native-safe-area-context @expo/vector-icons react-native-web react-dom @expo/metro-runtime
```

## 2. Copy the files

Copy `App.js` and the `src` folder from this zip into your PetArduino project.

### If your project has an `app` folder (default Expo template with expo-router)

1. Delete everything inside the `app` folder.
2. Create `app/index.js` containing exactly:

```js
import App from '../App';
export default App;
```

### If your project has `App.js` and `index.js` and no `app` folder (blank template)

Just replace the existing `App.js` with the one from this zip.

## 3. Run it

```bash
npx expo start
```

- Press `w` for the web version in your browser.
- Scan the QR code with the Expo Go app for the phone version.

## Notes

- All data is saved on the device (browser storage on web). No internet is needed after the app loads.
- The 3 sample items appear only on the first run. Delete them from their detail screens.
- Change the currency symbol in `src/theme.js` (`CURRENCY`).
- "Runs out" = bought date + (pack size in kg x 1000 / grams eaten per day).
