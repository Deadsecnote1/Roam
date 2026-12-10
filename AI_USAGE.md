# AI usage record

Student index: **234203**. Project: **Roam**, IN3210 Assignment 2.

## Assistance used

OpenAI Codex helped analyse the assignment, identify the Travel & Countries domain and Offline-first twist, plan architecture, scaffold Expo, implement TypeScript screens and Redux logic, draft tests and documentation, and investigate build/test errors. It also ran live API checks and a mobile-sized browser preview.

The student selected Linux with an Android emulator, accepted Expo, and requested a simpler KAYAK-inspired design. The student must understand and review every submitted line; generated material is not a substitute for the narrated technical walkthrough.

## Changes and corrections made during development

### Student correction: missing feature checkpoints

The student explicitly pointed out the assignment's requirement for feature-based commits while implementation was underway. Codex had allowed several features to accumulate without checkpoints after the starter commit. In response, the accumulated work was separated into focused setup, authentication, country data/favourites, offline persistence, and UI commits. Subsequent fixes and documentation were committed separately as they were completed.

This was a correction to the development process. Those initial feature commits share one real development date; they do not prove development across several days. Further genuine changes and native verification should be committed when they happen. No timestamps were backdated.

### Technical corrections made by Codex while checking its output

- The original plan proposed direct React Navigation setup. The generated project's guidance required Expo Router, so implementation uses protected Router groups and typed routes. Router is permitted by the assignment.
- Offline data was explicitly persisted separately from RTK Query's transient cache, so a full app restart can restore country records and complete favourites.
- Secure-storage reads, writes, and deletion were serialized, and incomplete writes are cleaned up, to prevent a partially written session from being restored.
- Initial component-test code used synchronous rendering. The installed React Native Testing Library version uses asynchronous rendering/events, so the test was corrected to await them.
- Native bundling identified the need for Expo's explicit asset support; compatible dependencies were added and the Android bundle was exported again.

These are recorded as AI-made corrections, not falsely attributed to the student.

## Student review before submission

- Review and explain protected routes, API adaptation, Redux listeners, secure token storage, per-user favourites, disk hydration, and reconnect handling.
- Rewrite the README's Key decisions in your own words.
- Complete native emulator/device checks and record what you observed.
- Add any further correction you personally make, with a concrete before/after description and reason.
- Record the final tools actually used and remove any inaccurate statement from this record.

Native emulator results actually observed by Codex are recorded in `docs/VERIFICATION.md` and `docs/NATIVE_TEST_RESULTS.json`. No personal student code review, public repository upload, or narrated video is claimed on the student's behalf.

## Android setup and native verification follow-up

At the student's request, Codex installed local Android tools and Java, created a Pixel emulator, compiled a standalone x86_64 APK, and exercised real native persistence. It verified full-process offline restoration, offline favourite edits surviving another restart, reconnection refresh, and logout/re-login behaviour. Native screenshots and a record of process IDs and catalogue timestamps were saved.

Native screenshots exposed system-bar overlap and duplicate safe-area padding that the browser preview had not revealed. Codex corrected the screen insets and status-bar styles, rebuilt the APK, and repeated the native checks. These are AI-made implementation corrections. The student should review and explain them in the walkthrough.

The first cold build caused memory pressure while the emulator was open. Subsequent builds ran with the emulator stopped, and conservative build settings were added. This limitation is documented in the Android testing guide.
