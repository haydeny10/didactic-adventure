/* Mountain Goat - an original Pixel Pocket game */
const W = 320, H = 180, G = 420;
const g = ART.start(W, H, '#8ad0ff'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
PP.wide = 'in';
let S = PP.load('mountain-goat', { best: 0, flowers: 0, skin: 0, own: [1, 0, 0, 0, 0] });
const save = () => PP.save('mountain-goat', S);
const SKINS = [
  { n: 'BILLY', c: '#f4f0e8', c2: '#c8c0b0', h: '#a89878', cost: 0 },
  { n: 'NUTMEG', c: '#a8743a', c2: '#7a5028', h: '#e8d8b0', cost: 25 },
  { n: 'SOOTY', c: '#3a3a44', c2: '#24242c', h: '#c8b890', cost: 60 },
  { n: 'MINT', c: '#a8e8c8', c2: '#78c0a0', h: '#ffffff', cost: 110 },
  { n: 'GOLDIE', c: '#ffd23f', c2: '#d8a020', h: '#fff8c0', cost: 180 },
];
let state = 'menu', goat, ledges, items, eagles, camY, fog, fogV, hiY, charge, chDir, flowers, ended, endT, nextY, lastX, BOT = null, msgT, snow = [], shakeT = 0, combo, newBest;
function zone(y) { const h = -y; return h < 400 ? 0 : h < 1000 ? 1 : h < 1800 ? 2 : 3; }
function start() {
  goat = { x: 160, y: 160, vx: 0, vy: 0, on: null, face: 1, sq: 0 }; ledges = []; items = []; eagles = []; camY = 0; fog = 210; fogV = 4; hiY = 160; charge = 0; chDir = 0; flowers = 0; ended = 0; endT = 0; msgT = 3; combo = 0; newBest = 0;
  ledges.push({ x: 160, y: 160, w: 120, t: 'n' }); nextY = 160; lastX = 160;
  while (nextY > -300) gen();
  goat.on = ledges[0]; state = 'play'; PP.parts.length = 0; PP.sfx('click');
}
function gen() {
  const z = zone(nextY), dy = 30 + Math.random() * (14 + z * 4);
  nextY -= dy;
  let x; do { x = lastX + (Math.random() < .5 ? -1 : 1) * (35 + Math.random() * 70); } while (x < 30 || x > W - 30);
  const w = Math.max(22, 44 - z * 5 - Math.random() * 10);
  let t = 'n'; const r = Math.random();
  if (z >= 1 && r < .18 + z * .05) t = 'c'; else if (z >= 2 && r < .45) t = 'i';
  ledges.push({ x, y: nextY, w, t, hp: 1 });
  if (Math.random() < .35) items.push({ x: x + (Math.random() - .5) * w * .6, y: nextY - 8, t: 'f' });
  else if (Math.random() < .08) items.push({ x: x + (Math.random() - .5) * 60, y: nextY - 30, t: 'f' });
  if (z >= 1 && Math.random() < .05 + z * .03) eagles.push({ y: nextY - 20, x: Math.random() < .5 ? -40 : W + 40, dir: 0, wait: 0, active: 0 });
  lastX = x;
}
PP.loop(update, render);
function jump(d, p) {
  const v = 130 + p * 200, a = 1.1;
  goat.vx = d * Math.cos(a) * v; goat.vy = -Math.sin(a) * v; goat.face = d; goat.on = null; PP.sfx('jump');
  PP.burst(goat.x, goat.y - camY, 4, ['#c8b89a', '#fff'], 30, .3, 40);
}
const MUS_G = PP.genSong('mountain-goat', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  for (const s of snow) { s.y += s.v * dt; s.x += Math.sin(PP.time + s.y * .05) * 8 * dt; }
  if (msgT > 0) msgT -= dt;
  if (ended) { endT += dt; return; }
  // input: hold left / right half (or arrow) to charge that way, release to jump
  let d = 0, held = false;
  if (BOT) { const b = BOT(); d = b.d; held = b.h; }
  else {
    if (PP.down('ArrowLeft', 'a')) { d = -1; held = true; } else if (PP.down('ArrowRight', 'd')) { d = 1; held = true; }
    else if (PP.ptr.down && !(PP.ptr.y < 14 && PP.ptr.x > W - 22)) { d = PP.ptr.x < W / 2 ? -1 : 1; held = true; }
  }
  if (goat.on) {
    if (held) { if (!chDir) chDir = d; charge = Math.min(1, charge + dt * 1.5); goat.face = chDir; goat.sq = charge; }
    else if (chDir) { jump(chDir, charge); chDir = 0; charge = 0; goat.sq = 0; }
    // ledge behaviour
    const l = goat.on;
    if (!l) { /* just jumped */ } else if (l.t === 'i') { goat.vx *= Math.pow(.6, dt); goat.x += goat.vx * dt; if (Math.abs(goat.x - l.x) > l.w / 2 + 2) { goat.on = null; } }
    else { goat.vx = 0; }
    if (l && l.t === 'c') { l.crumble = (l.crumble || 0) + dt; if (l.crumble > 1.5) { l.gone = 1; goat.on = null; PP.sfx('boom'); for (let k = 0; k < 8; k++) PP.parts.push({ x: l.x + (Math.random() - .5) * l.w, y: l.y - camY, vx: (Math.random() - .5) * 30, vy: 10, t: .8, c: '#8a7a6a', g: 300 }); } }
    if (goat.on && l) goat.y = l.y;
  } else {
    if (!held && chDir) { chDir = 0; charge = 0; }
    goat.vy += G * dt; goat.x += goat.vx * dt; goat.y += goat.vy * dt;
    if (goat.x < 8) { goat.x = 8; goat.vx = Math.abs(goat.vx) * .6; goat.face = 1; PP.sfx('tick'); }
    if (goat.x > W - 8) { goat.x = W - 8; goat.vx = -Math.abs(goat.vx) * .6; goat.face = -1; PP.sfx('tick'); }
    if (goat.vy > 0) for (const l of ledges) {
      if (l.gone) continue;
      if (Math.abs(goat.x - l.x) < l.w / 2 + 3 && goat.y >= l.y && goat.y - goat.vy * dt <= l.y + 1) {
        goat.y = l.y; goat.on = l; goat.sq = -.4; PP.burst(goat.x, l.y - camY, 3, ['#fff', '#c8b89a'], 20, .25, 30);
        if (l.t === 's') { goat.on = null; goat.vy = -330; goat.vx *= .5; PP.sfx('power'); }
        else { PP.sfx('click'); if (l.t === 'i') { goat.vx *= .8; } else goat.vx = 0; }
        if (goat.y < hiY - 20) { combo++; } 
        break;
      }
    }
  }
  if (goat.sq < 0) goat.sq = Math.min(0, goat.sq + dt * 3);
  // items
  for (const it of items) if (!it.got && Math.abs(it.x - goat.x) < 9 && Math.abs(it.y - (goat.y - 7)) < 10) { it.got = 1; flowers++; PP.sfx('coin'); PP.floatText('+1', it.x, it.y - camY - 6, '#fff'); }
  // eagles
  for (const e of eagles) {
    if (!e.active && e.y - camY > 10 && e.y - camY < H - 20) { e.active = 1; e.wait = 1.1; e.dir = e.x < 0 ? 1 : -1; PP.sfx('tick'); }
    if (e.active) { if (e.wait > 0) e.wait -= dt; else e.x += e.dir * 120 * dt; e.yy = e.y + Math.sin(PP.time * 4) * 3;
      if (!e.hit && e.wait <= 0 && Math.abs(e.x - goat.x) < 12 && Math.abs(e.yy - (goat.y - 8)) < 11) { e.hit = 1; goat.on = null; goat.vx = e.dir * 120; goat.vy = 40; PP.sfx('hit'); PP.shake(4); } }
  }
  // camera & fog
  hiY = Math.min(hiY, goat.y);
  const tgt = goat.y - 110; camY += (Math.min(camY, tgt) - camY) * Math.min(1, dt * 3); if (tgt < camY) camY += (tgt - camY) * Math.min(1, dt * 2);
  const height = Math.max(0, Math.round((160 - hiY) / 10));
  fogV = 5 + Math.min(16, height / 25);
  fog -= fogV * dt; fog = Math.min(fog, camY + H + 30);
  if (goat.y > fog + 6) lose();
  while (nextY > camY - 120) gen();
  ledges = ledges.filter(l => l.y < fog + 60); items = items.filter(i => i.y < fog + 40); eagles = eagles.filter(e => e.x > -60 && e.x < W + 60 && e.y < fog + 40);
  if (Math.random() < dt * (zone(camY) >= 2 ? 20 : 4)) snow.push({ x: Math.random() * W, y: camY - 5, v: 20 + Math.random() * 15 });
  snow = snow.filter(s => s.y < camY + H);
}
function score() { return Math.max(0, Math.round((160 - hiY) / 10)); }
function lose() {
  ended = 1; PP.sfx('lose'); const sc = score(); S.flowers += flowers; if (sc > S.best) { S.best = sc; newBest = 1; } save();
}
// ---------- render ----------
const ZC = [['#5ab4f4', '#d4f4ff'], ['#5a9ce4', '#c4e4fa'], ['#5a7ccc', '#c0d4f4'], ['#141448', '#5a4a9a']];
const PK = [['#a4c8e8', '#7cc49c'], ['#94b0dc', '#8a9cc4'], ['#a4b8e4', '#7c90c8'], ['#3a3a7c', '#2c2c64']];
/* the rock wall, one tall repeating tile for each part of the climb */
const WC = [['#a08c80', '#b4a092', '#806c68', '#c8b4a4'], ['#8c8498', '#a098ac', '#6c647c', '#b8b0c4'], ['#90a0c8', '#a8b8dc', '#7080b0', '#ccd8f0'], ['#4c4a80', '#5c5a94', '#38366a', '#7674b0']];
const wallA = z => art('mgw' + z, 960, 720, c => { const [f, l, d, h] = WC[z], T = Math.PI / 360, XL = y => 66 + 27 * Math.sin(y * T) + 14 * Math.sin(y * T * 3 + 1), XR = y => 894 - 30 * Math.sin(y * T + 2) - 14 * Math.sin(y * T * 2 + 1), r = ART.rnd(z * 41 + 19);
  for (let y = 0; y < 720; y++) { const a = Math.round(XL(y) + (Math.floor(y / 14) * 37 % 9)), b = Math.round(XR(y) - (Math.floor(y / 16) * 53 % 9)); Q(c, a - 3, y, b - a + 6, 1, K); Q(c, a, y, b - a, 1, f); Q(c, a, y, 9, 1, h); Q(c, b - 18, y, 18, 1, d); }
  c.globalCompositeOperation = 'source-atop'; const slab = (x, y, w, hh, m) => { for (const Y of [y - 720, y, y + 720]) { tri(c, [[x - w, Y], [x - w * .7, Y - hh], [x + w * .6, Y - hh * .9], [x + w, Y - hh * .1], [x + w * .7, Y + hh], [x - w * .75, Y + hh * .85]], d); tri(c, [[x - w + 3, Y - 1], [x - w * .7 + 1, Y - hh], [x + w * .6, Y - hh * .9], [x + w - 5, Y - hh * .1], [x + w * .64, Y + hh - 6], [x - w * .72, Y + hh * .85 - 6]], m ? l : f); line(c, x - w * .68, Y - hh + 1, x + w * .55, Y - hh * .9 + 1, h, 2); } };
  for (let i = 0; i < 74; i++) slab(60 + r() * 840, r() * 720, 26 + r() * 56, 14 + r() * 24, r() < .45); for (let i = 0; i < 26; i++) { const x = 90 + r() * 780, y = r() * 720; let a = x, b = y; for (let k = 0; k < 4; k++) { const n = a + (r() - .5) * 20, m = b + 6 + r() * 12; line(c, a, b, n, m, d, 2); a = n; b = m; } }
  for (let i = 0; i < 26; i++) { const x = 90 + r() * 780, y = 20 + r() * 670; if (z === 0) { el(c, x, y, 12 + r() * 12, 4, '#3f9a48'); el(c, x - 2, y - 2, 10 + r() * 8, 2, '#7ad05c'); if (i % 3 === 0) for (let k = 0; k < 5; k++) { const q = x - 12 + k * 6, n = 8 + r() * 22; line(c, q, y, q + 1, y + n, '#3f9a48', 2); el(c, q + 1, y + n, 2, 2, '#7ad05c'); } } else if (z === 1) { if (i % 2) { el(c, x, y, 10, 3, '#7a9a58'); el(c, x, y - 1, 7, 1, '#a8c470'); } } else if (z === 2) { el(c, x, y, 16 + r() * 18, 5, '#ffffff'); el(c, x + 2, y + 4, 14 + r() * 12, 2, '#c4d8f8'); } else if (i % 2) { el(c, x, y, 14 + r() * 16, 4, '#a8b0f0'); } else [[0, 9, '#7af0e8'], [7, 6, '#c89aff'], [-7, 5, '#8ac8ff']].forEach(([q, n, col]) => { tri(c, [[x + q, y - n * 1.6 - 2], [x + q + 5, y + 2], [x + q - 5, y + 2]], K); tri(c, [[x + q, y - n * 1.6], [x + q + 3, y + 1], [x + q - 3, y + 1]], col); }); } c.globalCompositeOperation = 'source-over'; });
function wall() { const B = [1e9, -240, -840, -1640, -1e9].map((v, i) => i ? v : v); for (let z = 0; z < 4; z++) { const top = [-400, -1000, -1800, -1e9][z] - camY, bot = [1e9, -400, -1000, -1800][z] - camY; if (bot < 0 || top > H) continue; g.save(); g.beginPath(); g.rect(0, Math.max(0, top), W, Math.min(H, bot) - Math.max(0, top)); g.clip(); for (let y = -(((camY % 240) + 240) % 240); y < H; y += 240) g.drawImage(wallA(z), 0, y, W, 240.3); g.restore(); if (z < 3 && top > -12) for (let x = 24; x < W - 20; x += 9) { const q = (x * 7) % 5; el(g, x, top + q, 7, 3.4, z === 0 ? '#5a8a50' : z === 1 ? '#c4d8f8' : '#8a90d8'); el(g, x, top - 1.4 + q, 6, 2.4, z === 0 ? '#8ac45c' : z === 1 ? '#ffffff' : '#c8ccff'); } } }
const ledgeA = (t, z, w) => art('mgl' + t + z + w, w * 3 + 24, 60, c => { const X = 12, L = w * 3, rock = t === 'c' ? ['#c49468', '#94643c', '#e4bc8c'] : [['#8a6448', '#64443a', '#b08864'], ['#7c6c74', '#564a5c', '#a4949c'], ['#64749c', '#465480', '#94a4cc'], ['#5a4a8c', '#3e3268', '#8474bc']][z];
  tri(c, [[X - 2, 12], [X + L + 2, 12], [X + L - 4, 30], [X + L * .74, 47], [X + L * .3, 49], [X + 6, 32]], K); tri(c, [[X, 14], [X + L, 14], [X + L - 6, 29], [X + L * .72, 44], [X + L * .32, 46], [X + 8, 31]], rock[1]); tri(c, [[X, 14], [X + L, 14], [X + L - 14, 25], [X + L * .6, 35], [X + L * .3, 37], [X + 8, 26]], rock[0]); for (let x = X + 12; x < X + L - 14; x += 22) { line(c, x, 22, x + 8, 23, rock[2], 2); line(c, x + 9, 27, x + 7, 33, rock[1], 2); }
  if (t === 'c') { Q(c, X - 3, 8, L + 6, 10, K); Q(c, X - 1, 10, L + 2, 6, '#e4bc8c'); Q(c, X - 1, 10, L + 2, 2, '#fff0cc'); let a = X + L * .3, b = 10; for (let k = 0; k < 5; k++) { line(c, a, b, a + (k % 2 ? 6 : -5), b + 7, K, 2); a += k % 2 ? 6 : -5; b += 7; } a = X + L * .68; b = 10; for (let k = 0; k < 4; k++) { line(c, a, b, a + (k % 2 ? -6 : 5), b + 6, K, 2); a += k % 2 ? -6 : 5; b += 6; } return; }
  const T = t === 'i' ? ['#8adcfa', '#e4fbff', '#58acdc'] : z === 0 ? ['#58b84a', '#a4ea70', '#358a42'] : z === 1 ? ['#8cae58', '#c8de8c', '#64803c'] : z === 2 ? ['#eef6ff', '#ffffff', '#b4ccf0'] : ['#b4bcf8', '#eceeff', '#7c84d0']; Q(c, X - 5, 7, L + 10, 10, K); for (let x = X - 3; x < X + L + 3; x += 6) { const n = 4 + (x * 13 % 7); Q(c, x - 1, 14, 8, n + 2, K); } Q(c, X - 3, 9, L + 6, 7, T[0]); for (let x = X - 3; x < X + L; x += 6) { const n = 4 + (x * 13 % 7); Q(c, x, 13, 6, n, x % 4 ? T[0] : T[2]); } Q(c, X - 3, 9, L + 6, 2, T[1]);
  if (t === 'i') { for (let x = X + 8; x < X + L - 4; x += 20) line(c, x, 16, x + 7, 10, '#ffffff', 2); for (let x = X + 6; x < X + L; x += 16) { tri(c, [[x - 1, 20], [x + 7, 20], [x + 3, 34]], K); tri(c, [[x + 1, 20], [x + 5, 20], [x + 3, 31]], '#c4f2ff'); } } else if (z < 2) for (let x = X + 4; x < X + L - 4; x += 15) { line(c, x, 9, x - 2, 3, T[2], 2); line(c, x + 3, 9, x + 5, 4, T[1], 2); } });
function skyFx(z, o) { ART.bg('mgs' + z, c => { ART.sky(c, 0, 0, W, H, ZC[z][0], ZC[z][1], 14); if (z === 3) { const r = ART.rnd(8); for (let k = 0; k < 90; k++) Q(c, r() * W, r() * 130, 1, 1, k % 4 ? '#a8a8f0' : '#ffffff'); el(c, 262, 34, 14, 14, '#fff4d0'); el(c, 257, 30, 3, 2, '#e4d4a4'); el(c, 267, 38, 3, 3, '#e4d4a4'); } else { el(c, 262, 34, 15, 15, '#fff0b0'); el(c, 262, 34, 11, 11, '#fffbe4'); } });
  if (z === 3) { g.globalAlpha = .3; for (let k = 0; k < 3; k++) { g.fillStyle = ['#5affa8', '#5ac8ff', '#c85aff'][k]; g.beginPath(); for (let x = 0; x <= W; x += 6) g.lineTo(x, 24 + k * 10 + Math.sin(x * .03 + PP.time + k) * 9); for (let x = W; x >= 0; x -= 6) g.lineTo(x, 46 + k * 11 + Math.sin(x * .03 + PP.time + k + .5) * 10); g.fill(); } g.globalAlpha = 1; }
  for (let i = 0; i < 4; i++) ART.put(ART.deco('cloud'), (i * 110 + PP.time * (4 + i)) % 420 - 50, 26 + (i * 41) % 60 + o * .3, .8 + i % 2 * .3, { a: z === 3 ? .25 : .9 }); ART.roll(ART.hills('mga' + z, PK[z][0], { y: 90, amp: 10, peaks: 4, snow: 1 }), 40, 52 + o * .4); ART.roll(ART.hills('mgb' + z, PK[z][1], { y: 130, amp: 12, peaks: 3, snow: z > 1, trees: z < 2 ? 'fir' : 0, size: 8, n: 24 }), 190, 70 + o * .7); PP.rect(0, 169 + o * .7, W, 20, PK[z][1]); }
function render() { ART.pace();
  if (state === 'menu') return menu();
  const z = zone(camY + H / 2); skyFx(z, Math.min(26, (-camY % 600) * .05 + (camY > 0 ? 0 : 0))); wall();
  // ledges
  for (const l of ledges) { if (l.gone) continue; const sy = l.y - camY; if (sy < -14 || sy > H + 14) continue; const w = Math.round(l.w / 2) * 2, a = ledgeA(l.t, zone(l.y), w), sh = l.crumble ? Math.sin(PP.time * 50) * 1.2 : 0; PP.rect(l.x - w / 2 + 5, sy + 12, w - 8, 5, 'rgba(20,16,50,.22)'); g.drawImage(a, l.x - w / 2 - 4 + sh, sy - 3.4, w + 8, 20); }
  for (const it of items) { if (it.got) continue; const sy = it.y - camY + Math.sin(PP.time * 3 + it.x) * 1.5; if (sy < -10 || sy > H + 10) continue; ART.glow(it.x, sy, 11, '#fff4b0', .6); PP.rect(it.x - .8, sy + 2, 1.6, 6, '#2f8a3a'); drawFlower(it.x, sy, .42, Math.sin(PP.time * 2 + it.x) * .3); }
  for (const e of eagles) { if (!e.active) continue; const sy = (e.yy || e.y) - camY; drawEagle(e.x, sy, e.dir, e.wait > 0); }
  drawGoat();
  for (const s of snow) { const q = s.v > 28 ? 1.7 : 1; PP.rect(s.x, s.y - camY, q, q, '#fff'); }
  PP.drawParts();
  // fog
  const fy = fog - camY;
  if (fy < H + 24) { for (let k = 0; k < 3; k++) { g.fillStyle = ['rgba(200,212,240,.5)', 'rgba(222,232,250,.75)', 'rgba(246,249,255,.95)'][k]; g.beginPath(); g.moveTo(0, H + 10); for (let x = 0; x <= W + 6; x += 6) { const q = x + PP.time * (10 + k * 7) * (k % 2 ? -1 : 1); g.lineTo(x, fy - 11 + k * 7 - Math.abs(Math.sin(q * .055)) * 8 - Math.abs(Math.sin(q * .021 + k)) * 5); } g.lineTo(W, H + 10); g.fill(); } }
  // charge meter
  if (charge > 0) { const sx = goat.x, sy = goat.y - camY - 30; ART.bar(sx - 15, sy - 4, 30, 7, charge, charge > .85 ? '#ff6a4a' : '#ffd23f'); { const X = sx + chDir * 18, Y = sy - .5; tri(g, [[X, Y - 5.4], [X + chDir * 8, Y], [X, Y + 5.4]], K); tri(g, [[X + chDir, Y - 3.4], [X + chDir * 6, Y], [X + chDir, Y + 3.4]], '#ffffff'); } }
  // hud
  ART.hud(12);
  PP.text(score() + 'M', 4, 3, { c: '#fff' });
  PP.text('BEST ' + Math.max(S.best, score()) + 'M', 60, 3, { c: '#c8d8f0' });
  drawFlower(150, 6, .34); PP.text(String(flowers), 158, 3, { c: '#fff' });
  PP.text(['MEADOW', 'ROCKY CRAGS', 'SNOWFIELDS', 'STARRY PEAK'][zone(hiY)], W - 24, 3, { a: 'r', c: '#ffd23f' });
  if (!ended && PP.button('II', W - 18, 0, 18, 12, { fill: '#8ad4ff' })) { state = 'menu'; }
  if (msgT > 0 && !ended && score() < 5) { PP.box(50, 150, 220, 24, '#24285c', K, '#7a8ad8'); PP.text('HOLD LEFT OR RIGHT SIDE TO CHARGE', 160, 154, { a: 'c', c: '#fff' }); PP.text('LET GO TO LEAP. OUTRUN THE FOG!', 160, 164, { a: 'c', c: '#c8d8f0' }); }
  if (ended && endT > .8) endPanel();
}
function drawFlower(x, y, k = .34, rot = 0) { ART.put(art('mgfl', 33, 33, c => { for (let i = 0; i < 7; i++) { const a = i * .8976; el(c, 16 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, 6, 6, K); } for (let i = 0; i < 7; i++) { const a = i * .8976; el(c, 16 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, 4, 4, i % 2 ? '#ffffff' : '#f0e8ff'); } oe(c, 16, 16, 5, 5, '#ffc22b'); el(c, 14, 14, 2, 1, '#fff0a0'); }), x, y, k, { rot }); }
function drawEagle(x, y, d, warn) { if (warn) { const X = d > 0 ? 11 : W - 11; if (Math.sin(PP.time * 16) > 0) { tri(g, [[X, y - 9], [X + 9, y + 7], [X - 9, y + 7]], K); tri(g, [[X, y - 6.6], [X + 7, y + 5.8], [X - 7, y + 5.8]], '#ff5a4a'); PP.text('!', X, y - 3, { a: 'c', c: '#fff' }); } return; } ART.put(ART.fowl(3, ART.flap(PP.time * 11)), x, y, .72, { flip: d > 0 }); }
/* the goat, facing right: 0 standing, 1 crouched, 2 leaping */
const goatA = (i, p) => art('mgg' + i + p, 84, 84, c => { const { c: f, c2: d, h } = SKINS[i], l = ART.mix(f, '#ffffff', .5), lo = p === 1 ? 7 : 0, E = i === 2 ? '#ffe27a' : K, hd = ART.mix(h, '#402818', .35), leg = (x, a, b, q) => { line(c, x, a, x + b, 78, K, 9); line(c, x, a, x + b, 74, q, 5); Q(c, x + b - 4, 76, 9, 7, K); Q(c, x + b - 3, 77, 7, 4, '#4a3a4a'); };
  if (p === 2) { [[24, -13, d], [31, -11, f], [48, 13, d], [54, 15, f]].forEach(([x, b, q]) => { line(c, x, 58, x + b, 70, K, 9); line(c, x, 58, x + b, 70, q, 5); el(c, x + b, 72, 4, 4, K); el(c, x + b, 72, 2, 2, '#4a3a4a'); }); } else { leg(24, 56 + lo, p ? -5 : 0, d); leg(50, 56 + lo, p ? 4 : 0, d); leg(31, 58 + lo, p ? -4 : 0, f); leg(56, 58 + lo, p ? 5 : 0, f); }
  /* tail and woolly body */ tri(c, [[16, 46 + lo], [4, 34 + lo], [20, 38 + lo]], K); tri(c, [[16, 44 + lo], [7, 36 + lo], [19, 40 + lo]], f); [[24, 50, 12], [38, 48, 13], [50, 50, 12], [30, 56, 10], [46, 57, 10]].forEach(q => el(c, q[0], q[1] + lo, q[2] + 2, q[2] + 1, K)); [[30, 56, 10], [46, 57, 10]].forEach(q => el(c, q[0], q[1] + lo, q[2], q[2] - 1, d)); [[24, 50, 12], [38, 48, 13], [50, 50, 12]].forEach(q => el(c, q[0], q[1] + lo, q[2], q[2] - 1, f)); [[22, 43, 7], [36, 40, 9], [48, 43, 6]].forEach(q => el(c, q[0], q[1] + lo, q[2], 3, l)); [[28, 52], [40, 54], [34, 48]].forEach(q => { line(c, q[0], q[1] + lo, q[0] + 5, q[1] + 2 + lo, d, 2); });
  /* neck, head, horns, beard, bell */ const X = 62, Y = 28 + lo * 1.3; tri(c, [[48, 48 + lo], [54, Y], [68, Y + 4], [62, 56 + lo]], K); tri(c, [[50, 48 + lo], [56, Y + 2], [66, Y + 4], [60, 54 + lo]], f); for (const [q, w] of [[K, 8], [h, 5]]) { line(c, X - 3, Y - 8, X - 9, Y - 17, q, w); line(c, X - 9, Y - 17, X - 17, Y - 19, q, w); } [[-6, -12], [-9, -16], [-14, -18]].forEach(q => Q(c, X + q[0] - 2, Y + q[1] - 1, 4, 2, hd)); tri(c, [[X - 7, Y - 4], [X - 21, Y + 1], [X - 7, Y + 4]], K); tri(c, [[X - 7, Y - 2], [X - 17, Y + 1], [X - 7, Y + 3]], d); oe(c, X, Y, 9, 9, f); oe(c, X + 10, Y + 5, 7, 6, l); el(c, X + 4, Y + 2, 6, 6, f); el(c, X - 1, Y - 5, 5, 2, l); el(c, X + 4, Y - 2, 2, 3, i === 2 ? E : '#ffffff'); el(c, X + 5, Y - 2, 1, 2, K); el(c, X + 14, Y + 3, 1, 1, K); line(c, X + 9, Y + 8, X + 15, Y + 8, d, 1); tri(c, [[X + 3, Y + 10], [X + 12, Y + 11], [X + 6, Y + 21]], K); tri(c, [[X + 5, Y + 11], [X + 10, Y + 11], [X + 7, Y + 18]], l);
  line(c, 54, Y + 14, 66, Y + 17, '#f0483e', 4); oe(c, 60, Y + 21, 4, 4, '#ffc22b'); Q(c, 60, Y + 22, 1, 3, K); });
function drawGoat() { const x = goat.x, y = goat.y - camY, sq = goat.sq, air = !goat.on; if (!air && camY !== 0) ART.shade(x, y + .6, 10, 1.6, .3); ART.base(goatA(S.skin, air ? 2 : sq > .08 ? 1 : 0), x, y + (air ? 2 : .8), .36, { flip: goat.face < 0, rot: air ? Math.max(-.5, Math.min(.5, goat.vy / 500)) * goat.face : 0, sy: sq < 0 ? 1 + sq * .5 : 1 - Math.max(0, sq) * .12, sx: sq < 0 ? 1 - sq * .3 : 1 }); }
function endPanel() {
  PP.rect(0, 0, W, H, 'rgba(30,40,100,.35)'); ART.panel(66, 28, 188, 120); PP.rect(68, 30, 184, 21, '#a8d4ff');
  PP.text('LOST IN THE FOG', 160, 34, { a: 'c', s: 1.5, c: K });
  PP.text(score() + 'M', 160, 57, { a: 'c', s: 3, c: '#c8601a' });
  PP.text(newBest ? 'NEW BEST!' : 'BEST ' + S.best + 'M', 160, 83, { a: 'c', c: newBest ? '#1f8a42' : '#5a5a8a' });
  drawFlower(140, 98); PP.text('+' + flowers + '  (' + S.flowers + ')', 148, 95, { c: K });
  if (PP.button('CLIMB AGAIN', 82, 108, 156, 16, { fill: '#8ae06a' })) start();
  if (PP.button('GOATS', 110, 128, 100, 14, { fill: '#8ad4ff' })) state = 'menu';
}
function menu() {
  skyFx(0, 0); PP.rect(0, 158, W, 30, '#58b84a'); PP.rect(0, 158, W, 1.4, '#a4ea70'); [[20, 'fir'], [300, 'fir'], [62, 'bush'], [262, 'rock']].forEach(([x, k]) => ART.stand(k, x, 160, .8));
  ART.title(['MOUNTAIN GOAT'], 6, ['#ffffff'], PP.time, 3.4);
  PP.text('BEST ' + S.best + 'M', 110, 37, { a: 'c', c: '#fff', sh: K }); drawFlower(196, 40); PP.text(String(S.flowers), 204, 37, { c: '#fff', sh: K });
  SKINS.forEach((sk, i) => { const x = 14 + i * 60, y = 50, own = S.own[i], on = S.skin === i;
    PP.rect(x + 2, y + 3, 54, 70, 'rgba(20,20,50,.3)'); PP.box(x, y, 54, 70, on ? '#ffe27a' : '#fff8e4', K); el(g, x + 27, y + 41, 17, 3.4, on ? '#e0b040' : '#d8d0c0');
    const sv = S.skin; S.skin = i; const gs = goat; goat = { x: x + 27, y: y + 40, face: 1, sq: 0, on: 1, vy: 0 }; const cy = camY; camY = 0; drawGoat(); goat = gs; camY = cy; S.skin = sv;
    PP.text(sk.n, x + 27, y + 46, { a: 'c', c: K });
    if (own) { if (!on && PP.button('PICK', x + 5, y + 55, 44, 12, { fill: '#8ad4ff' })) { S.skin = i; save(); PP.sfx('click'); } if (on) PP.text('READY', x + 27, y + 57, { a: 'c', c: '#1f8a42' }); }
    else { const can = S.flowers >= sk.cost; if (PP.button(String(sk.cost), x + 5, y + 55, 44, 12, { fill: '#ffc22b', disabled: !can }) && can) { S.flowers -= sk.cost; S.own[i] = 1; S.skin = i; save(); PP.sfx('power'); } drawFlower(x + 11, y + 60.5, .28); } });
  if (PP.button('CLIMB!', 110, 130, 100, 20, { fill: '#8ae06a', s: 1.5 })) start();
  PP.text('HOLD A SIDE TO CHARGE, LET GO TO LEAP', 160, 164, { a: 'c', c: '#fff', sh: K });
}
