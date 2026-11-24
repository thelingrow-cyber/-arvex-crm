#!/bin/bash
# render em pedaços (pouca RAM) → output.mp4 → mix
cd "$(dirname "$0")"
rm -f parte-*.mp4 partes.txt
for r in "0 13" "13 26" "26 39" "39 50.5"; do set -- $r
  npx hyperframes render public --workers 1 --start $1 --end $2 -o "parte-$1.mp4" --quiet 2>&1 | tail -2 || exit 1
  echo "file 'parte-$1.mp4'" >> partes.txt
done
ffmpeg -v error -y -f concat -safe 0 -i partes.txt -an -c copy output.mp4 && node ../../videos/2026-11-cindy-black-trailer/build.cjs --mix && rm -f parte-*.mp4
