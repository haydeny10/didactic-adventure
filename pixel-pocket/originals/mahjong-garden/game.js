/* Mahjong Garden - an original Pixel Pocket tile matching game */
const W = 320, H = 200, TW = 16, TH = 20, UX = 8, UY = 10, DZ = 3;
PP.screen(W, H, '#2a5a48');
const g = PP.x, K = '#1a1a1a';
function rect(out, x0, y0, c, r, z) { for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) out.push([x0 + i * 2, y0 + j * 2, z]); return out; }
const LAYOUTS = [
  { n: 'GARDEN', p: (() => { const o = []; rect(o, 0, 0, 10, 6, 0); rect(o, 2, 2, 8, 4, 1); rect(o, 4, 4, 6, 2, 2); rect(o, 8, 4, 2, 2, 3); return o; })() },
  { n: 'BRIDGE', p: (() => { const o = []; rect(o, 0, 0, 14, 2, 0); rect(o, 0, 8, 14, 2, 0); rect(o, 0, 4, 1, 2, 0); rect(o, 26, 4, 1, 2, 0); rect(o, 12, 4, 2, 2, 0); rect(o, 2, 0, 12, 2, 1); rect(o, 2, 8, 12, 2, 1); rect(o, 7, 1, 8, 1, 2); rect(o, 7, 9, 8, 1, 2); return o; })() },
  { n: 'BUTTERFLY', p: (() => { const o = []; rect(o, 0, 0, 5, 3, 0); rect(o, 0, 8, 5, 3, 0); rect(o, 18, 0, 5, 3, 0); rect(o, 18, 8, 5, 3, 0); rect(o, 12, 0, 2, 7, 0); rect(o, 10, 2, 1, 4, 0); rect(o, 16, 2, 1, 4, 0); rect(o, 2, 2, 3, 1, 1); rect(o, 2, 10, 3, 1, 1); rect(o, 18, 2, 3, 1, 1); rect(o, 18, 10, 3, 1, 1); rect(o, 12, 2, 2, 5, 1); rect(o, 13, 5, 1, 2, 2); return o; })() },
  { n: 'FORTRESS', p: (() => { const o = []; rect(o, 0, 0, 13, 1, 0); rect(o, 0, 10, 13, 1, 0); rect(o, 0, 2, 1, 4, 0); rect(o, 24, 2, 1, 4, 0); rect(o, 6, 4, 7, 2, 0); rect(o, 0, 0, 2, 2, 1); rect(o, 22, 0, 2, 2, 1); rect(o, 0, 8, 2, 2, 1); rect(o, 22, 8, 2, 2, 1); rect(o, 8, 4, 5, 2, 1); rect(o, 9, 5, 4, 1, 2); rect(o, 1, 1, 1, 1, 2); rect(o, 23, 1, 1, 1, 2); rect(o, 1, 9, 1, 1, 2); rect(o, 23, 9, 1, 1, 2); return o; })() },
  { n: 'STAR', p: (() => { const o = []; rect(o, 8, 0, 6, 8, 0); rect(o, 0, 4, 4, 3, 0); rect(o, 20, 4, 4, 3, 0); rect(o, 10, 2, 4, 5, 1); rect(o, 2, 6, 2, 1, 1); rect(o, 20, 6, 2, 1, 1); rect(o, 12, 4, 2, 3, 2); rect(o, 12, 6, 2, 1, 3); return o; })() }
];
// tile faces: dots 1-9, sticks 1-9, numbers 1-9, 4 winds, 3 dragons
const KINDS = []; for (const s of ['dot', 'stk', 'num']) for (let n = 1; n <= 9; n++) KINDS.push({ s, n }); for (const w of 'NESW') KINDS.push({ s: 'wind', n: w }); for (let d = 0; d < 3; d++) KINDS.push({ s: 'drg', n: d });
let S = PP.load('mahjong-garden', { best: [], won: 0, free: true });
const save = () => PP.save('mahjong-garden', S);
let state = 'menu', li = 0, tiles = [], sel = null, undo = [], t = 0, hint = null, hintT = 0, msg = '', msgT = 0, fly = [], ox = 0, oy = 0, shake = null, done = false;
function overl(a, b) { return Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2; }
function isFree(tl, set) {
  for (const o of set) { if (o === tl || o.gone) continue; if (o.z === tl.z + 1 && overl(o, tl)) return false; }
  let L = false, R = false; for (const o of set) { if (o === tl || o.gone || o.z !== tl.z || Math.abs(o.y - tl.y) >= 2) continue; if (o.x === tl.x - 2) L = true; if (o.x === tl.x + 2) R = true; }
  return !(L && R);
}
// assign faces by removing random free pairs: the reverse order is always a solution
function assign(list) {
  for (let tries = 0; tries < 200; tries++) {
    const left = list.map(x => x), bag = []; let ok = true;
    while (left.length) { const fr = left.filter(x => isFree(x, left)); if (fr.length < 2) { ok = false; break; }
      const a = PP.pick(fr), b = PP.pick(fr.filter(x => x !== a)); if (!bag.length) { const ks = PP.shuffle(KINDS.map((k, i) => i)); bag.push(...ks); }
      const k = bag.pop(); a.k = k; b.k = k; left.splice(left.indexOf(a), 1); left.splice(left.indexOf(b), 1); }
    if (ok) return true;
  }
  return false;
}
function load(i) {
  li = i; const L = LAYOUTS[i]; tiles = L.p.map(([x, y, z]) => ({ x, y, z, k: 0, gone: false }));
  tiles.sort((a, b) => a.z - b.z || a.y - b.y || b.x - a.x);
  assign(tiles);
  let mx = 0, my = 0; tiles.forEach(o => { mx = Math.max(mx, o.x); my = Math.max(my, o.y); });
  ox = Math.round((W - (mx * UX + TW)) / 2) + 4; oy = Math.round(16 + (H - 16 - (my * UY + TH)) / 2) + 3;
  sel = null; undo = []; t = 0; hint = null; fly = []; done = false; state = 'play'; msg = ''; msgT = 0; PP.sfx('click');
}
const live = () => tiles.filter(o => !o.gone);
const pos = o => ({ x: ox + o.x * UX - o.z * DZ, y: oy + o.y * UY - o.z * DZ });
function pairs() { const fr = live().filter(o => isFree(o, tiles)), out = []; for (let i = 0; i < fr.length; i++) for (let j = i + 1; j < fr.length; j++) if (fr[i].k === fr[j].k) out.push([fr[i], fr[j]]); return out; }
function pickAt(px, py) { const l = live().slice().sort((a, b) => b.z - a.z || b.y - a.y || a.x - b.x); for (const o of l) { const p = pos(o); if (px >= p.x && px < p.x + TW && py >= p.y && py < p.y + TH) return o; } return null; }
function match(a, b) { undo.push([a, b]); a.gone = b.gone = true; [a, b].forEach(o => { const p = pos(o); fly.push({ o, x: p.x, y: p.y, t: 0 }); PP.burst(p.x + 8, p.y + 10, 8, ['#ffd23f', '#fff', '#8af0b0'], 50, .5, 0); }); sel = null; PP.sfx('coin');
  if (!live().length) { done = true; if (S.best[li] == null || t < S.best[li]) S.best[li] = Math.round(t); S.won++; save(); PP.sfx('win'); PP.burst(160, 100, 60, ['#ffd23f', '#ff6a8a', '#8af0b0', '#fff'], 120, 1.4, 40); }
  else if (!pairs().length) { msg = 'NO MATCHES LEFT - TAP MIX'; msgT = 4; } }
function mix() { const l = live(); if (!l.length) return; assign(l); sel = null; hint = null; PP.sfx('power'); msg = 'TILES SHUFFLED'; msgT = 1.5; }
function doUndo() { const u = undo.pop(); if (!u) return; u.forEach(o => o.gone = false); fly = fly.filter(f => !u.includes(f.o)); sel = null; PP.sfx('tick'); }
function giveHint() { const p = pairs(); if (p.length) { hint = PP.pick(p); hintT = 2; } else { msg = 'NO MATCHES LEFT - TAP MIX'; msgT = 3; } PP.sfx('tick'); }
const MUS_G = PP.genSong('mahjong-garden', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt;
  fly.forEach(f => f.t += dt); fly = fly.filter(f => f.t < .4);
  if (shake) { shake.t -= dt; if (shake.t <= 0) shake = null; }
  if (state !== 'play' || done) return;
  t += dt;
  if (PP.hit('KeyH')) giveHint(); if (PP.hit('KeyZ', 'Backspace')) doUndo();
  if (!PP.ptr.hit || PP.ptr.y < 14) return;
  const o = pickAt(PP.ptr.x, PP.ptr.y); if (!o) { sel = null; return; }
  if (!isFree(o, tiles)) { shake = { o, t: .25 }; msg = 'THAT TILE IS BLOCKED'; msgT = 1; PP.sfx('tick'); return; }
  if (sel === o) { sel = null; PP.sfx('tick'); return; }
  if (sel && sel.k === o.k) return match(sel, o);
  sel = o; PP.sfx('click');
}
// ---------- drawing ----------
const DOTC = ['#3a6ad8', '#2a9a5a', '#d83a3a'];
function dot(x, y, c) { PP.rect(x, y + 1, 4, 2, c); PP.rect(x + 1, y, 2, 4, c); PP.rect(x + 1, y + 1, 2, 2, '#fff'); }
const DOTP = { 1: [[4, 6]], 2: [[4, 2], [4, 10]], 3: [[1, 1], [4, 6], [7, 11]], 4: [[1, 2], [7, 2], [1, 10], [7, 10]], 5: [[1, 1], [7, 1], [4, 6], [1, 11], [7, 11]], 6: [[1, 1], [7, 1], [1, 6], [7, 6], [1, 11], [7, 11]], 7: [[0, 0], [4, 2], [8, 4], [1, 8], [7, 8], [1, 12], [7, 12]], 8: [[1, 0], [7, 0], [1, 4], [7, 4], [1, 8], [7, 8], [1, 12], [7, 12]], 9: [[0, 1], [4, 1], [8, 1], [0, 6], [4, 6], [8, 6], [0, 11], [4, 11], [8, 11]] };
function stick(x, y, c) { PP.rect(x, y, 2, 6, c); PP.rect(x, y + 2, 2, 1, '#1a5a2a'); PP.rect(x - 1, y, 4, 1, '#1a5a2a'); }
const STKP = { 2: [[5, 1], [5, 8]], 3: [[5, 1], [2, 8], [8, 8]], 4: [[2, 1], [8, 1], [2, 8], [8, 8]], 5: [[2, 1], [8, 1], [5, 4], [2, 8], [8, 8]], 6: [[1, 1], [5, 1], [9, 1], [1, 8], [5, 8], [9, 8]], 7: [[5, 0], [1, 5], [5, 5], [9, 5], [1, 10], [5, 10], [9, 10]], 8: [[1, 1], [4, 1], [7, 1], [10, 1], [1, 8], [4, 8], [7, 8], [10, 8]], 9: [[1, 0], [5, 0], [9, 0], [1, 5], [5, 5], [9, 5], [1, 10], [5, 10], [9, 10]] };
function face(k, x, y) {
  const f = KINDS[k], fx = x + 2, fy = y + 3;
  if (f.s === 'dot') (DOTP[f.n] || []).forEach(([a, b], i) => dot(fx + a, fy + b, DOTC[(i + f.n) % 3]));
  else if (f.s === 'stk') { if (f.n === 1) { PP.rect(fx + 4, fy + 2, 4, 10, '#2a9a4a'); PP.rect(fx + 3, fy + 4, 6, 1, '#1a5a2a'); PP.rect(fx + 3, fy + 8, 6, 1, '#1a5a2a'); PP.rect(fx + 5, fy, 2, 2, '#d83a3a'); } else (STKP[f.n] || []).forEach(([a, b], i) => stick(fx + a, fy + b, i === 0 && f.n % 2 ? '#d83a3a' : '#2a9a4a')); }
  else if (f.s === 'num') { PP.text(String(f.n), fx + 3, fy, { c: '#1a1a6a' }); PP.rect(fx + 1, fy + 9, 10, 1, '#d83a3a'); PP.rect(fx + 5, fy + 8, 2, 5, '#d83a3a'); PP.rect(fx + 2, fy + 11, 3, 1, '#d83a3a'); PP.rect(fx + 7, fy + 11, 3, 1, '#d83a3a'); PP.rect(fx + 3, fy + 13, 6, 1, '#d83a3a'); }
  else if (f.s === 'wind') { PP.text(f.n, fx + 1, fy + 1, { c: '#1a1a3a', s: 2 }); }
  else if (f.s === 'drg') { if (f.n === 0) PP.text('♥', fx + 1, fy + 1, { c: '#d83a3a', s: 2 }); else if (f.n === 1) PP.text('★', fx + 1, fy + 1, { c: '#2a9a4a', s: 2 }); else { PP.rect(fx + 1, fy + 1, 10, 12, '#3a6ad8'); PP.rect(fx + 3, fy + 3, 6, 8, '#f4ecd8'); PP.rect(fx + 5, fy + 5, 2, 4, '#3a6ad8'); } }
}
function tile(o, x, y, opt = {}) {
  PP.rect(x + 2, y + 2, TW, TH, 'rgba(0,0,0,.3)');
  PP.rect(x + 1, y + 1, TW, TH, '#2a7a5a'); PP.rect(x, y, TW, TH, K); PP.rect(x + 1, y + 1, TW - 2, TH - 2, opt.sel ? '#ffe680' : opt.hint ? '#b8f0c8' : '#f4ecd8');
  PP.rect(x + 1, y + TH - 3, TW - 2, 2, opt.sel ? '#e0c050' : '#d8ccb0'); PP.rect(x + 1, y + 1, TW - 2, 1, '#fffaf0');
  face(o.k, x + 1, y);
  if (opt.dim) { g.fillStyle = 'rgba(30,40,30,.28)'; g.fillRect(x + 1, y + 1, TW - 2, TH - 2); }
}
function bg() { g.fillStyle = '#2a5a48'; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const x = (i * 67) % W, y = (i * 41) % H; PP.rect(x, y, 3, 1, '#346a54'); PP.rect(x + 1, y - 1, 1, 3, '#346a54'); } }
function render() {
  bg();
  if (state !== 'play') return menu();
  const order = live().slice().sort((a, b) => a.z - b.z || a.y - b.y || b.x - a.x);
  order.forEach(o => { const p = pos(o); let x = p.x; if (shake && shake.o === o) x += Math.round(Math.sin(shake.t * 60) * 2);
    tile(o, x, p.y, { sel: sel === o, hint: hintT > 0 && hint && hint.includes(o) && Math.floor(hintT * 4) % 2, dim: S.free && !isFree(o, tiles) }); });
  fly.forEach(f => { g.globalAlpha = 1 - f.t / .4; tile(f.o, f.x, f.y - f.t * 40); g.globalAlpha = 1; });
  PP.drawParts();
  PP.rect(0, 0, W, 13, 'rgba(10,30,20,.8)'); PP.text(LAYOUTS[li].n, 3, 3, { c: '#ffd23f' }); PP.text(live().length + ' LEFT', 66, 3, { c: '#c8f0d8' }); PP.text(Math.floor(t) + 'S', 122, 3, { c: '#fff' });
  if (PP.button('HINT', 150, 0, 36, 13)) giveHint(); if (PP.button('MIX', 188, 0, 30, 13)) mix(); if (PP.button('UNDO', 220, 0, 36, 13, { disabled: !undo.length })) doUndo();
  if (PP.button(S.free ? 'DIM' : 'DIM', 258, 0, 30, 13, { fill: S.free ? '#ffd23f' : '#6a8a7a' })) { S.free = !S.free; save(); }
  if (PP.button('II', 290, 0, 28, 13)) state = 'menu';
  if (msgT > 0) { const w = PP.tw(msg) + 12; PP.box(160 - w / 2, H - 18, w, 14, 'rgba(10,30,20,.92)', '#ffd23f'); PP.text(msg, 160, H - 14, { a: 'c', c: '#fff' }); }
  if (done) { PP.box(70, 60, 180, 80, 'rgba(10,30,20,.95)', '#ffd23f'); PP.text('GARDEN CLEARED!', 160, 70, { a: 'c', s: 1, c: '#ffd23f' }); PP.text('TIME ' + Math.floor(t) + 'S   BEST ' + S.best[li] + 'S', 160, 88, { a: 'c', c: '#c8f0d8' });
    if (PP.button('NEW DEAL', 82, 108, 74, 18, { fill: '#3a9a5a' })) load(li); if (PP.button('LAYOUTS', 164, 108, 74, 18, { fill: '#4a6a7a' })) state = 'menu'; }
}
function menu() {
  // a little stack of tiles as decoration
  [[20, 150, 4], [44, 158, 21], [266, 148, 31], [286, 156, 9]].forEach(([x, y, k]) => tile({ k }, x, y));
  PP.text('MAHJONG GARDEN', W / 2, 14, { a: 'c', s: 2, c: '#ffd23f', sh: '#1a3a2a' });
  PP.text('MATCH PAIRS OF FREE TILES', W / 2, 34, { a: 'c', c: '#c8f0d8' });
  LAYOUTS.forEach((L, i) => { const y = 48 + i * 22; if (PP.button(L.n, 100, y, 120, 18, { fill: ['#ffd23f', '#8af0b0', '#ff9ab8', '#c8a0ff', '#8ad0ff'][i] })) load(i);
    PP.text(L.p.length + ' TILES', 92, y + 6, { a: 'r', c: '#a8d8b8' }); PP.text(S.best[i] != null ? 'BEST ' + S.best[i] + 'S' : '-', 228, y + 6, { c: '#ffd23f' }); });
  PP.text('WINS ' + S.won, W / 2, 166, { a: 'c', c: '#a8d8b8' });
}
PP.loop(update, render);
