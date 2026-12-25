// lists EVERY game in the store, ours and other people's, with its kind: run this before choosing new games.
//   node tools/dev/names.js [word]     (from pixel-pocket)
const h = require('fs').readFileSync('site/index.html', 'utf8'), w = (process.argv[2] || '').toLowerCase(), l = h.split(/\n    \{id: ?'/).slice(1).map(s => { const g = k => { const m = s.match(new RegExp(k + ": ?([\"'])([^]*?[^\\\\])\\1")); return m ? m[2] : ''; }; return [s.slice(0, s.indexOf("'")), g('name'), /own: ?true/.test(s.slice(0, 400)) ? 'ours' : g('by'), g('text').slice(0, w ? 200 : 90)].join(' | '); });
console.log(l.filter(x => !w || x.toLowerCase().includes(w)).join('\n')); console.log(l.length, 'games');
