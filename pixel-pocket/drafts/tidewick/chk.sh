cd "$(dirname "$0")"; cat gfx.js land.js data.js scene.js models.js sim.js life.js audio.js things.js ui.js > /tmp/all.js; node --check /tmp/all.js 2>&1 | grep -v "^    at\|^$\|Node.js" | cut -c1-300
