# Verification record

Development date: **10 December 2026**. These results distinguish automated checks and browser observations from native-device checks that still need to be run.

## Automated code checks

| Check                                                          | Observed result                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `npm run typecheck`                                            | Passed, including after Expo generated the typed route declarations             |
| `npm run lint`                                                 | Passed with no errors                                                           |
| `npm test`                                                     | 6 suites passed; 16 tests passed                                                |
| `npx expo-doctor`                                              | All 20 checks passed                                                            |
| `npx expo export --platform web`                               | Browser bundle exported successfully                                            |
| `npx expo export --platform android --output-dir dist-android` | Native Android JavaScript/Hermes bundle and assets exported successfully        |
| `npx expo export --platform all --output-dir dist-final`       | Final Android, iOS and web bundles exported successfully after the visual fixes |

An exported Android bundle is not an installed APK or an emulator run. SecureStore and AsyncStorage are mocked in Jest; those tests verify application logic, while the real native integrations still require the emulator checklist.

## Tests included

- `validation.test.ts`: required login inputs, username trimming, registration email/password/username rules, password confirmation.
- `countries.test.ts`: missing optional API fields, invalid/empty catalogue rejection, duplicate removal, local search combined with region.
- `favourites.test.ts`: complete favourite snapshots, toggling, and user isolation.
- `offline.test.ts`: a fresh store restores disk data and the secure user; tokens are excluded from the ordinary snapshot; offline details resolve without fetch; failed refreshes retain the previous list; corrupt storage and write failures are reported.
- `session.test.ts`: secure token restoration, logout clearance and incomplete-write cleanup.
- `components.test.tsx`: accessible password visibility control and visible validation feedback using React Native Testing Library.

## Live services

The real DummyJSON login and authenticated-user endpoints returned HTTP 200 during browser verification. The selected REST Countries list returned 250 countries, and country details loaded separately using country IDs.

No authentication backend was substituted with a fake local login implementation. Registration remains the service's explicitly documented simulated operation.

## Browser scope

A separate isolated Chromium browser was used to exercise the built app at mobile dimensions. Main app data was checked through the real UI and disk snapshot. Browser checks include online discovery, list/details favourites, offline navigation and local filtering, reconnection refresh, and a theme preference saved to disk. Full browser restart verification signs in again because the browser adapter deliberately keeps tokens in memory.

Screenshots in `docs/screenshots` are browser-preview evidence, not emulator evidence. Errors encountered while adjusting browser selectors matched hidden background routes; selectors were scoped to the active screen before repeating the checks.

| Browser scenario                              | Observed result                                                                                |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Empty login submission                        | Required username/password errors displayed                                                    |
| Real demo login and browsing                  | Authenticated name, 250 countries and independent details loaded                               |
| List/details favourite controls               | Complete favourite remained visible in Favourites                                              |
| Offline detail navigation and favourite edits | Worked while browser networking was disabled                                                   |
| Offline search and no-match query             | Local results and a clear empty state displayed                                                |
| Reconnection                                  | A new catalogue request was observed automatically                                             |
| Theme preference                              | Dark mode was written to the persisted snapshot                                                |
| Full browser app restart and re-login         | Previously saved favourite restored                                                            |
| Simulated registration                        | Validation and successful real `/users/add` response handled                                   |
| Responsive layouts                            | Checked at 320px, 390px and 1280px; no document-wide horizontal overflow in the tested layouts |
| Application runtime errors                    | None observed in the completed browser flow                                                    |

## Still required on a native emulator/device

Android SDK/adb/emulator tools were not found in the development environment, so no emulator installation, native SecureStore execution, force-stop/reopen demonstration, APK signing, or device screenshot capture is claimed.

Follow the native manual checks in `ASSIGNMENT_CHECKLIST.md`, especially:

1. Sign in and download the catalogue while online.
2. Save multiple favourites.
3. Disable internet, force-stop and reopen the native app without clearing its data.
4. Confirm local session restoration, the list, every favourite and country details remain usable.
5. Modify favourites offline, restart again, then reconnect and observe refresh.
6. Verify logout and Android Back, as well as remembered dark mode.

Public repository publication, a clean-clone verification after publishing, and the student's narrated video are submission tasks and have not been performed automatically.
