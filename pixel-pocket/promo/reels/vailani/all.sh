#!/bin/bash
# all.sh : films every shot (four at a time), records the sound and joins them. Results: $OUT/<reel>_done.mp4
cd "$(dirname "$0")"; R=${*:-pick grow falls race mist night family}
for r in $R; do n=$(awk "/^  $r: \\{/{on=1;next} on&&/^  [a-z]+: \\{/{exit} on&&(/^    \\{ d:/||/^    END\\(/){c++} END{print c}" reels.js); for ((i=0;i<n;i++)); do echo shot $r $i; done; echo audio $r; done | xargs -P 4 -L 1 node film.js
for r in $R; do node film.js join $r; done
