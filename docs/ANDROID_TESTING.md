# Run Roam on the Android emulator

## Installed local setup

- Android SDK: `/home/thanushiyan/Android/Sdk`
- Java 17: `/home/thanushiyan/Android/jdk-17`
- Virtual device: `Roam_API_35`, using a Pixel 7 profile and Android 15 (API 35), x86_64
- Android build platform: API 37.0; build tools 37.0.0; NDK 27.1.12297006
- Hardware acceleration: KVM checked and usable
- The emulator automatically selects software graphics on this machine; CPU virtualization still uses KVM.

The project wrapper `scripts/android-env.sh` finds this installation without changing your shell profile. An existing `ANDROID_HOME`/`ANDROID_SDK_ROOT` or `JAVA_HOME` setting takes precedence.

## Start and open the app

From a terminal:

```bash
cd /home/thanushiyan/Desktop/Roam
npm run android:emulator
```

Leave the emulator running. In another terminal, launch the already installed app:

```bash
cd /home/thanushiyan/Desktop/Roam
npm run android:launch
```

You can also open **Roam** from the emulator's app launcher.

To rebuild and install the standalone native app after code changes:

```bash
npm run android:offline -- --device emulator-5554
```

This is a release-variant build with the JavaScript and assets bundled into the APK. It does not start Metro and does not need Expo Go or an internet connection to load the app's own code. Initial sign-in and country download still require internet. The local APK uses the generated development signing key and is intended for testing, not a signed Play Store submission.

The first native build is memory intensive. On this machine, keep the emulator closed during a completely fresh native compilation. The environment wrapper limits Gradle parallelism, runs Kotlin compilation in process, and avoids keeping the Gradle daemon alive afterward. Existing custom `GRADLE_OPTS` are respected. The initial build ran low on memory while the emulator was also open; subsequent verification builds were performed with it stopped.

To build just the local emulator APK while the emulator is closed, after native project generation:

```bash
bash scripts/android-env.sh bash -c 'cd android && ./gradlew app:assembleRelease -PreactNativeArchitectures=x86_64 -Pkotlin.compiler.execution.strategy=in-process --max-workers=2 --no-daemon'
```

Then start the emulator, install `android/app/build/outputs/apk/release/app-release.apk` using adb, and launch Roam. The shorter `android:offline` command remains convenient for incremental builds with an emulator already running.

The first verification build targets x86_64 for the local emulator. A phone may require a different architecture; use a normal all-architecture build or Expo build service for a distributable APK.

For active development with Metro, use `npm run android`. For the Expo Go flow, use `npm run android:go`. Use the standalone app for the strict offline restart test.

## Test a real offline restart

1. Open Roam while the emulator has internet.
2. Fill the public demo account (`emilys` / `emilyspass`) and sign in.
3. Wait for the countries to load. Save at least two favourites and open their details.
4. Turn on airplane mode inside the emulator, and ensure Wi-Fi is off too. The host computer's connection can stay on.
5. Confirm Roam's offline banner appears and the list, search, filters and favourites still work.
6. Fully stop the Roam process without clearing its data:

   ```bash
   bash scripts/android-env.sh adb shell am force-stop com.thanushiyan.roam
   ```

7. Reopen Roam from its icon or `npm run android:launch`.
8. Confirm the signed-in name, downloaded catalogue and favourites restore. Open saved country details while still offline.
9. Remove or add a favourite while offline, stop/reopen again, and verify that change remains.
10. Turn off airplane mode and enable Wi-Fi. Observe the automatic refresh while the saved data remains available.

**Do not uninstall Roam or use Clear storage** during this test: those actions intentionally erase app data. Force-stop closes the process while preserving storage.

## Optional terminal network controls

These commands affect the emulator selected by adb, not the host computer. If more than one Android device is connected, set `ANDROID_SERIAL` first or pass `-s <serial>` to adb. The current emulator normally appears as `emulator-5554` in `adb devices`.

Disable internet:

```bash
bash scripts/android-env.sh adb shell cmd connectivity airplane-mode enable
bash scripts/android-env.sh adb shell svc wifi disable
bash scripts/android-env.sh adb shell svc data disable
```

Restore it:

```bash
bash scripts/android-env.sh adb shell cmd connectivity airplane-mode disable
bash scripts/android-env.sh adb shell svc wifi enable
bash scripts/android-env.sh adb shell svc data enable
```

Use `bash scripts/android-env.sh adb shell pidof com.thanushiyan.roam` before and after a force-stop/relaunch to confirm a new app process was started.

## If tools are missing on another computer

Install Android Studio or the official Android command-line tools, an Android SDK platform, build tools, emulator, and a compatible x86_64 system image. Create an AVD named `Roam_API_35` or adjust the emulator script to match your AVD. Install a supported JDK. See the official [Expo emulator setup](https://docs.expo.dev/workflow/android-studio-emulator/) and [Android SDK tools](https://developer.android.com/studio#command-line-tools-only).

Native screenshots and observed test results are recorded in `VERIFICATION.md` once the standalone build has been exercised.

## NVIDIA laptop graphics workaround (13 December review)

On the original Ubuntu hybrid-graphics laptop, the NVIDIA RTX 3050 and driver 595.112.07 communicate correctly, and installed/loaded driver versions match. KVM is available. The emulator’s automatic renderer selected software (SwiftShader/llvmpipe), warned about GPU compatibility and later logged invalid graphics-buffer errors. This was not evidence that the NVIDIA module was missing. Kernel boot logs contain platform firmware/power telemetry warnings, so this focused test is not a complete hardware health certification.

With the existing emulator closed, use the tested NVIDIA-specific launch option:

```bash
npm run android:emulator:nvidia
```

In another terminal, run `npm run android:launch`. Do not launch two instances of `Roam_API_35` at once. The already-running test instance uses this configuration.

This command uses NVIDIA PRIME render offload, explicitly selects the host GPU, disables the emulator’s Vulkan feature, and cold-boots without loading or saving a Quick Boot snapshot. It preserves the virtual device’s app data, session and favourites. Each boot may take longer than a working Quick Boot snapshot. The ordinary `android:emulator` command remains available for other graphics setups.

Observed: emulator log identified the NVIDIA OpenGL renderer, `nvidia-smi` listed its process using 289 MiB of GPU memory, and Android completed the cold boot in 12.724 seconds. Roam was at Login during this check; password controls and registration/back navigation were tested without signing in. No app data was cleared. The earlier saved-country checks remain documented separately. This is a functional check, not a before/after performance benchmark. No driver installation, global GPU mode change or reboot was needed.

References: [NVIDIA PRIME render offload](https://download.nvidia.com/XFree86/Linux-x86_64/595.112.07/README/primerenderoffload.html), [Android emulator graphics troubleshooting](https://developer.android.com/studio/run/emulator-troubleshooting).

The NVIDIA launch command also sets `QT_QPA_PLATFORM=xcb`, matching the tested X11/XWayland window setup. The emulator can print an early GPU compatibility error even when an explicit host override subsequently initializes the NVIDIA renderer. Check the later Graphics Adapter line, Android boot completion and actual responsiveness rather than treating that one line as proof of a failed boot. A missing Qt Wayland-plugin warning is avoided by the explicit xcb setting.
