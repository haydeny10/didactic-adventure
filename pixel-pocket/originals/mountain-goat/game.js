/* Mountain Goat - an original Pixel Pocket game */
const W = 320, H = 180, G = 420;
PP.screen(W, H, '#8ad0ff'); PP.wide = 'in';
const g = PP.x, K = '#000';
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
const ZC = [['#8ad0ff', '#c8ecff'], ['#7ab8e8', '#b8dcf8'], ['#6a8ac8', '#a8c0e8'], ['#2a2a5a', '#4a4a8a']];
function render() {
  if (state === 'menu') return menu();
  const z = zone(camY + H / 2), zc = ZC[z];
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, zc[0]); gr.addColorStop(1, zc[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (z === 3) { for (let i = 0; i < 40; i++) PP.rect((i * 97) % W, (i * 31 + camY * .05 % H + H) % H, 1, 1, '#fff'); g.globalAlpha = .25; for (let k = 0; k < 3; k++) { g.fillStyle = ['#5affa8', '#5ac8ff', '#c85aff'][k]; g.beginPath(); for (let x = 0; x <= W; x += 10) g.lineTo(x, 30 + k * 8 + Math.sin(x * .03 + PP.time + k) * 8); for (let x = W; x >= 0; x -= 10) g.lineTo(x, 40 + k * 8 + Math.sin(x * .03 + PP.time + k) * 8); g.fill(); } g.globalAlpha = 1; }
  // distant peaks (parallax)
  for (let layer = 0; layer < 2; layer++) {
    const par = .15 + layer * .15, col = layer ? '#8a9ab8' : '#aab8d0';
    g.fillStyle = z === 3 ? (layer ? '#3a3a6a' : '#2e2e5e') : col; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) { const yy = 90 + layer * 30 - 40 * Math.abs(Math.sin(x * .013 + layer * 2)) - 20 * Math.abs(Math.sin(x * .031 + layer)) + ((-camY * par) % 60) * 0; g.lineTo(x, yy + Math.min(60, Math.max(-40, -camY * par * .02))); }
    g.lineTo(W, H); g.fill();
  }
  // the cliff face the ledges stick out of
  const RL = ['#ae9e88', '#9e948c', '#b4bccc', '#62628a'];
  const RC = [['#9a8a76', '#86765f', '#6e604c'], ['#8a8078', '#766c64', '#5e5650'], ['#98a0b4', '#828aa0', '#6a7088'], ['#4e4e72', '#40405e', '#32324a']];
  for (let sy = -12 - ((camY % 12) + 12) % 12; sy < H; sy += 12) {
    const wy = Math.round(camY + sy), bi = Math.floor(wy / 12), rc = RC[zone(wy)];
    const xl = 24 + 12 * Math.sin(wy * .013) + 7 * Math.sin(wy * .041), xr = W - 24 - 12 * Math.sin(wy * .011 + 2) - 7 * Math.sin(wy * .037 + 1);
    PP.rect(xl, sy, xr - xl, 12, rc[0]);
    PP.rect(xl, sy, 4, 12, rc[1]); PP.rect(xr - 4, sy, 4, 12, rc[2]);
    const h1 = ((bi * 9301 + 49297) % 233280) / 233280, h2 = ((bi * 4253 + 1931) % 9973) / 9973;
    for (let k = 0; k < 3; k++) { const r1 = (((bi * 73 + k * 151) * 2654435761) >>> 0) % 1000 / 1000, r2 = (((bi * 31 + k * 977) * 2246822519) >>> 0) % 1000 / 1000; const bx = xl + 6 + r1 * (xr - xl - 40), bw = 12 + r2 * 18; PP.rect(bx, sy + 2 + (k % 2) * 3, bw, 6, k === 1 ? RL[zone(wy)] : rc[1]); PP.rect(bx, sy + 8 + (k % 2) * 3 - 1, bw, 1, rc[2]); }
    PP.rect(xl + 10 + h1 * (xr - xl - 40), sy + 3, 14 + h2 * 20, 2, rc[1]);
    PP.rect(xl + 30 + h2 * (xr - xl - 70), sy + 8, 8 + h1 * 12, 1, rc[2]);
    if (h1 > .6) PP.rect(xl + h2 * (xr - xl - 10), sy + 1, 2, 9, rc[2]);
    if (zone(wy) >= 2 && h2 > .5) PP.rect(xl + 6 + h1 * (xr - xl - 30), sy, 18, 3, '#f4f8ff');
    if (zone(wy) === 0 && h2 > .7) { PP.rect(xl + 8 + h1 * (xr - xl - 30), sy + 6, 6, 3, '#5aa84a'); }
  }
  // ledges
  for (const l of ledges) { if (l.gone) continue; const sy = l.y - camY; if (sy < -10 || sy > H + 10) continue;
    const lz = zone(l.y), top = l.t === 'i' ? '#c8f0ff' : l.t === 'c' ? '#b0987a' : l.t === 's' ? '#7ae87a' : lz === 0 ? '#6ac850' : lz >= 2 ? '#f4f8ff' : '#8ab860';
    const sh = l.crumble ? Math.sin(PP.time * 50) * 1 : 0;
    PP.rect(l.x - l.w / 2 + 2, sy + 11, l.w - 4, 3, 'rgba(0,0,0,.18)'); PP.rect(l.x - l.w / 2 + sh, sy, l.w, 6, l.t === 'c' ? '#a07850' : '#6a4e38'); PP.rect(l.x - l.w / 2 + 3 + sh, sy + 6, l.w - 6, 3, '#4e3828'); PP.rect(l.x - l.w / 2 + 8 + sh, sy + 9, l.w - 16, 2, '#3a281c');
    PP.rect(l.x - l.w / 2 + sh, sy, l.w, 2, top);
    if (l.t === 'c') { PP.rect(l.x - 4 + sh, sy + 2, 1, 4, '#4a3a2a'); PP.rect(l.x + 5 + sh, sy + 1, 1, 3, '#4a3a2a'); }
    if (l.t === 'i') { PP.rect(l.x - l.w / 2 + 4, sy + 2, 2, 3, '#e8faff'); PP.rect(l.x + l.w / 2 - 7, sy + 2, 2, 4, '#e8faff'); }
    if (l.t === 's') { PP.rect(l.x - 5, sy - 3, 10, 3, '#3a9a3a'); PP.rect(l.x - 3, sy - 4, 2, 1, '#ff6a8a'); PP.rect(l.x + 2, sy - 4, 2, 1, '#ffd23f'); }
    if (lz === 0 && l.t === 'n' && l.w > 30) { PP.rect(l.x - l.w / 2 + 5, sy - 2, 1, 2, '#3a8a2a'); PP.rect(l.x + l.w / 2 - 8, sy - 2, 1, 2, '#3a8a2a'); } }
  for (const it of items) { if (it.got) continue; const sy = it.y - camY + Math.sin(PP.time * 3 + it.x) * 1.5; if (sy < -10 || sy > H + 10) continue; PP.rect(it.x - 1, sy, 1, 5, '#3a8a2a'); for (let k = 0; k < 6; k++) { const a = k * 1.047 + PP.time; PP.rect(it.x + Math.cos(a) * 2.5 - 1, sy - 2 + Math.sin(a) * 2.5 - 1, 2, 2, '#fff'); } PP.rect(it.x - 1, sy - 3, 2, 2, '#ffd23f'); }
  for (const e of eagles) { if (!e.active) continue; const sy = (e.yy || e.y) - camY; drawEagle(e.x, sy, e.dir, e.wait > 0); }
  drawGoat();
  for (const s of snow) PP.rect(s.x, s.y - camY, 1, 1, '#fff');
  PP.drawParts();
  // fog
  const fy = fog - camY;
  if (fy < H + 10) { g.fillStyle = 'rgba(230,236,248,.55)'; g.fillRect(0, fy - 10, W, H); g.fillStyle = 'rgba(240,244,252,.85)'; g.fillRect(0, fy, W, H);
    for (let x = 0; x < W; x += 14) { g.beginPath(); g.arc(x + Math.sin(PP.time + x) * 3, fy, 9, Math.PI, 0); g.fill(); } }
  // charge meter
  if (charge > 0) { const sx = goat.x, sy = goat.y - camY - 30; PP.rect(sx - 13, sy, 26, 5, '#000'); PP.rect(sx - 12, sy + 1, 24 * charge, 3, charge > .85 ? '#ff6a4a' : '#ffd23f'); PP.rect(sx + chDir * 16 - 1, sy, 3, 5, '#fff'); }
  // hud
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.35)');
  PP.text(score() + 'M', 4, 3, { c: '#fff' });
  PP.text('BEST ' + Math.max(S.best, score()) + 'M', 60, 3, { c: '#c8d8f0' });
  drawFlower(150, 5); PP.text(String(flowers), 158, 3, { c: '#fff' });
  PP.text(['MEADOW', 'ROCKY CRAGS', 'SNOWFIELDS', 'STARRY PEAK'][zone(hiY)], W - 24, 3, { a: 'r', c: '#ffd23f' });
  if (!ended && PP.button('II', W - 18, 0, 18, 12, { fill: '#445' })) { state = 'menu'; }
  if (msgT > 0 && !ended && score() < 5) { PP.box(50, 150, 220, 24, 'rgba(0,0,0,.55)', '#ffd23f'); PP.text('HOLD LEFT OR RIGHT SIDE TO CHARGE', 160, 154, { a: 'c', c: '#fff' }); PP.text('LET GO TO LEAP. OUTRUN THE FOG!', 160, 164, { a: 'c', c: '#c8d8f0' }); }
  if (ended && endT > .8) endPanel();
}
function drawFlower(x, y) { for (let k = 0; k < 6; k++) { const a = k * 1.047; PP.rect(x + Math.cos(a) * 2.5 - 1, y + Math.sin(a) * 2.5 - 1, 2, 2, '#fff'); } PP.rect(x - 1, y - 1, 2, 2, '#ffd23f'); }
function drawEagle(x, y, d, warn) {
  if (warn) { const wx = d > 0 ? 6 : W - 10; if (Math.sin(PP.time * 16) > 0) PP.text('!', wx, y - 4, { c: '#ff5a4a', s: 2, sh: K }); return; }
  const f = Math.sin(PP.time * 14) > 0;
  g.save(); g.translate(x, y); g.scale(d, 1);
  PP.rect(-8, -2, 14, 5, '#6a4a2a'); PP.rect(4, -4, 5, 5, '#fff'); PP.rect(8, -2, 3, 2, '#ffd23f'); PP.rect(6, -3, 1, 1, '#000'); PP.rect(-12, -1, 5, 3, '#5a3a1a');
  if (f) { PP.rect(-5, -10, 8, 8, '#5a3a1a'); } else { PP.rect(-5, 3, 8, 6, '#5a3a1a'); }
  g.restore();
}
function drawGoat() {
  const sk = SKINS[S.skin], x = goat.x, y = goat.y - camY;
  const sq = goat.sq > 0 ? goat.sq * 3 : goat.sq * -4;
  g.save(); g.translate(x, y); g.scale(goat.face * 1.7, 1.7);
  if (!goat.on) g.rotate(Math.max(-.5, Math.min(.5, goat.vy / 500)) * -1);
  const by = -10 + (goat.sq > 0 ? sq : 0);
  const legs = goat.on ? (goat.sq > 0 ? 4 - sq * .6 : 4) : 3;
  PP.rect(-5, by + 6, 2, legs, sk.c2); PP.rect(3, by + 6, 2, legs, sk.c2);
  PP.rect(-6, by + 1, 12, 6, sk.c); PP.rect(-6, by + 5, 12, 1, sk.c2);
  PP.rect(-8, by + 1, 2, 2, sk.c); // tail
  PP.rect(4, by - 4, 5, 6, sk.c); PP.rect(8, by - 2, 2, 3, sk.c); PP.rect(7, by - 3, 1, 1, '#000');
  PP.rect(4, by - 6, 1, 3, sk.h); PP.rect(3, by - 7, 2, 1, sk.h); PP.rect(6, by - 6, 1, 2, sk.h);
  PP.rect(7, by + 2, 2, 2, sk.c2); // beard
  PP.rect(-1, by + 7, 2, 1, '#e85a5a'); PP.rect(-1, by + 8, 2, 2, '#ffd23f'); // bell
  g.restore();
}
function endPanel() {
  PP.box(70, 34, 180, 112, '#1a2a4a', '#c8d8f0');
  PP.text('LOST IN THE FOG', 160, 42, { a: 'c', s: 1.5, c: '#fff', sh: K });
  PP.text(score() + 'M', 160, 58, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  PP.text(newBest ? 'NEW BEST!' : 'BEST ' + S.best + 'M', 160, 84, { a: 'c', c: newBest ? '#7aff8a' : '#c8d8f0' });
  drawFlower(140, 98); PP.text('+' + flowers + '  (' + S.flowers + ')', 148, 95, { c: '#fff' });
  if (PP.button('CLIMB AGAIN', 82, 108, 156, 16, { fill: '#3a8a4a' })) start();
  if (PP.button('GOATS', 110, 128, 100, 13, { fill: '#5a4a8a' })) state = 'menu';
}
function menu() {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6ab0f0'); gr.addColorStop(1, '#c8ecff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#9aaac8'; g.beginPath(); g.moveTo(0, H); g.lineTo(60, 70); g.lineTo(110, 110); g.lineTo(180, 40); g.lineTo(250, 100); g.lineTo(290, 75); g.lineTo(W, 110); g.lineTo(W, H); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(160, 58); g.lineTo(180, 40); g.lineTo(200, 58); g.lineTo(190, 54); g.lineTo(180, 60); g.lineTo(170, 54); g.fill();
  PP.text('MOUNTAIN GOAT', 160, 8, { a: 'c', s: 3, c: '#fff', sh: '#2a4a7a' });
  PP.text('BEST ' + S.best + 'M', 110, 32, { a: 'c', c: '#1a3a6a' }); drawFlower(196, 35); PP.text(String(S.flowers), 204, 32, { c: '#1a3a6a' });
  SKINS.forEach((sk, i) => { const x = 14 + i * 60, y = 50, own = S.own[i], on = S.skin === i;
    PP.box(x, y, 54, 70, on ? '#3a8a4a' : '#24345a', on ? '#7aff8a' : '#4a5a8a');
    const sv = S.skin; S.skin = i; const gs = goat; goat = { x: x + 27, y: y + 40, face: 1, sq: 0, on: 1, vy: 0 }; const cy = camY; camY = 0; drawGoat(); goat = gs; camY = cy; S.skin = sv;
    PP.text(sk.n, x + 27, y + 46, { a: 'c', c: '#fff' });
    if (own) { if (!on && PP.button('PICK', x + 5, y + 55, 44, 12, { fill: '#2a5a9a' })) { S.skin = i; save(); PP.sfx('click'); } if (on) PP.text('READY', x + 27, y + 57, { a: 'c', c: '#7aff8a' }); }
    else { const can = S.flowers >= sk.cost; if (PP.button(String(sk.cost), x + 5, y + 55, 44, 12, { fill: can ? '#8a6a2a' : '#3a3a4a', disabled: !can }) && can) { S.flowers -= sk.cost; S.own[i] = 1; S.skin = i; save(); PP.sfx('power'); } drawFlower(x + 12, y + 61); } });
  if (PP.button('CLIMB!', 110, 130, 100, 20, { fill: '#e85a3a' })) start();
  PP.text('HOLD A SIDE TO CHARGE, LET GO TO LEAP', 160, 160, { a: 'c', c: '#1a3a6a' });
}
