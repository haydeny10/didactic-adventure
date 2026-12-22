/* Type Rocket - an original Pixel Pocket typing game */
const W = 320, H = 200;
PP.screen(W, H, '#0a0a2a'); PP.noMuteKey = true;
const g = PP.x, K = '#0a0a1a';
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
function saucer(f) { const x = Math.round(f.x), y = Math.round(f.y + Math.sin(clock * 3 + f.wob) * 1.5);
  g.save(); g.translate(x, y); g.scale(1.5, 1.5); g.translate(-x, -y); g.fillStyle = '#9fd8ff88'; g.beginPath(); g.arc(x, y, 6, Math.PI, 0); g.fill(); PP.rect(x - 2, y - 4, 4, 3, f.col); PP.rect(x - 1, y - 3, 1, 1, K); PP.rect(x + 1, y - 3, 1, 1, K);
  PP.rect(x - 11, y, 22, 4, '#c8c8d8'); PP.rect(x - 9, y + 4, 18, 2, '#8a8a9a'); for (let k = 0; k < 4; k++) PP.rect(x - 8 + k * 5, y + 1, 2, 2, (Math.floor(clock * 6) + k) % 2 ? '#ffd23f' : '#ff7a5a'); g.restore();
  const w = f.word, tw = w.length * 6 + 6, lx = x - tw / 2, ly = y + 12; PP.rect(lx, ly, tw, 12, f === target ? '#ffd23f' : 'rgba(10,10,26,.8)'); g.strokeStyle = f === target ? '#fff' : f.col; g.lineWidth = 1; g.strokeRect(lx + .5, ly + .5, tw - 1, 11);
  for (let i = 0; i < w.length; i++) PP.text(w[i], lx + 3 + i * 6, ly + 3, { c: i < f.done ? (f === target ? '#b8701a' : '#5ad87a') : f === target ? K : '#fff' }); }
function base() { const gy = groundY(); g.fillStyle = '#8a8aa8'; g.beginPath(); g.ellipse(160, gy + 40, 220, 46, 0, Math.PI, 0); g.fill(); for (const [cx, cy, r] of [[60, gy + 8, 8], [250, gy + 6, 6], [110, gy + 14, 5], [210, gy + 16, 7]]) { g.fillStyle = '#6a6a88'; g.beginPath(); g.ellipse(cx, cy, r, r * .4, 0, 0, 7); g.fill(); }
  PP.rect(146, gy - 8, 28, 10, '#d8d8e8'); g.fillStyle = '#9fd8ff'; g.beginPath(); g.arc(160, gy - 8, 10, Math.PI, 0); g.fill(); PP.rect(158, gy - 22, 4, 8, '#ff5a5a'); PP.rect(157, gy - 24, 6, 3, '#fff');
  for (let k = 0; k < 3; k++) PP.rect(150 + k * 8, gy - 3, 5, 3, k < shield ? '#5ad87a' : '#3a3a4a');
  if (shield > 0) { g.strokeStyle = 'rgba(120,220,255,' + (.15 + shield * .07) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(160, gy - 2, 34, 22, 0, Math.PI, 0); g.stroke(); } }
function render() { g.fillStyle = '#0a0a2a'; g.fillRect(0, 0, W, H); stars.forEach(([x, y, s]) => PP.rect(x, (y + clock * 3 * s) % 200, s, s, s > 1 ? '#fff' : '#8a8ac8'));
  if (si === 2 || state === 'menu') { g.fillStyle = '#c85a3a'; g.beginPath(); g.arc(280, 40, 16, 0, 7); g.fill(); PP.rect(270, 34, 6, 3, '#a84a2a'); }
  if (si === 3) { g.fillStyle = '#e8c878'; g.beginPath(); g.arc(270, 40, 13, 0, 7); g.fill(); g.strokeStyle = '#f8e8b8'; g.lineWidth = 2; g.beginPath(); g.ellipse(270, 40, 24, 6, -.3, 0, 7); g.stroke(); }
  if (si === 4) { g.fillStyle = '#8ad8f8'; g.beginPath(); g.arc(274, 44, 18, 0, 7); g.fill(); }
  if (si === 5) { for (let k = 0; k < 40; k++) { const a = k * .5 + clock * .1, r = k * 1.6; PP.rect(260 + Math.cos(a) * r, 46 + Math.sin(a) * r * .5, 2, 2, k % 2 ? '#c87aff' : '#ff9ad8'); } }
  if (state === 'menu') return menu();
  base(); foes.forEach(f => { if (!f.dead) saucer(f); });
  rockets.forEach(r => { PP.rect(r.x - 1, r.y - 2, r.big ? 3 : 2, r.big ? 5 : 3, r.big ? '#fff' : '#ffd23f'); PP.rect(r.x - 1, r.y + 2, 2, 2, '#ff8a3a'); });
  booms.forEach(b => { g.fillStyle = 'rgba(255,' + (180 + b.t * 100 | 0) + ',80,' + Math.min(1, b.t * 3) + ')'; g.beginPath(); g.arc(b.x, b.y, (b.big ? 14 : 4) * (1 - b.t), 0, 7); g.fill(); });
  PP.drawParts();
  PP.rect(0, 0, W, 13, 'rgba(10,10,26,.8)'); PP.text(Z.n, 4, 3, { c: '#fff' }); PP.text('SCORE ' + score, 112, 3, { c: '#ffd23f' }); PP.text('LEFT ' + (Z.count - spawned + foes.filter(f => !f.dead).length), 190, 3, { c: '#9fd8ff' }); if (combo >= 3) PP.text('COMBO ' + combo, 316, 3, { a: 'r', c: '#5ad87a' });
  if (PP.isTouch) { PP.rect(0, 136, W, 64, '#1a1a3a'); keyRects().forEach(k => { const hl = target && k.ch === target.word[target.done]; PP.box(k.x, k.y, k.w, k.h, hl ? '#ffd23f' : '#e8e8f8', K); PP.text(k.ch, k.x + k.w / 2, k.y + 6, { a: 'c', c: K }); }); }
  if (state === 'count') { PP.text(msg, W / 2, 50, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text('TYPE THE WORDS TO LAUNCH ROCKETS', W / 2, 74, { a: 'c', c: '#9fd8ff' }); PP.text('STOP THE SAUCERS BEFORE THEY LAND', W / 2, 86, { a: 'c', c: '#9fd8ff' }); }
  if (state === 'done') { g.fillStyle = 'rgba(10,10,26,.8)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(r.won ? 'SECTOR CLEAR!' : 'BASE OVERRUN', W / 2, 26, { a: 'c', s: 2, c: r.won ? '#ffd23f' : '#ff7a5a', sh: K }); PP.text('SCORE ' + score + '   BEST COMBO ' + bestCombo, W / 2, 50, { a: 'c', c: '#fff' });
    PP.text('ACCURACY ' + Math.round(r.acc * 100) + '%   SPEED ' + r.wpm + ' WPM', W / 2, 62, { a: 'c', c: '#9fd8ff' });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < r.st ? '#ffd23f' : '#3a3a5a'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 84 + Math.sin(an) * rr); } g.fill(); }
    PP.text('CLEAR IT   90% ACCURACY   NO SHIELD LOST', W / 2, 98, { a: 'c', c: '#8a8ac8' }); const nx = r.won && si < SECTORS.length - 1;
    if (nx && PP.button('NEXT SECTOR', 40, 114, 76, 22, { fill: '#ffd23f' })) start(si + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 114, 76, 22, { fill: r.won ? '#f4f4f4' : '#ffd23f' })) start(si); if (PP.button('SECTORS', nx ? 204 : 164, 114, 76, 22)) state = 'menu'; PP.drawParts(); } }
function menu() { PP.text('TYPE ROCKET', W / 2, 10, { a: 'c', s: 3, c: '#ffd23f', sh: '#3a2a6a' }); saucer({ word: 'HELLO', x: 160, y: 42, done: 2, wob: 0, col: '#5ad87a' });
  SECTORS.forEach((Sc, i) => { const x = 14 + (i % 3) * 100, y = 78 + Math.floor(i / 3) * 58, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 50, { disabled: !open, fill: '#b8c8ff' })) start(i);
    if (open) { PP.text(Sc.n, x + 46, y + 9, { a: 'c', c: K }); for (let k = 0; k < 3; k++) PP.rect(x + 34 + k * 9, y + 21, 7, 7, k < (S.stars[i] || 0) ? '#ffd23f' : '#00000033'); PP.text(S.best[i] ? String(S.best[i]) : Sc.count + ' WORDS', x + 46, y + 35, { a: 'c', c: '#2a2a5a' }); } }); }
PP.loop(update, render);
