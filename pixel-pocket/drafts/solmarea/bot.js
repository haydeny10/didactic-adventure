/* a patient player that builds what the town is short of. node bot.js minutes [seconds between moves] */
const fs = require('fs'), vm = require('vm'); globalThis.ARG = process.argv; vm.runInThisContext('let T={};const {floor,min,max}=Math;' + ['grid', 'data', 'story', 'sim', 'botcore'].map(f => fs.readFileSync(__dirname + '/' + f + '.js', 'utf8')).join('\n').replace("'use strict';", ''));
if (process.argv[4]) fs.writeFileSync(process.argv[4], globalThis.DUMP);
