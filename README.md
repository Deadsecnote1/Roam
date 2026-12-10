# Roam

**Find your next somewhere.** An offline-first country discovery app for IN3210 Assignment 2.

Index **234203** → last digit **3: Travel & Countries**; second-last digit **0: Offline-first**.

Roam uses a simpler KAYAK-inspired search-and-discovery layout: orange accents, destination cards, country facts, and a personal travel wishlist. The app's branding and implementation are original; it does not use KAYAK's data or booking services.

## Run on Linux with an Android emulator

This computer now has the Android SDK, Java 17 and a Pixel 7 virtual device named **Roam_API_35** (Android 15, API 35). Roam's standalone x86_64 test APK is installed in it. No API keys or custom backend are required.

Start the emulator if it is not already open:

```bash
cd /home/thanushiyan/Desktop/Roam
npm run android:emulator
```

In another terminal, open the installed app:

```bash
cd /home/thanushiyan/Desktop/Roam
npm run android:launch
```

You can also open **Roam** from the emulator's app launcher. The installed standalone app contains its own JavaScript and assets, so it can reopen without Metro, Expo Go or internet. Initial sign-in and country download need internet once.

For active development, `npm run android` builds a debug app and starts Metro. To rebuild a standalone app after changes, use `npm run android:offline -- --device emulator-5554`. The first cold build is memory intensive; close the emulator during the initial native compilation and follow the memory-safe procedure in [the Android testing guide](docs/ANDROID_TESTING.md). Subsequent builds reuse the native cache.

On another computer or after a fresh clone, run `npm ci` and install a supported JDK, Android SDK/build tools, emulator and system image using Android Studio or Google's command-line tools. The project uses **Expo SDK 58**, React Native, and Expo Router. The environment wrapper detects the local SDK/JDK without changing shell profiles. See [the Android testing guide](docs/ANDROID_TESTING.md) for exact locations and commands.

For a browser preview:

```bash
npm run web
```

**The assignment target is the native app.** On Android/iOS, tokens persist in SecureStore. The browser preview deliberately keeps tokens only in memory; refreshing the browser requires signing in again. Its country data, favourites, and theme still persist. Use the installed standalone Android app for the strict offline restart test.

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

These explanations describe the implementation. The student must review them and express the reasoning in their own words before submission.

1. **Expo and Expo Router:** Expo simplifies setup on Linux. Router provides protected route groups, bottom tabs, and generated typed routes while keeping screen logic inside feature folders. It also follows the starter's project guidance.
2. **Redux Toolkit with RTK Query and auth thunks:** RTK Query manages country request status, caching, and refetches. Redux slices own durable app data. Auth thunks coordinate validation, requests, and secure storage before changing the signed-in UI. There is no second competing state library.
3. **Explicit disk snapshots:** An API cache is temporary. Persisting a small domain model separately makes offline startup deterministic and keeps the saved list intact when a refresh fails. It also avoids accidentally persisting auth responses.
4. **Secure sessions and user-scoped favourites:** Access/refresh tokens use native SecureStore, while public country data and non-secret preferences use AsyncStorage. Favourites are grouped by user ID so one account does not see another account's wishlist.
5. **Country codes as navigation IDs:** Codes are stable, compact identifiers. The details screen owns its data loading and can resolve the same ID from the network or local snapshot.
6. **A restrained travel interface:** Search, region filters, country cards, and a wishlist serve country discovery and can all work without connectivity. Bundled photography provides the visual travel feel while keeping the offline experience usable.

## Checks

```bash
npm run check             # TypeScript, ESLint, all Jest tests
npm run test:coverage     # Optional coverage report
npx expo-doctor          # Expo dependency/configuration checks
npx expo export --platform android --output-dir dist-android
```

The automated tests cover validation, API normalization, local filtering, user-scoped favourites, complete storage restoration, offline detail resolution without fetch, failed refresh preservation, corrupt/unwritable storage, secure session writes/clearance, and an accessible password-visibility interaction.

Jest maps Immer and React Redux to their CommonJS builds because the native export condition otherwise selects their ESM bundles under Node 22. Production bundling uses their normal Metro/native entry points.

See [verification notes](docs/VERIFICATION.md) for the exact checks run and native checks still required. See [the assignment checklist](docs/ASSIGNMENT_CHECKLIST.md) and [the video outline](docs/DEMO_SCRIPT.md) before submission.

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
| ![Offline favourites restored](docs/screenshots/android-offline-reopened.png) | ![Refreshed catalogue timestamp](docs/screenshots/android-profile-refreshed.png) |

See [native test results](docs/VERIFICATION.md) for process-restart evidence and the remaining manual submission checks. The [browser dark-mode preview](docs/screenshots/dark-mode.png) illustrates the bonus theme feature.

## Git history and submission

The repository includes separate setup, auth, country-data, offline-persistence, UI, fixes, and documentation commits. The first implementation was created in one working session; the timestamps are real. Additional review, emulator verification, and improvements should be committed as they happen across the remaining assignment period. Do not fabricate dates or rewrite history to suggest work happened earlier.

Before submitting, publish the repository publicly, verify a clean clone can run, personalise the Key decisions section, finish the native test checklist, review `AI_USAGE.md`, and record the narrated video (at most 3 minutes). Upload the repository and video links through the course's submission channel. A release APK is optional.

To build an optional Android APK with Expo's build service after configuring your own Expo account/project:

```bash
npx eas-cli@latest build --platform android --profile preview
```

This requires your sign-in and build-service access; no remote build or publication has been performed automatically.

## Credits

- Country data and flags: REST Countries / FlagCDN, as returned by the API.
- Authentication demonstration: DummyJSON.
- Interface icons: Feather via `@expo/vector-icons`.
- Bundled destination photography: Unsplash. Individual source URLs are recorded in [asset credits](docs/ASSET_CREDITS.md).
- Roam brand mark: a navigation-arrow drawing created for this project.
