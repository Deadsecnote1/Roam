#!/usr/bin/env bash
set -euo pipefail

# Resolve the local Android setup without changing the user's shell profile.
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
if [[ -z "${JAVA_HOME:-}" && -x "$HOME/Android/jdk-17/bin/java" ]]; then
  export JAVA_HOME="$HOME/Android/jdk-17"
fi
if [[ -n "${JAVA_HOME:-}" ]]; then
  export PATH="$JAVA_HOME/bin:$PATH"
fi
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"

if [[ ! -x "$ANDROID_HOME/platform-tools/adb" ]]; then
  echo "Android tools not found at $ANDROID_HOME. See docs/ANDROID_TESTING.md." >&2
  exit 1
fi
exec "$@"
