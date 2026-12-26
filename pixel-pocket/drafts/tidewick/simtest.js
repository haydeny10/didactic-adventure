const fs = require('fs'); global.SRC = ['land.js', 'data.js', 'sim.js', 'walls.js', 'fleet.js', 'lords.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n');
