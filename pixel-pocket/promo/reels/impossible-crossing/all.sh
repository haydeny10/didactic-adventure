#!/bin/bash
# all.sh [reels] : films every shot (four at a time), records the sound and joins them. Results: $OUT/<reel>_done.mp4
cd "$(dirname "$0")"; R=${*:-levels tries cat perfect roast close}
for r in $R; do rm -f $OUT/${r}_*.mp4; n=$(node film.js len $r | awk 'NR==1{print NF-2}'); for ((i=0;i<n;i++)); do echo shot $r $i; done; echo audio $r; done | xargs -P 4 -L 1 node film.js
for r in $R; do node film.js join $r; done
