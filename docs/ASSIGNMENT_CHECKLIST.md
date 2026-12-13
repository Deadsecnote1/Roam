# Assignment coverage: IN3210, index 234203

Deadline in the brief: **13 December 2026, 11:59 PM**. Confirm the submission portal's timezone and upload channel.

## Required implementation

| Requirement                                       | Implementation / evidence                                             |
| ------------------------------------------------- | --------------------------------------------------------------------- |
| Travel & Countries                                | REST Countries catalogue, details and travel wishlist                 |
| Register and login                                | `features/auth/AuthScreens.tsx`, form schemas, DummyJSON thunks       |
| Input validation and API feedback                 | React Hook Form + Zod, inline field errors and notices                |
| Show authenticated name                           | Home greeting and Profile                                             |
| Secure tokens; logout clears session              | `shared/storage/session.ts`, native SecureStore, `authSlice.ts`       |
| Separate authentication flow                      | Root `Stack.Protected` route groups                                   |
| Bottom tabs                                       | Explore (Home), Favourites, Profile                                   |
| Typed Home → Details navigation                   | Generated typed Expo Router routes, `countryCode` search parameter    |
| Home cards: image/icon, title, description/status | Photo/flag/globe, country name, capital, region                       |
| Loading, error with retry, empty states           | Home and Details screen states                                        |
| Details receives an ID and owns data loading      | `getCountry(countryCode)` query, live or persisted resolution         |
| Redux Toolkit and async logic                     | Slices, RTK Query countries, auth thunks, store listeners             |
| Favourite toggle from list and details            | Shared favourite control and Details action                           |
| Persistent favourites                             | Complete records grouped by user ID in AsyncStorage                   |
| Consistent theme tokens                           | `shared/theme/theme.ts`                                               |
| Feather interface icons                           | Shared Icon and IconButton components; tab icons                      |
| Responsive design and touch targets               | Adaptive card columns, keyboard-safe auth, 48 dp controls             |
| TypeScript and feature folders                    | `src/features`, typed models, route wrappers                          |
| ESLint with no errors                             | `npm run lint`                                                        |
| At least three meaningful tests                   | Jest validation, reducers, persistence, API adapter and storage tests |
| Offline last loaded list                          | Validated, versioned catalogue snapshot restored before routes        |
| Offline all favourites                            | Complete country records retained and usable without requests         |
| Offline banner                                    | NetInfo and ConnectionBanner                                          |
| Refresh after reconnection                        | Runtime connectivity bridge invalidates active API queries            |

## Chosen bonus

Remembered **dark mode** in Profile. A component test is also included for quality, but do not assume bonus marks stack beyond the brief's limit.

## Native manual acceptance checks

Checked items were observed in the standalone Android emulator; see VERIFICATION.md. Unchecked items remain for broader native review.

- [x] Start from a clean app install; offline first-run explains the need to connect.
- [x] Invalid login and registration show useful errors without crashing.
- [x] Sign in using the public demo account and confirm the authenticated name.
- [x] Browse cards, search by country/capital, apply a region filter and test no matches.
- [x] Open a country by ID and toggle its favourite status on both list and details.
- [x] Save at least two countries, disable emulator Wi-Fi and mobile data, then fully force-stop and reopen the app.
- [x] Confirm the previous session restores locally, the last catalogue remains, and every favourite opens offline.
- [x] Remove/add favourites while offline, force-stop again, and confirm those changes persist.
- [x] Reconnect and observe a refresh without duplicate cards or lost favourites.
- [x] Switch to dark mode, force-stop/reopen, and confirm the setting remains.
- [x] Sign out; Android Back must not reopen authenticated screens.
- [x] Sign in again as the same user; favourites remain. Another demo user must have a separate wishlist.
- [x] Check a small screen, larger screen, landscape, keyboard display, text scaling and icon labels (limited emulator/source review; no TalkBack or physical-device claim).
- [x] Ensure no token/password is written to AsyncStorage or application logs.
- [x] Run `npm run check` and `npx expo-doctor` on the submitted revision.

For a full process restart while retaining app data, an installed standalone build can be stopped with `adb shell am force-stop com.thanushiyan.roam`. Expo Go uses a different host package, so use its actual installed package or close/relaunch Expo Go. Do not use **Clear storage** or uninstall: those intentionally remove the app's persisted data.

## Submission tasks

- [x] Repository created and existing feature history pushed to `https://github.com/Deadsecnote1/Roam` without squashing.
- [x] Genuine feature/fix/documentation history retained; review and dependency fixes committed on 13 December after the 10 December implementation. Keep any further work as real commits.
- [x] Student supplied three rewritten Key decisions; their wording is in README with minor technical edits and AI assistance disclosed. Fresh-checkout setup was verified.
- [x] AI usage record updated with the real student correction, reviewed decisions and student-supplied narration; no independent authorship or extra personal corrections are invented.
- [x] Capture Login, Home, Details, Favourites and offline-twist screenshots from the emulator.
- [x] Final video prepared with the student’s voice: app flow plus code walkthrough, 2:58.5 total. Upload remains a separate step.
- [x] Confirm a clean clone installs and runs using the README.
- [ ] Upload the video and submit repository/video links through the course portal; acceptance after the stated deadline is unverified.
- [ ] Optional: build and attach a release APK to a GitHub release.

## Marking priorities

| Area                                                    | Marks |
| ------------------------------------------------------- | ----: |
| Authentication and validation, including secure storage |    15 |
| Navigation and typed parameters                         |    10 |
| API integration and display states                      |    15 |
| State management and persistence                        |    15 |
| Offline-first twist                                     |    10 |
| UI/UX and responsiveness                                |    10 |
| Code quality, TypeScript, lint and tests                |    15 |
| Git history, README and Key decisions                   |     5 |
| Demo video with app flow and technical walkthrough      |     5 |
| Total                                                   |   100 |

See [SUBMISSION_AUDIT.md](SUBMISSION_AUDIT.md) for the final local results and remaining submission tasks. Completed technical checks do not replace the student’s own explanations, public repository or narrated video.
