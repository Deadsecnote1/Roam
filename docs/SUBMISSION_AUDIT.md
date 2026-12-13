# Roam submission review — index 234203

Review completed locally on 13 December 2026. The brief's deadline is 13 December 2026 at 11:59 PM; confirm the course portal's timezone. **The app and supporting evidence are prepared locally. Submission itself is not complete.**

## Verified

- Travel & Countries domain and Offline-first twist are implemented.
- Final code revision `be55753`: TypeScript, ESLint and 21 meaningful tests across seven suites pass.
- A fresh local clone installs with `npm ci`, passes checks, and exports Android, iOS and web bundles. Expo Doctor passes 20/20. This is not a public GitHub clone or an iOS device test.
- Standalone Android release variant rebuilt successfully in 2m 16s, with embedded JavaScript/assets and no Metro requirement. It targets the x86_64 emulator and uses the local debug signing key, not a production signing identity.
- Earlier native process-restart tests restore the secure session, all 250 downloaded countries and favourites with no active network. Offline favourite edits survive another restart; reconnection refreshes the catalogue.
- Separate clean native audit verified first-run offline guidance, login/registration validation, remembered dark mode after force-stop/reopen, separate wishlists for two public demo accounts, capital search plus region filter, and empty-search recovery.
- Required Login, Home, Details, Favourites and offline screenshots are in `docs/screenshots` and linked in README. Additional native audit screenshots are included.
- A 360 × 800 dp native capture at 1.3 text scaling was reviewed. Browser layouts were previously reviewed at 320, 390 and 1280 px. Native landscape scrolling and an 800 × 1280 dp larger display were also reviewed; cards remained reachable and the larger display used two columns. No physical-device, iOS or TalkBack certification is claimed.
- Source storage review and tests confirm ordinary snapshots exclude tokens/passwords; native credentials use SecureStore. No application logging calls were found in source. This is a focused review, not a penetration test.
- Git integrity passes. Source and documentation are split into genuine feature/fix/test commits. Early implementation checkpoints were made late in one session; history was not backdated. Keep future work as real commits and do not squash everything for submission.

## Final preparation update — 14 December 2026

- The student supplied three rewritten Key decisions after reviewing AI-assisted examples. Their wording is in the README with minor technical edits; the assistance and drafting history are disclosed in `AI_USAGE.md`.
- The existing feature history was pushed to [Deadsecnote1/Roam](https://github.com/Deadsecnote1/Roam). The local and remote commit matched when checked after the student's push.
- The student supplied their voice recording. The final video was aligned to that narration and verified at **2:58.5**, with plain Android and VS Code footage and an AAC audio track. Four seconds of detected pauses were removed; the original audio was preserved.
- The local video is prepared. Its upload and share permissions, the final portal submission, and portal acceptance remain unverified. The stated deadline has passed; the portal or lecturer determines acceptance.

## Remaining submission actions

1. Upload the final narrated video to a shareable location and test the link while signed out.
2. Submit the repository and video links through the course portal and retain the submission receipt.
3. Optionally attach a release APK to a GitHub release; this is not a required replacement for either link.

## Changes made during this review

- Used shared theme/type/spacing tokens more consistently and ensured the dark-mode switch has a 48 dp target.
- Rejected incomplete server sessions before authenticating or overwriting secure storage.
- Refreshed saved country facts after successful API responses while preserving wishlist membership and account isolation.
- Added regression tests, portable fresh-checkout setup instructions, plain-language teaching notes and native evidence.

See `VERIFICATION.md`, `NATIVE_TEST_RESULTS.json` (baseline) and `SUBMISSION_TEST_RESULTS.json` (submission audit) for evidence and tested revisions. Screenshots from different test runs are labeled by scenario; they are not asserted to come from one uninterrupted session.
