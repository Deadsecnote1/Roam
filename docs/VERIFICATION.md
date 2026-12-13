# Verification record

Initial development and baseline verification: **10 December 2026**. Submission review resumed **13 December 2026**. These results distinguish automated checks, browser observations, and actual standalone Android emulator tests.

## Automated code checks

| Check                                                          | Observed result                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `npm run typecheck`                                            | Passed, including after Expo generated the typed route declarations             |
| `npm run lint`                                                 | Passed with no errors                                                           |
| `npm test`                                                     | 7 suites passed; 21 tests passed (final source `be55753`)                                                |
| `npx expo-doctor`                                              | All 20 checks passed                                                            |
| `npx expo export --platform web`                               | Browser bundle exported successfully                                            |
| `npx expo export --platform android --output-dir dist-android` | Native Android JavaScript/Hermes bundle and assets exported successfully        |
| `npx expo export --platform all --output-dir dist-final`       | Final Android, iOS and web bundles exported successfully after the visual fixes |

An exported JavaScript bundle alone is not a native acceptance test. SecureStore and AsyncStorage are mocked in Jest; the standalone APK tests below additionally exercised their real Android implementations.

## Tests included

- `validation.test.ts`: required login inputs, username trimming, registration email/password/username rules, password confirmation.
- `countries.test.ts`: missing optional API fields, invalid/empty catalogue rejection, duplicate removal, local search combined with region.
- `favourites.test.ts`: complete favourite snapshots, toggling, user isolation, and refreshing saved facts without changing membership.
- `offline.test.ts`: a fresh store restores disk data and the secure user; tokens are excluded from the ordinary snapshot; offline details resolve without fetch; failed refreshes retain the previous list; corrupt storage and write failures are reported.
- `session.test.ts`: secure token restoration, logout clearance, incomplete-write cleanup and rejecting invalid tokens before overwriting a valid session.
- `auth.test.ts`: reject incomplete server sessions and retain a locally restored session during temporary network revalidation failure.
- `components.test.tsx`: accessible password visibility control and visible validation feedback using React Native Testing Library.

## Live services

The real DummyJSON login and authenticated-user endpoints returned HTTP 200 during browser verification. The selected REST Countries list returned 250 countries, and country details loaded separately using country IDs.

No authentication backend was substituted with a fake local login implementation. Registration remains the service's explicitly documented simulated operation.

## Browser scope

A separate isolated Chromium browser was used to exercise the built app at mobile dimensions. Main app data was checked through the real UI and disk snapshot. Browser checks include online discovery, list/details favourites, offline navigation and local filtering, reconnection refresh, and a theme preference saved to disk. Full browser restart verification signs in again because the browser adapter deliberately keeps tokens in memory.

Unprefixed screenshots in `docs/screenshots` are browser-preview evidence. Files prefixed with `android-` are real captures from the installed standalone app in the Android emulator. Errors encountered while adjusting browser selectors matched hidden background routes; selectors were scoped to the active screen before repeating the checks.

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

## Standalone Android emulator results

A Pixel 7-profile emulator named `Roam_API_35` was created with Android 15/API 35, x86_64, and working KVM acceleration. Java 17 and the Android SDK/build tools were installed locally. A release-variant APK containing the JavaScript and assets was compiled, installed and launched without Expo Go or Metro.

The first cold build completed in 8m 9s. Incremental layout-fix builds completed in 36s and 32s. The APK targets x86_64 for this emulator; it is not an ARM phone build or a signed Play Store release.

| Native scenario                                | Observed result                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Real sign-in and initial catalogue download    | Emily's authenticated name and all 250 countries displayed                                 |
| Save countries online                          | Japan and Sri Lanka added to the wishlist                                                  |
| Disable Wi-Fi and mobile data in airplane mode | Android reported no active default network; Roam showed its offline banner                 |
| Fully stop/reopen the app offline              | A different process restored Emily, all 250 countries and both favourites                  |
| Open a restored favourite offline              | Sri Lanka details included its capital, Sri Jayawardenepura Kotte                          |
| Change favourites offline                      | Sri Lanka removed; France added from local search                                          |
| Fully stop/reopen after offline edits          | France and Japan restored; Sri Lanka stayed removed                                        |
| Restore connectivity                           | Offline banner disappeared and the saved catalogue update timestamp advanced automatically |
| Native logout and Android Back                 | Login displayed; Back/relaunch did not restore a signed-out session                        |
| Re-login to the same account                   | The two saved favourites remained                                                          |
| Final build, fully stop/reopen offline again   | Session, 250 countries and France/Japan restored in another new process                    |
| Runtime errors in the final process            | No AndroidRuntime or ReactNativeJS errors observed                                         |

Process IDs and the actual before/after refresh timestamps, APK SHA-256, architecture and tested source revision are preserved in [NATIVE_TEST_RESULTS.json](NATIVE_TEST_RESULTS.json). No passwords or tokens are included in that record.

The final app was left open on Favourites, with emulator internet disabled. The host computer's connection was not disabled. See [ANDROID_TESTING.md](ANDROID_TESTING.md) to repeat the test or restore emulator networking.

### Findings corrected during native verification

- Android's bottom navigation bar initially obscured the tab labels. Tab-bar height/padding now include the bottom inset.
- The offline banner now sits inside the top safe area, and nested tab screens avoid duplicate top/bottom padding.
- Native stack status-bar icon colours follow the app's theme.
- The first cold build put pressure on host memory and the system killed a browser process. Subsequent builds were performed with the emulator stopped; the wrapper now limits build parallelism, uses in-process Kotlin compilation and avoids leaving the Gradle daemon running. No other user applications were deliberately closed.

## Submission audit additions

The clean audit emulator verified first-run offline guidance, invalid login/registration feedback, remembered dark mode after an offline force-stop/reopen, native two-account wishlist isolation, capital search plus region filtering, no-match recovery, and a small display with 1.3 text scaling. The dark-mode process changed from 2030 to 3284. The theme switch measured 126 × 126 px at 420 dpi (48 × 48 dp). Screenshots are genuine device captures.

A separate fresh local checkout installed pinned dependencies with `npm ci`, passed the final 21 tests/typecheck/lint, and exported Android, iOS and web at source `be55753`. Expo Doctor passed 20/20. Exporting iOS is not an iOS device test.

See [SUBMISSION_AUDIT.md](SUBMISSION_AUDIT.md) and [SUBMISSION_TEST_RESULTS.json](SUBMISSION_TEST_RESULTS.json) for the final build/restart evidence and remaining scope. Public publication, the student’s own explanations and narrated video remain separate submission tasks.

### Final dependency alignment

On 13 December, a fresh Expo Doctor run detected newer recommended Expo/Router versions (19/20). Both packages were aligned using `expo install`, then all 21 tests, typecheck/lint and Expo Doctor (20/20) passed again. The updated lockfile also installed successfully in the fresh checkout. Earlier successful checks describe their earlier tested dependency versions; they were not reused as evidence for this update.

Native layout review included a 360 × 800 dp screen at 1.3 font scale, an 800 × 1280 dp display with two columns, and landscape scrolling to country cards. Automated native inspection uses accessible labels, but no TalkBack session or physical-device test is claimed.

`npm audit` reported 22 moderate transitive dependency findings (glob/minimatch), zero high and zero critical. Its suggested automatic fixes included breaking changes and an incompatible Expo downgrade; these were not applied to the validated SDK. This remains a dependency-maintenance limitation.

### Updated standalone APK final check

Source `be55753` built successfully in 2m 16s and was installed over the original app without clearing data. With Android reporting no active default network, a full force-stop/reopen changed process 6145 → 6279 and restored Emily, all 250 countries, and France/Japan. No AndroidRuntime or ReactNativeJS errors were present in the new process. The original emulator was left open offline. The final APK SHA-256 is recorded in `SUBMISSION_TEST_RESULTS.json`.

### Final documentation and narrated video preparation

On 14 December, the student approved five AI-assisted Key decisions explanations for the README. AI_USAGE records that review without claiming independent authorship. The final narrated video includes the student’s supplied voice and is 178.5 seconds, H.264 1920 × 1080 video with AAC audio; it decoded successfully. The existing Git history was pushed to `https://github.com/Deadsecnote1/Roam`. Video upload and portal submission remain unverified. These documentation updates do not change the previously tested app implementation.
