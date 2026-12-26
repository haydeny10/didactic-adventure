const fs = require('fs'); global.SRC = ['land.js', 'data.js', 'setup.js', 'sim.js', 'walls.js', 'fleet.js', 'lords.js', 'help.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n');
