This is an Expo/React Native mobile application (Android and iOS only, no web). Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

The project uses npm (`package-lock.json`) and plain JavaScript (no TypeScript).

```bash
npx expo install <package>  # ALWAYS use instead of npm install — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint before declaring any task done.

## Project structure

```
index.js            entry point (registers App)
App.js              root component: which screen is shown, back button, language, text size
src/
  screens/          one file per screen (LoginScreen, HomeScreen, ...)
  components/       shared UI used by several screens (Button, Screen, BottomTabs, ...)
  logic/            no UI: firebase.js, storage.js (Firestore), calculations.js,
                    validation.js, notifications.js
  constants/        fixed lists with EN/BM labels: categories.js, jobs.js
  utils/            small helpers (dates.js)
  theme.js          colours, font sizes, spacing and shared styles
  textSize.js       text-size context; use Text / TextInput from components/ScaledText
  features.js       on/off flags for features that are built but hidden
assets/             app icon, splash and images
```

Keep each file's one-line header comment saying what it does.

## Navigation

The app does **not** use Expo Router or React Navigation. Navigation is plain React state in `App.js`:

- `history` is an array of screen names (`'welcome'`, `'home'`, `'add'`, `'settings'`, ...); the last one is on screen, rendered by `{screen === 'name' && <NameScreen ... />}`.
- `setScreen(name)` opens a screen (or goes back to it if it is already in the history), `replaceScreen(name)` swaps the current one, `resetTo(name)` starts a fresh history (after log in / log out), `goBack()` goes back one.
- The Android back button is handled in `App.js` (press twice to exit on Home / Welcome).
- Screens never navigate themselves: they get callbacks as props (`onBack`, `onTab`, `onSettings`, ...).

To add a screen: create it in `src/screens/`, give it a name, render it in `App.js` and pass the callbacks it needs.

## Conventions

- **Languages**: every screen has a `content = { EN: {...}, BM: {...} }` object and receives `language` (`'EN'` | `'BM'`) as a prop. Storage keeps `'en'` / `'bm'`.
- **Data**: all reading and writing goes through `src/logic/storage.js` (Firestore under `users/{uid}`); log in / sign up / log out go through `src/logic/firebase.js`. Screens never import `firebase/*` directly.
- **Text**: import `Text` / `TextInput` from `src/components/ScaledText` so the user's text size applies.
- **Hidden features**: guard unfinished UI with a flag from `src/features.js` (`{features.appLock && (...)}`) instead of commenting it out.
- **Errors**: catch and `console.log('<what> error:', error)`; show the user a message (e.g. `LoadError`) rather than crashing.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `npx eas-cli@latest <command>`; substitute that for bare `eas` in docs examples. Build profiles are in `eas.json`.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- `ios/` and `android/` are generated (Continuous Native Generation) and git-ignored. Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
