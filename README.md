# Roam

**Find your next somewhere.** An offline-first country discovery app for IN3210 Assignment 2.

Index **234203** → last digit **3: Travel & Countries**; second-last digit **0: Offline-first**.

Roam uses a simpler KAYAK-inspired search-and-discovery layout: orange accents, destination cards, country facts, and a personal travel wishlist. The app's branding and implementation are original; it does not use KAYAK's data or booking services.

## Setup from a fresh checkout

Requirements: **Node.js 22 LTS**, npm, and a cloned copy of this repository. The committed `package-lock.json` pins the tested dependencies.

Open a terminal in the repository root:

```bash
npm ci
npm run web
```

The browser preview needs no Android tools or API keys. Its tokens stay in memory, so browser refresh requires sign-in again; country data, favourites and theme still persist. Use the standalone Android app to assess the full offline restart requirement.

For Android, install **JDK 17**, the Android SDK command-line tools (or Android Studio), platform-tools, an emulator/system image and the matching build packages. This project was built with platform **37.0**, build-tools **37.0.0**, NDK **27.1.12297006**, and CMake **3.22.1**, and tested on **Android 15/API 35, x86_64**. A complete local setup is documented in [ANDROID_TESTING.md](docs/ANDROID_TESTING.md).

Start a compatible emulator, then choose a development flow:

```bash
npm run android:go  # Expo Go with Metro; requires a matching Expo SDK 58 runtime
npm run android     # Local native debug build with Metro
```

For the strict offline restart test, build a standalone app with its JavaScript and assets embedded:

```bash
npm run android:offline -- --device emulator-5554
```

Use the device ID from `bash scripts/android-env.sh adb devices` if it differs. The first native build is memory intensive; the Android guide includes a build-first procedure with the emulator closed. Later builds reuse the native cache. The wrapper detects `ANDROID_HOME`/`ANDROID_SDK_ROOT` and `JAVA_HOME`, with documented defaults, without modifying shell profiles.

The app uses **Expo SDK 58**, React Native and Expo Router. No private backend or API keys are needed. To regenerate native files in a fresh checkout, Expo's native build command runs prebuild automatically; the generated `android/` and `ios/` directories are intentionally excluded from Git.

## Launch the installed app on the original Linux workstation

A Pixel 7-profile emulator named **Roam_API_35** and the standalone x86_64 Roam APK are already installed on the development workstation. These convenience commands assume that local setup; fresh checkouts should follow the setup above.

```bash
cd /home/thanushiyan/Desktop/Roam
npm run android:emulator  # If this emulator is not already running
```

On the original NVIDIA hybrid-graphics laptop, use `npm run android:emulator:nvidia` instead if automatic graphics rendering is unresponsive. Close the existing emulator first. See the [graphics workaround](docs/ANDROID_TESTING.md#nvidia-laptop-graphics-workaround-13-december-review).

In another terminal opened at the repository root:

```bash
npm run android:launch
```

You can also open **Roam** from the emulator's app launcher. The installed standalone app opens without Metro or Expo Go. Initial sign-in and country download require internet once; a previously signed-in session, downloaded countries and favourites then remain available offline.

## Demo sign-in and registration

Use DummyJSON's existing public demo account:

- Username: `emilys`
- Password: `emilyspass`

The Login screen has a **Fill demo details** control. It fills the form and leaves submission to the user.

Registration validates names, username, email, password, and confirmation, and sends `POST /users/add`. DummyJSON simulates this operation without persisting the new account. The registration screen explains this limitation and offers a return to sign-in using an existing account. Do not expect newly submitted registration credentials to authenticate.

The auth service uses `/auth/login`, `/auth/me`, and `/auth/refresh`. Offline startup restores a previously authenticated local session immediately. Revalidation runs when online and on app foreground; a network failure preserves the local session. A definitively invalid refresh token clears it and requires sign-in. Logout deletes secure session keys and clears the active authentication state.

## Features

- Validated registration and login; authenticated user's name and profile.
- Protected auth/app routes, three bottom tabs, and country details reached by a typed country-code parameter.
- A public API catalogue of countries with flags/photos, titles, capitals, and regions.
- Loading, retryable error, empty-search, first-run-offline, and cached-data states.
- Debounced local country/capital/code search and region filters that work offline.
- Favourite toggles on list cards and details; complete saved records scoped to user ID.
- Persistent country catalogue and favourites; offline banner; automatic refresh on reconnection.
- Consistent theme tokens, Feather interface icons, responsive layouts, and 48 dp primary touch targets.
- A remembered light/dark toggle (selected bonus feature).
- TypeScript, ESLint, Jest, and a React Native Testing Library component test.

## Architecture

```text
src/
  app/                         Expo Router routes and protected layouts only
    (auth)/                    Login and registration
    (app)/(tabs)/              Explore, Favourites, Profile
    (app)/country/[countryCode].tsx
  features/
    auth/                      Validation, auth requests, thunks, screens
    countries/                 API adapter, models, catalogue state, screens
    favourites/                User-scoped saved records and screen
    settings/                  Theme preference and profile
  shared/
    components/                Accessible controls, cards, messages
    connectivity/              Network state
    hooks/                     Debounce utility
    storage/                   Secure sessions and versioned disk snapshots
    theme/                     Colour, spacing, typography and radius tokens
  store/                       Redux store, listeners, startup and runtime bridge
tests/                         Unit, integration and component tests
```

UI → typed Redux actions / RTK Query → API adapter or storage services. Reducers remain synchronous and do not perform disk or network operations. Screen route files re-export feature screens; implementation stays in feature folders.

Details receives only `{ countryCode: string }`, such as `LKA`, through Expo Router's generated route types and typed search parameters. It invokes `getCountry(code)` itself, rather than receiving a country object from the previous screen. Country codes are validated at the data layer too.

## How offline access works

1. Startup reads a versioned, validated AsyncStorage snapshot and restores Redux before displaying routes. It also restores the secure session.
2. The snapshot includes the last successful catalogue order, complete country entities, favourites grouped by user, last update time, and theme. It excludes passwords, tokens, and the RTK Query cache.
3. A successful list fetch updates the catalogue and a Redux listener queues a disk write. Failed, empty, or malformed responses cannot replace the saved catalogue.
4. Writes run in order so rapid favourite changes cannot allow an older write to win. Storage failures produce a visible banner and a retry action in Profile.
5. Offline screens use the persisted catalogue and favourite records. Details resolves a country by ID from this data without invoking the network. Favourite additions/removals continue to save locally.
6. NetInfo publishes connectivity changes. When internet returns, active country queries are invalidated/refetched; the offline banner clears. Failed refreshes retain the previous catalogue.
7. Destination photography and the Feather font are bundled with the app. Other flags use a remote image with a local Feather globe fallback, so country cards remain usable after an offline restart even if the flag bitmap was not cached.

One internet connection is needed for the first sign-in and catalogue download. Signing out intentionally returns to Login; saved favourites remain on the device for the same user after signing in again. Removing the app or clearing its app data removes local discoveries. This assignment does not sync favourites to a server.

## API choice

The API adapter uses **[REST Countries at restcountries.conventus.de](https://restcountries.conventus.de/)**. During development on 10 December 2026, the original `restcountries.com/v3.1/all` request returned HTTP 403, while the selected free endpoint returned 250 country records and a country-code lookup successfully. This preserves the assigned Travel & Countries domain. The base URL is isolated in `src/features/countries/countriesApi.ts`.

List fields are limited to ten: `cca3,name,flags,capital,region,population,currencies,languages,area,timezones`. This includes the fields needed for offline details, not only list-card summaries. `/alpha/{code}` resolves independent live details. The adapter handles either object or array detail responses and missing optional fields.

Authentication uses **[DummyJSON](https://dummyjson.com/docs/auth)** as required. [Its user documentation](https://dummyjson.com/docs/users) explains simulated registration.

## Key decisions

### 1. Expo and Expo Router

I chose Expo because I started without an existing React Native project and wanted a simpler development setup on Linux. Expo helped me build and test Roam on an Android emulator. Expo Router manages the login screens, bottom tabs and country details routes. Protected routes keep the main app accessible only when a user is signed in.

### 2. Redux Toolkit and RTK Query

Roam needs shared state because saving a country in Explore or Details must also update Favourites. Redux Toolkit keeps these screens consistent. RTK Query handles country API requests, loading states, errors and refreshing data, so I do not need to implement the same request logic separately in each screen.

### 3. Saving offline data separately from the API cache

The API cache alone does not guarantee that downloaded data survives closing the app. Roam therefore saves the country catalogue, complete favourite records and theme preference to AsyncStorage. At startup, it restores this information before showing the screens. This allows users to browse downloaded countries and open saved details without internet.

### 4. Different storage for credentials and country data

Login tokens are credentials, so Roam stores them using SecureStore. Public country information and preferences use AsyncStorage instead. Passwords are not saved. Favourites are grouped by user ID so different accounts have separate wishlists on the same device.

### 5. Passing a country code to Details

Navigation passes only a country code, such as `FRA`, instead of the complete country object. The Details screen uses that code to load its own information. When offline, it resolves the same code from saved data, keeping navigation independent of where the data comes from.

## Checks

```bash
npm run check             # TypeScript, ESLint, all Jest tests
npm run test:coverage     # Optional coverage report
npx expo-doctor          # Expo dependency/configuration checks
npx expo export --platform android --output-dir dist-android
```

The final source checks pass **7 suites / 21 tests**, TypeScript and ESLint. A fresh local clone installed with `npm ci`, passed these checks, and exported Android, iOS and web bundles. Expo Doctor passed all 20 checks. See [submission audit](docs/SUBMISSION_AUDIT.md) for scope and remaining tasks.

The automated tests cover validation, API normalization, local filtering, user-scoped favourites, complete storage restoration, offline detail resolution without fetch, failed refresh preservation, corrupt/unwritable storage, secure session writes/clearance, and an accessible password-visibility interaction.

Jest maps Immer and React Redux to their CommonJS builds because the native export condition otherwise selects their ESM bundles under Node 22. Production bundling uses their normal Metro/native entry points.

See [verification notes](docs/VERIFICATION.md) for exact results, tested scope and dependency audit limitations. See [the assignment checklist](docs/ASSIGNMENT_CHECKLIST.md) and [the video outline](docs/DEMO_SCRIPT.md) before submission.

## Screenshots

These captures are from the installed standalone Android app on the Pixel 7 emulator. The offline screenshot was taken after a full app process restart with no active network. Additional browser preview images remain in `docs/screenshots`.

| Login                                                | Explore                                            |
| ---------------------------------------------------- | -------------------------------------------------- |
| ![Android login](docs/screenshots/android-login.png) | ![Android Home](docs/screenshots/android-home.png) |

| Details                                                          | Favourites                                                     |
| ---------------------------------------------------------------- | -------------------------------------------------------------- |
| ![Android country details](docs/screenshots/android-details.png) | ![Android Favourites](docs/screenshots/android-favourites.png) |

| Offline after restart                                                         | Refreshed after reconnect                                                        |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| ![Offline favourites restored](docs/screenshots/android-final-offline-reopened.png) | ![Refreshed catalogue timestamp](docs/screenshots/android-profile-refreshed.png) |

See [native test results](docs/VERIFICATION.md) for process-restart evidence and the remaining manual submission checks. The [native dark-mode capture](docs/screenshots/android-dark-mode.png) was taken after an offline process restart. Additional audit captures show [first-run offline](docs/screenshots/android-first-run-offline.png), [invalid registration](docs/screenshots/android-validation-register.png), [account isolation](docs/screenshots/android-account-isolation.png), [no search matches](docs/screenshots/android-empty-state.png), and [a small display with larger text](docs/screenshots/android-small-large-text.png).

## Git history and submission

The repository includes separate setup, auth, country-data, offline-persistence, UI, fixes, and documentation commits. The first implementation was created in one working session; the timestamps are real. Additional review, emulator verification, and improvements should be committed as they happen across the remaining assignment period. Do not fabricate dates or rewrite history to suggest work happened earlier.

The repository is available at [Deadsecnote1/Roam](https://github.com/Deadsecnote1/Roam). The student reviewed and approved the five explanations above; their AI-assisted drafting is disclosed in `AI_USAGE.md`. The narrated demonstration has been prepared at **2:58.5**. Upload the video to a shareable location, verify its viewing permissions, and submit the repository and video links through the course portal. Portal submission has not been verified. A release APK is optional.

To build an optional Android APK with Expo's build service after configuring your own Expo account/project:

```bash
npx eas-cli@latest build --platform android --profile preview
```

This requires your sign-in and build-service access; no cloud APK build or release upload has been performed automatically.

## Credits

- Country data and flags: REST Countries / FlagCDN, as returned by the API.
- Authentication demonstration: DummyJSON.
- Interface icons: Feather via `@expo/vector-icons`.
- Bundled destination photography: Unsplash. Individual source URLs are recorded in [asset credits](docs/ASSET_CREDITS.md).
- Roam brand mark: a navigation-arrow drawing created for this project.
