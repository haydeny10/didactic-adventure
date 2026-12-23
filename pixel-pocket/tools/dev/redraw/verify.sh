# usage: verify.sh "ids"   (reads /tmp/T.json: id -> [start, state, keys])
cd /home/claude/didactic-adventure/pixel-pocket/originals
for i in $1; do cp $i/game.js /tmp/new_$i.js; cp /tmp/old/$i.js $i/game.js; done; python3 ../tools/build_originals.py $1 >/dev/null
for i in $1; do cp ../site/games/$i/index.html /tmp/oldh/$i.html; cp /tmp/new_$i.js $i/game.js; done; python3 ../tools/build_originals.py $1 >/dev/null
node /tmp/same3.js | grep -v '^ *$'
cd ..; ids=$(echo $1); node tools/dev/touch.js 3 $ids | grep -v deck; W=844 H=340 node tools/dev/touch.js 3 $ids | grep -v deck
