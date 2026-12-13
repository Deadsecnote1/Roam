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

## Submission review follow-up

Codex performed a fresh local clone installation, TypeScript/lint checks, 21 tests across seven suites, Expo Doctor (20/20), and Android/iOS/web exports. This is a local clone verification, not proof of a public GitHub repository.

The review found and corrected three implementation issues: inconsistent use of shared type/spacing tokens and the theme switch’s touch area; accepting empty token strings in a server response; and saved favourite facts becoming stale after a successful catalogue/detail refresh. Tests now verify invalid sessions are rejected before secure storage, temporary revalidation failures retain the local session, and refreshed facts preserve favourite membership and account isolation. These were AI-made fixes and have separate real Git commits.

Native audit checks used a separate clean emulator so the original emulator’s saved countries were preserved. Observations included first-run offline guidance, invalid login/registration feedback, dark mode surviving a full offline process restart, two demo accounts keeping separate favourites, capital search with region filtering, empty-search recovery, and a small-screen capture with enlarged text. Detailed evidence and limits are recorded in the submission audit.

When asked for personal Key decisions, the student said they did not yet understand the choices and asked for an explanation. Codex supplied teaching notes in `docs/UNDERSTANDING_ROAM.md`. These notes and the current README explanations remain AI-assisted implementation descriptions; they are not falsely claimed to be the student’s own reasoning. The student must review and explain the choices before submission.

A fresh review on 13 December found that Expo’s recommended Expo/Router versions had changed. Codex aligned them with `expo install`, repeated checks and rebuilt the standalone app. The updated versions, evidence and remaining transitive dependency audit findings are documented in `docs/VERIFICATION.md`.

Codex later investigated emulator responsiveness: a host-level NVIDIA check confirmed the driver was loaded and usable, while emulator logs showed a software-renderer fallback. A NVIDIA-specific hardware launch option was added, with Vulkan and Quick Boot snapshots disabled for this workaround. The emulator then identified the RTX 3050 renderer, and login/registration controls responded in a short native test. This is not a long-term stability or comparative performance benchmark; system drivers were not changed.

A follow-up screenshot showed that the terminal launcher omitted the Qt X11 setting used in the successful test service. Codex corrected the launch command to include `QT_QPA_PLATFORM=xcb`. The running emulator reported completed boot and NVIDIA graphics initialization despite an earlier compatibility message.

## Silent video preparation

At the student’s request, Codex captured the real Android app flow and an isolated window of the installed VS Code, edited the captures into a silent 2:55 video, and prepared a timestamped voiceover script and optional subtitles. The app footage includes demo sign-in, saving France, a full process stop/reopen with emulator networking disabled, offline details, and a separate Profile/theme shot. Waits and transitions were edited for timing; the app screens, code and terminal check results are real captures. A timing mismatch caught during review was corrected before delivery.

The recording and narration draft are AI-assisted. The student must add their own voice, review and understand the explanations, and export the final narrated video within three minutes. No student narration or completed narrated submission is claimed. The narration cues are preserved in `docs/VIDEO_VOICEOVER.txt`.

## Narration synchronization follow-up

The student supplied their own recorded narration. At their request, Codex used local speech transcription and pause detection to align the original Android and VS Code captures with that recording. The revised video shows only the app and the VS Code window, with no added titles, captions, decorative graphics or music. Four seconds of detected silent pauses were removed to produce a 2:58.5 video; the voice remains at its original speed, and the original input file was preserved. No replacement speech was synthesized.

## Final Key decisions review

After receiving explanations of the technologies, the student requested suggested README decisions for verification. Codex drafted five explanations covering Expo/Router, Redux Toolkit/RTK Query, explicit offline snapshots, separate credential storage and country-code navigation. The student explicitly approved those suggested explanations and asked to finalize the project. Codex applied that approved wording to the README. These paragraphs were AI-assisted and student-reviewed; the record does not claim they were independently written by the student. The student also supplied the voice used in the final narrated video.

## Student-supplied decision explanations

The student subsequently supplied three rewritten explanations covering Expo/Router, Redux Toolkit/RTK Query and storage. Codex preserved that wording in the README with small technical edits: SecureStore uses operating-system-protected encrypted storage, but hardware-backed protection is not guaranteed on every device; offline access covers previously downloaded data rather than first-time authentication or registration. The wording about restart restoration refers to saved data, not restoring an exact navigation position. The earlier AI-assisted examples and drafting history remain disclosed.
