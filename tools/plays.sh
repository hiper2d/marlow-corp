#!/bin/sh
# npm run plays: all browser plays from one queue, four at a time (more are slower), then the sheet of all screens. Every play has its own ports.
# The long play of the first version goes in its six parts, so that none of the others has to wait for it.
out="${TMPDIR:-/tmp}"
export out
rm -f "$out/plays-failed"
# The long ones first.
printf '%s\n' next:desk next:phone dinner play:1 play:2 play:3 play:4 play:5 play:6 apply company night remark pages named keys late | xargs -P 4 -I{} sh -c '
  began=$(date +%s); name=$1; file=${name%%:*}; log="$out/play-$file${name#"$file"}.log"
  case $name in play:*) set -- "--part=${name#*:}";; *:*) set -- "${name#*:}";; *) set --;; esac
  node "test/$file.mjs" "$@" > "$log" 2>&1 || { echo "FAILED: $name"; tail -5 "$log"; touch "$out/plays-failed"; }
  echo "$name $(($(date +%s) - began))s"' _ {}
# Only pictures of this run: an old one would hide what has changed.
node test/sheet.mjs 0.1 && [ ! -e "$out/plays-failed" ]
