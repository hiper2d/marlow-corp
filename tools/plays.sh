#!/bin/sh
# npm run plays: all browser plays side by side, then the sheet of all screens. About two minutes.
out="${TMPDIR:-/tmp}"
one() { node "test/$1.mjs" > "$out/play-$1.log" 2>&1 || { echo "FAILED: $1"; tail -5 "$out/play-$1.log"; touch "$out/plays-failed"; }; }
rm -f "$out/plays-failed"
(one next; one dinner; one apply) & one play & (one pages; one keys; one night; one named; one late; one remark) &
wait
# Only pictures of this run: an old one would hide what has changed.
node test/sheet.mjs 0.1 && [ ! -e "$out/plays-failed" ]
