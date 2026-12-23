# check.sh "ids": build old copies, compare play (needs /tmp/T4.json), touch-test both ways
cd /home/claude/didactic-adventure/pixel-pocket/originals; mkdir -p /tmp/oldh
cp idle.js /tmp/new_idle.js; git show f91d284f:./idle.js > idle.js  # the shop kit from before the art upgrade
for i in $1; do cp $i/game.js /tmp/new_$i.js; cp $i/meta.json /tmp/new_$i.json; cp /tmp/old/$i.js $i/game.js; git show HEAD:./$i/meta.json > $i/meta.json; done; python3 ../tools/build_originals.py $1 >/dev/null
for i in $1; do cp ../site/games/$i/index.html /tmp/oldh/$i.html; cp /tmp/new_$i.js $i/game.js; cp /tmp/new_$i.json $i/meta.json; done; cp /tmp/new_idle.js idle.js; python3 ../tools/build_originals.py $1 >/dev/null
node ../tools/dev/redraw/same4.js
cd ..; node tools/dev/touch.js 3 $1 | grep -v deck; W=844 H=340 node tools/dev/touch.js 3 $1 | grep -v deck
