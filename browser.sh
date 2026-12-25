#!/bin/bash
# Headless Chrome that works inside the gamedev sandbox (set up by Simona).
#   ./browser.sh --screenshot=shot.png --window-size=1280,900 http://localhost:8123
#   ./browser.sh --remote-debugging-port=9333 http://localhost:8123 &     drive it over CDP
# Its profile and temp files stay in .browser/, which is not committed.
D="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$D/.browser/home" "$D/.browser/t"
HOME="$D/.browser/home" TMPDIR="$D/.browser/t" MAC_CHROMIUM_TMPDIR="$D/.browser/t" exec "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --no-sandbox --disable-gpu --disable-crash-reporter --disable-breakpad \
  --no-first-run --user-data-dir="$D/.browser/profile" "$@"
