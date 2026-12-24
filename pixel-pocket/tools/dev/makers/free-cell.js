// finds deals of Free Cell that can be won and writes them into the game: node tools/dev/makers/free-cell.js (from pixel-pocket)
// It borrows the rules between /*<*/ and /*>*/ in the game, so a change there means running this again.
const fs = require('fs'), P = 'originals/free-cell/game.js', src = fs.readFileSync(P, 'utf8');
const f = new Function(src.split('/*<*/')[1].split('/*>*/')[0] + ';return { deal, solve };')(), out = [];
for (let i = 0; i < 24; i++) { const top = i < 8 ? 8 : i < 16 ? 10 : 13, n = i < 8 ? 6 : i < 16 ? 7 : 8; for (let s = i * 1000 + 1; ; s++) { const r = f.solve(f.deal(s, top, n), top === 13 ? 1500 : 700, 60000); if (r && r.win && r.w.length >= [16, 26, 38][Math.floor(i / 8)]) { out.push([s, r.w.length]); console.error(i + 1, s, r.w.length); break; } } }
fs.writeFileSync(P, src.replace(/\/\*D\*\/.*?\/\*D\*\//, '/*D*/' + JSON.stringify(out) + '/*D*/'));
