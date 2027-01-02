#!/bin/sh
# npm run plays: all browser plays from one queue, four at a time (more are slower), then the sheet of all screens. Every play has its own ports.
out="${TMPDIR:-/tmp}"
export out
rm -f "$out/plays-failed"
# The long ones first.
printf '%s\n' play next dinner night apply named remark pages keys late | xargs -P 4 -I{} sh -c '
  began=$(date +%s)
  node "test/{}.mjs" > "$out/play-{}.log" 2>&1 || { echo "FAILED: {}"; tail -5 "$out/play-{}.log"; touch "$out/plays-failed"; }
  echo "{} $(($(date +%s) - began))s"'
# Only pictures of this run: an old one would hide what has changed.
node test/sheet.mjs 0.1 && [ ! -e "$out/plays-failed" ]
