/* Type Rocket - an original Pixel Pocket typing game */
const W = 320, H = 200;
const g = ART.start(W, H, '#0e0c30'), K = '#1a1a2a'; PP.noMuteKey = true;
const WORDS = [
  'cat dog sun hat cup map bus red top pen fox owl bee jam log mud box egg fun run zip pig cow hen ant bat key ice sky toy van web yak arm leg ear eye big hot wet win'.split(' '),
  'moon star ship fish cake frog ball kite lamp rock tree bird snow rain wind leaf duck cave gold king milk nest park ring sand wave home jump play sing swim nose hand foot'.split(' '),
  'robot comet apple tiger plant train cloud beach music river smile happy pizza grape lemon chair piano honey zebra panda quiet brave magic ocean storm candy lucky giant'.split(' '),
  'planet rocket garden castle dragon pencil flower jungle orange purple window yellow monkey turtle silver golden basket cookie button bridge friend summer winter puzzle'.split(' '),
  'balloon dolphin rainbow penguin sandwich treasure mountain kangaroo blanket captain octopus volcano scooter unicorn backpack popcorn pancake sunshine elephant'.split(' '),
  'astronaut telescope butterfly crocodile adventure chocolate spaceship dinosaur waterfall lighthouse playground strawberry snowflake skateboard grasshopper'.split(' '),
];
const SECTORS = [
  { n: 'MOON BASE', w: [0], count: 16, sp: 9, gap: 2.6 },
  { n: 'ASTEROID BELT', w: [0, 1], count: 18, sp: 10, gap: 2.4 },
  { n: 'RED PLANET', w: [1, 2], count: 20, sp: 11, gap: 2.4 },
  { n: 'RING WORLD', w: [2, 3], count: 20, sp: 11.5, gap: 2.5 },
  { n: 'ICE GIANT', w: [3, 4], count: 22, sp: 12, gap: 2.7 },
  { n: 'GALAXY CORE', w: [2, 3, 4, 5], count: 24, sp: 11.5, gap: 2.9 },
];
const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
let S = PP.load('type-rocket', { open: 1, stars: [], best: [] });
let state = 'menu', si = 0, Z = SECTORS[0], foes = [], rockets = [], booms = [], target = null, spawned, spawnT, shield, typed, errors, combo, bestCombo, score, cleared, clock = 0, t, result = null, ctl = null, msg = '', msgT = 0;
const groundY = () => PP.isTouch ? 132 : 180;
const stars = []; for (let i = 0; i < 70; i++) stars.push([Math.random() * W, Math.random() * 200, Math.random() < .2 ? 2 : 1]);
function start(i) { si = i; Z = SECTORS[i]; foes = []; rockets = []; booms = []; target = null; spawned = 0; spawnT = .8; shield = 3; typed = 0; errors = 0; combo = 0; bestCombo = 0; score = 0; cleared = 0; t = 0; state = 'count'; msg = Z.n; msgT = 2; PP.sfx('click'); }
function pickWord() { const used = new Set(foes.map(f => f.word[0])); for (let k = 0; k < 30; k++) { const list = WORDS[Z.w[Math.floor(Math.random() * Z.w.length)]], w = list[Math.floor(Math.random() * list.length)].toUpperCase(); if (!used.has(w[0]) || k > 25) return w; } }
function spawn() { const word = pickWord(), wpx = word.length * 6 + 8; let x, tries = 0; do { x = 14 + wpx / 2 + Math.random() * (W - 28 - wpx); tries++; } while (tries < 20 && foes.some(f => Math.abs(f.x - x) < 50 && f.y < 40));
  foes.push({ word, x, y: 6, done: 0, sp: Z.sp * (PP.isTouch ? .6 : 1) * (1 + Math.random() * .25) * (1 + spawned / Z.count * .35), wob: Math.random() * 6, col: ['#5ad87a', '#ff7ab8', '#ffd23f', '#5ac8ff', '#c87aff'][spawned % 5] }); spawned++; }
function key(ch) { if (state !== 'play') return;
  if (!target) { const opts = foes.filter(f => !f.dead && f.word[0] === ch).sort((a, b) => b.y - a.y); if (!opts.length) { miss(); return; } target = opts[0]; }
  if (target.word[target.done] === ch) { target.done++; typed++; PP.sfx('tick'); rockets.push({ x: 160, y: groundY() - 10, f: target, small: true });
    if (target.done === target.word.length) { const f = target; f.dead = true; target = null; combo++; bestCombo = Math.max(bestCombo, combo); const pts = f.word.length * 10 * Math.min(4, 1 + Math.floor(combo / 5) * .5); score += pts; cleared++;
      rockets.push({ x: 160, y: groundY() - 10, f, big: true }); PP.sfx('shoot'); } }
  else miss(); }
function miss() { errors++; combo = 0; PP.sfx('hit'); }
const MUS_G = PP.genSong('type-rocket', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  booms.forEach(b => b.t -= dt); booms = booms.filter(b => b.t > 0);
  if (state === 'count') { if (msgT <= 0) state = 'play'; return; }
  if (state !== 'play') return;
  t += dt;
  // input
  if (ctl) ctl(); else { for (const r of KEYS) for (const ch of r) if (PP.hit('Key' + ch)) key(ch);
    if (PP.hit('Escape', 'Backspace')) { if (target) { target.done = 0; target = null; } }
    if (PP.isTouch && PP.ptr.hit) { const k = keyAt(PP.ptr); if (k === '←') { if (target) { target.done = 0; target = null; } PP.sfx('click'); } else if (k) key(k); } }
  spawnT -= dt; if (spawnT <= 0 && spawned < Z.count) { spawn(); spawnT = Z.gap * (1 - spawned / Z.count * .3); }
  const gy = groundY();
  foes.forEach(f => { if (f.dead) return; f.y += f.sp * dt * (f === target ? .75 : 1); if (f.y > gy - 30) { f.dead = true; f.landed = true; shield--; combo = 0; if (f === target) target = null; PP.sfx('boom'); PP.shake(5); booms.push({ x: f.x, y: gy - 16, t: .6, big: true }); } });
  rockets.forEach(r => { const tx = r.f.x, ty = r.f.y + 4, dx = tx - r.x, dy = ty - r.y, d = Math.hypot(dx, dy), sp = r.big ? 420 : 520; if (d < sp * dt + 2) { r.hit = true; if (r.big) { booms.push({ x: tx, y: ty, t: .5, big: true }); PP.burst(tx, ty, 14, [r.f.col, '#fff', '#ffd23f'], 70, .5, 20); PP.sfx('pop'); } else booms.push({ x: tx, y: ty + 4, t: .15 }); } else { r.x += dx / d * sp * dt; r.y += dy / d * sp * dt; } });
  rockets = rockets.filter(r => !r.hit); foes = foes.filter(f => !f.dead || rockets.some(r => r.f === f));
  if (shield <= 0) return end(false);
  if (spawned >= Z.count && !foes.some(f => !f.dead) && !rockets.length) end(true);
}
function end(won) { const acc = typed / Math.max(1, typed + errors), wpm = Math.round(typed / 5 / Math.max(.1, t / 60)); let st = 0; if (won) { st = 1; if (acc >= .9) st++; if (shield === 3) st++; S.open = Math.max(S.open, si + 2); }
  S.stars[si] = Math.max(S.stars[si] || 0, st); if (!S.best[si] || score > S.best[si]) S.best[si] = score; PP.save('type-rocket', S); result = { won, acc, wpm, st }; state = 'done'; PP.sfx(won ? 'win' : 'lose'); }
// ---------- keyboard (touch) ----------
function keyRects() { const out = []; const kw = 30, kh = 18, y0 = 140; KEYS.forEach((row, r) => { const x0 = (W - row.length * (kw + 2)) / 2 - (r === 2 ? 17 : 0); [...row].forEach((ch, i) => out.push({ ch, x: x0 + i * (kw + 2), y: y0 + r * (kh + 2), w: kw, h: kh })); }); out.push({ ch: '←', x: 260, y: y0 + 40, w: 56, h: 18 }); return out; }
function keyAt(p) { for (const k of keyRects()) if (PP.inRect(p, k.x, k.y, k.w, k.h)) return k.ch; return null; }
// ---------- drawing ----------
const { R: Q, el, oe, tri, line, art } = EDU;
/* saucers at double size, one alien per colour */
const ufoA = c0 => art('trk' + c0, 84, 60, c => { const l = ART.mix(c0, '#ffffff', .5), d = ART.mix(c0, '#1a1040', .4); el(c, 42, 24, 20, 20, K); el(c, 42, 24, 18, 18, '#3a5a9c'); oe(c, 42, 27, 10, 10, c0); el(c, 38, 22, 4, 3, l); line(c, 34, 18, 30, 11, K, 3); line(c, 50, 18, 54, 11, K, 3); oe(c, 30, 10, 2, 2, l); oe(c, 54, 10, 2, 2, l); [37, 47].forEach(x => { el(c, x, 26, 4, 5, '#ffffff'); el(c, x, 27, 2, 3, K); Q(c, x - 1, 25, 1, 1, '#ffffff'); }); Q(c, 39, 33, 7, 2, K); c.globalAlpha = .3; el(c, 42, 24, 18, 18, '#a4e4ff'); c.globalAlpha = .9; el(c, 33, 14, 4, 5, '#ffffff'); c.globalAlpha = 1;
  el(c, 42, 42, 38, 11, K); el(c, 42, 41, 36, 9, '#98a4d0'); el(c, 42, 38, 32, 5, '#e4ecff'); el(c, 42, 48, 26, 4, '#56609a'); Q(c, 24, 35, 37, 3, c0); Q(c, 24, 37, 37, 1, d); });
function saucer(f) { const x = f.x, y = f.y + Math.sin(clock * 3 + f.wob) * 1.5, on = f === target; ART.glow(x, y + 7, on ? 24 : 18, on ? '#ffd23f' : f.col, on ? .6 : .35); ART.put(ufoA(f.col), x, y - 4, .5, { rot: Math.sin(clock * 2 + f.wob) * .06 }); for (let k = 0; k < 5; k++) { const X = x - 13 + k * 6.5, Y = y + 2.6 + (k % 4 ? .8 : 0), b = (Math.floor(clock * 7) + k) % 5 < 2; el(g, X, Y, 1.4, 1.2, K); el(g, X, Y, .9, .8, b ? '#fff4a0' : '#ff7a5a'); }
  const w = f.word, tw = w.length * 6 + 6, lx = x - tw / 2, ly = y + 12; PP.rect(lx + 1, ly + 2, tw, 12, 'rgba(0,0,0,.35)'); PP.box(lx, ly, tw, 12, on ? '#ffd23f' : '#24285c', on ? '#ffffff' : f.col); if (f.done) PP.rect(lx + 1, ly + 10, (tw - 2) * f.done / w.length, 1.3, on ? '#e8503a' : '#5ad87a');
  for (let i = 0; i < w.length; i++) PP.text(w[i], lx + 3 + i * 6, ly + 3, { c: i < f.done ? (on ? '#c8801a' : '#5ad87a') : on ? K : '#fff' }); }
const turretA = art('trkt', 48, 60, c => { tri(c, [[24, 0], [34, 14], [34, 44], [14, 44], [14, 14]], K); tri(c, [[24, 3], [32, 15], [32, 42], [16, 42], [16, 15]], '#e8f0ff'); tri(c, [[24, 3], [32, 15], [16, 15]], '#f0483e'); tri(c, [[24, 3], [20, 15], [16, 15]], '#ff9a88'); Q(c, 27, 15, 5, 27, '#a4b4dc'); oe(c, 24, 23, 4, 4, '#5ac8ff'); el(c, 23, 21, 1, 1, '#fff'); Q(c, 16, 33, 16, 3, '#f0483e'); [[14, 32, 5, 46, 14, 44], [34, 32, 43, 46, 34, 44]].forEach(p => { tri(c, [[p[0], p[1]], [p[2], p[3]], [p[4], p[5]]], K); }); tri(c, [[14, 35], [8, 44], [14, 42]], '#f0483e'); tri(c, [[34, 35], [40, 44], [34, 42]], '#c82a34'); Q(c, 8, 46, 32, 14, K); Q(c, 10, 48, 28, 12, '#8a96c4'); Q(c, 10, 48, 28, 3, '#dce6ff'); for (let x = 10; x < 38; x += 8) tri(c, [[x, 59], [x + 4, 53], [x + 8, 53], [x + 4, 59]], '#ffc22b'); });
function base() { const gy = groundY(); g.drawImage(art('trkmoon', 640, 140, c => { for (let x = 0; x < 640; x++) { const y = 26 - Math.sqrt(Math.max(0, 1 - ((x - 320) / 460) ** 2)) * 22 + Math.sin(x * .05) * 1.5; Q(c, x, y - 2, 1, 2, K); Q(c, x, y, 1, 140, '#a4a8d0'); Q(c, x, y, 1, 3, '#eef0ff'); Q(c, x, y + 28 + Math.sin(x * .07) * 3, 1, 140, '#8488b8'); Q(c, x, y + 64 + Math.sin(x * .05) * 4, 1, 140, '#686c9c'); } const r = ART.rnd(9); [[110, 34, 18], [510, 30, 14], [210, 48, 11], [440, 52, 15], [40, 54, 12], [590, 58, 17]].forEach(([x, y, w]) => { el(c, x, y, w + 2, w * .4 + 2, '#d8dcf8'); el(c, x, y, w, w * .4, '#6c70a0'); el(c, x + 2, y + 2, w * .7, w * .22, '#8488b8'); }); for (let k = 0; k < 130; k++) Q(c, r() * 640, 14 + r() * 100, 3, 1, k % 2 ? '#c4c8ec' : '#74789f'); }), 0, gy - 8, 320, 70);
  [[104, 0], [216, 1]].forEach(([x, v]) => { ART.glow(x, gy - 6, 20, '#5ac8ff', .25); ART.put(art('trkdome' + v, 56, 36, c => { el(c, 28, 34, 26, 32, K); el(c, 28, 34, 24, 30, '#4a6ab8'); [[12, 20, 10, 14], [24, 12, 10, 22], [36, 22, 9, 12]].forEach(([a, b, w, h], i) => { Q(c, a, b, w, h, ['#e4ecff', '#ffe4b8', '#c4d4f4'][(i + v) % 3]); for (let y = b + 3; y < b + h - 2; y += 5) Q(c, a + 3, y, 4, 3, '#ffc22b'); }); c.globalAlpha = .25; el(c, 28, 34, 24, 30, '#a4f0ff'); c.globalAlpha = .9; line(c, 11, 22, 18, 10, '#ffffff', 3); }), x, gy - 5, .5); });
  const kick = rockets.some(r => r.y > gy - 40) ? 1.5 : 0; ART.put(turretA, 160, gy - 11 + kick, .5); if (kick) ART.glow(160, gy - 24, 13, '#ffe08a', .8); for (let k = 0; k < 3; k++) { PP.rect(147.6 + k * 8.4, gy + 5, 7, 4, K); PP.rect(148.4 + k * 8.4, gy + 5.7, 5.4, 2.6, k < shield ? '#5aea7a' : '#4a4a6a'); }
  if (shield > 0) { const a = .12 + shield * .06; g.save(); g.globalAlpha = a; g.fillStyle = '#5ac8ff'; g.beginPath(); g.ellipse(160, gy + 4, 84, 40, 0, Math.PI, 0); g.fill(); g.globalAlpha = Math.min(1, a * 2.6 + Math.sin(clock * 3) * .08); g.strokeStyle = '#8ae8ff'; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = .7; g.beginPath(); g.ellipse(160, gy + 4, 80, 37, 0, 3.6, 4.3); g.stroke(); g.restore(); } }
const PLN = [['#5ab0f0', '#5ac860', '#2f6ac0'], ['#a8a0b8', '#c8c4d8', '#7a7490'], ['#e87a4a', '#ffae7a', '#b04a34'], ['#f0c878', '#ffe8b0', '#c89048'], ['#8ae0f8', '#e0fcff', '#4aa8d8'], ['#a060e0', '#e0a8ff', '#5a2aa0']];
function space() { const n = state === 'menu' ? 2 : si, [f, l, d] = PLN[n]; ART.bg('trksp' + n, c => { const T = ['#0e0c30', '#12102e', '#200c30', '#160e38', '#0a1238', '#1a0a3c'][n], B = ['#2c2a6c', '#34305c', '#5a2450', '#4a2c66', '#1e4478', '#5c2888'][n]; ART.sky(c, 0, 0, W, H, T, B, 16); const r = ART.rnd(n * 17 + 5); for (const [x, y, w, h] of [[70, 70, 100, 26], [230, 120, 100, 30], [150, 40, 80, 18]]) for (let k = 0; k < 700; k++) { const a = r() * 6.28, q = Math.sqrt(r()) * r(); Q(c, x + Math.cos(a) * w * q, y + Math.sin(a) * h * q, 1, 1, ART.mix(B, l, .25)); } for (let k = 0; k < 120; k++) Q(c, r() * W, r() * H, 1, 1, ART.mix(B, '#ffffff', .3));
    if (n === 5) { for (let k = 0; k < 900; k++) { const a = k * .021 + (k % 3) * 2.094, q = k * .055; Q(c, 256 + Math.cos(a) * q, 50 + Math.sin(a) * q * .5, 1, 1, k % 5 ? ['#c87aff', '#ff9ad8', '#8ab4ff'][k % 3] : '#ffffff'); } el(c, 256, 50, 7, 4, '#fff4d8'); return; } const X = 268, Y = 44, q = n === 1 ? 11 : 20; el(c, X, Y, q + 3, q + 3, ART.mix(T, f, .4)); el(c, X, Y, q, q, f); el(c, X - q * .3, Y - q * .35, q * .55, q * .4, l); for (let k = 0; k < 5; k++) { const a = k * 1.9 + n; el(c, X + Math.cos(a) * q * .55, Y + Math.sin(a) * q * .55, q * .2, q * .14, k % 2 ? d : l); } if (n > 2) for (const y of [-8, 2, 9]) { const w = Math.sqrt(Math.max(0, q * q - y * y)); Q(c, X - w, Y + y, w * 2, 2, ART.mix(f, d, .5)); } for (let y = -q; y <= q; y++) { const w = Math.sqrt(q * q - y * y), m = w * .35; c.globalAlpha = .4; Q(c, X + m, Y + y, w - m + 1, 1, '#0c0a30'); c.globalAlpha = 1; }
    if (n === 3) for (let k = 0; k < 400; k++) { const a = k / 400 * 6.283, x = Math.cos(a), y = Math.sin(a); if (y < 0 && Math.abs(x) < .56) continue; for (let w = 0; w < 4; w++) Q(c, X + x * (30 + w * 2), Y + y * (7 + w * .6) - x * 8, 2, 1, w % 2 ? '#fff4d0' : '#d8a868'); } if (n === 1) { for (let k = 0; k < 16; k++) { const x = r() * W, y = 16 + r() * 110, z = 3 + r() * 6; oe(c, x, y, z, z * .8, '#8a7a94', '#241c3c'); el(c, x - z * .3, y - z * .3, z * .4, z * .3, '#b8a8c0'); } } });
  stars.forEach(([x, y, s], i) => { const Y = (y + clock * 3 * s) % 200; g.globalAlpha = .55 + .45 * Math.sin(clock * 2 + i); PP.rect(x, Y, s * .8, s * .8, '#fff'); if (s > 1) { PP.rect(x - 1.4, Y + .5, 4.4, .5, '#cfe0ff'); PP.rect(x + .5, Y - 1.4, .5, 4.4, '#cfe0ff'); } }); g.globalAlpha = 1; }
function render() { ART.pace(); space();
  if (state === 'menu') return menu();
  base(); foes.forEach(f => { if (!f.dead) saucer(f); });
  rockets.forEach(r => { const a = Math.atan2(r.f.y + 4 - r.y, r.f.x - r.x); if (r.big) { ART.glow(r.x, r.y, 14, '#ffa03a', .7); const h = 10 + Math.random() * 6; g.save(); g.translate(r.x, r.y); g.rotate(a); tri(g, [[-7, -2.4], [-7, 2.4], [-7 - h, 0]], '#ff7a2a'); tri(g, [[-7, -1.3], [-7, 1.3], [-7 - h * .6, 0]], '#fff0a0'); g.restore(); ART.put(art('trkr', 36, 20, c => { tri(c, [[4, 2], [24, 3], [35, 10], [24, 17], [4, 18]], K); tri(c, [[6, 4], [23, 5], [32, 10], [23, 15], [6, 16]], '#f0f4ff'); tri(c, [[23, 5], [32, 10], [23, 15]], '#f0483e'); Q(c, 6, 11, 17, 4, '#b4c0e4'); oe(c, 17, 9, 2, 2, '#5ac8ff'); Q(c, 0, 0, 8, 5, K); Q(c, 0, 15, 8, 5, K); Q(c, 1, 1, 6, 3, '#f0483e'); Q(c, 1, 16, 6, 3, '#f0483e'); }), r.x, r.y, .5, { rot: a }); } else { g.save(); g.translate(r.x, r.y); g.rotate(a); PP.rect(-9, -.8, 9, 1.6, 'rgba(255,150,50,.7)'); PP.rect(-3, -1.2, 6, 2.4, '#ffd23f'); PP.rect(0, -.6, 3, 1.2, '#fff'); g.restore(); } });
  booms.forEach(b => { const p = 1 - b.t / (b.big ? .55 : .15), q = (b.big ? 18 : 5) * Math.max(.2, Math.min(1, p)); g.globalAlpha = Math.max(0, Math.min(1, b.t * 4)); if (b.big) ART.glow(b.x, b.y, q * 1.9, '#ff8a3a', .8 * Math.min(1, b.t * 4)); g.globalAlpha = Math.max(0, Math.min(1, b.t * 4)); el(g, b.x, b.y, q, q, '#ff8a2a'); el(g, b.x, b.y, q * .7, q * .7, '#ffd23f'); el(g, b.x, b.y, q * .4, q * .4, '#fff8d8'); g.globalAlpha = 1; });
  PP.drawParts();
  ART.hud(13); PP.text(Z.n, 4, 3, { c: '#fff' }); PP.text('SCORE ' + score, 112, 3, { c: '#ffd23f' }); PP.text('LEFT ' + (Z.count - spawned + foes.filter(f => !f.dead).length), 190, 3, { c: '#9fd8ff' }); if (combo >= 3) PP.text('COMBO ' + combo, 316, 3, { a: 'r', c: '#5ad87a' });
  if (PP.isTouch) { PP.rect(0, 136, W, 64, '#24285c'); PP.rect(0, 136, W, 1, '#6a78d8'); keyRects().forEach(k => { const hl = target && k.ch === target.word[target.done]; PP.box(k.x, k.y + 1, k.w, k.h, '#8a94c4', K); PP.box(k.x, k.y, k.w, k.h - 1, hl ? '#ffd23f' : '#f4f6ff', K, '#ffffff'); PP.text(k.ch, k.x + k.w / 2, k.y + 6, { a: 'c', c: K }); }); }
  if (state === 'count') { PP.text(msg, W / 2, 50, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text('TYPE THE WORDS TO LAUNCH ROCKETS', W / 2, 74, { a: 'c', c: '#9fd8ff', sh: K }); PP.text('STOP THE SAUCERS BEFORE THEY LAND', W / 2, 86, { a: 'c', c: '#9fd8ff', sh: K }); }
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(14,12,48,.6)'); const r = result; ART.panel(28, 16, 264, 128); PP.rect(30, 18, 260, 23, r.won ? '#8ae06a' : '#ffb0a0');
    PP.text(r.won ? 'SECTOR CLEAR!' : 'BASE OVERRUN', W / 2, 23, { a: 'c', s: 2, c: K }); PP.text('SCORE ' + score + '   BEST COMBO ' + bestCombo, W / 2, 47, { a: 'c', c: K });
    PP.text('ACCURACY ' + Math.round(r.acc * 100) + '%   SPEED ' + r.wpm + ' WPM', W / 2, 58, { a: 'c', c: '#2f5ad0' });
    for (let k = 0; k < 3; k++) ART.star(132 + k * 28, 81, k < r.st, 1);
    PP.text('CLEAR IT   90% ACCURACY   NO SHIELD LOST', W / 2, 98, { a: 'c', c: '#7a6a8a' }); const nx = r.won && si < SECTORS.length - 1;
    if (nx && PP.button('NEXT SECTOR', 40, 114, 76, 22, { fill: '#8ae06a' })) start(si + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 114, 76, 22, { fill: r.won ? '#f4f4f4' : '#ffd23f' })) start(si); if (PP.button('SECTORS', nx ? 204 : 164, 114, 76, 22, { fill: '#8ad4ff' })) state = 'menu'; PP.drawParts(); } }
function menu() { ART.title(['TYPE ROCKET'], 6, ['#ffc22b'], clock, 3.6); saucer({ word: 'HELLO', x: 160, y: 50, done: 2, wob: 0, col: '#5ad87a' });
  SECTORS.forEach((Sc, i) => { const x = 14 + (i % 3) * 100, y = 82 + Math.floor(i / 3) * 58, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 50, { disabled: !open, fill: ART.mix(PLN[i][0], '#ffffff', .45) })) start(i);
    if (open) { PP.text(Sc.n, x + 46, y + 9, { a: 'c', c: K }); for (let k = 0; k < 3; k++) ART.star(x + 33 + k * 13, y + 25, k < (S.stars[i] || 0), .48); PP.text(S.best[i] ? String(S.best[i]) : Sc.count + ' WORDS', x + 46, y + 35, { a: 'c', c: '#2a2a5a' }); } }); }
PP.loop(update, render);
