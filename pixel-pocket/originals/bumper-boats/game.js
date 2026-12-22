/* Bumper Boats - an original Pixel Pocket arena game */
const W = 320, H = 200;
PP.screen(W, H, '#2a8ad8'); PP.wide = 'free';
const g = PP.x, K = '#0a1a2a', R = 9;
const COLS = [['#ff5a3a', '#ffb08a', 'YOU'], ['#3a7ae8', '#9ac0ff', 'BLUE'], ['#ffd23f', '#fff0a0', 'SUNNY'], ['#5ad87a', '#b8f8c8', 'MINTY'], ['#c87aff', '#e8c8ff', 'GRAPE'], ['#ff7ab8', '#ffc8e0', 'ROSIE']];
const POOLS = [
  { n: 'PADDLING POOL', rivals: 1, rocks: [], pool: 0, cur: 0, ai: .55 },
  { n: 'FOUNTAIN SPLASH', rivals: 2, rocks: [[160, 106, 16]], pool: 0, cur: 0, ai: .62 },
  { n: 'ISLAND HOP', rivals: 2, rocks: [[96, 80, 12], [224, 80, 12], [160, 140, 12]], pool: 0, cur: 0, ai: .7 },
  { n: 'WHIRLPOOL', rivals: 3, rocks: [], pool: 1, cur: 0, ai: .76 },
  { n: 'LAZY RIVER', rivals: 3, rocks: [[160, 106, 26]], pool: 0, cur: 1, ai: .82 },
  { n: 'GRAND SPLASH', rivals: 4, rocks: [[110, 106, 10], [210, 106, 10]], pool: 1, cur: 0, ai: .88 },
];
const RIP = []; for (let k = 0; k < 60; k++) RIP.push([Math.random(), Math.random()]);
const AX = 18, AY = 22, AW = 284, AH = 168;   // pool water area
let S = PP.load('bumper-boats', { open: 1, wins: [] });
let rt = 45, state = 'menu', lv = 0, P, boats, items, clock = 0, msg = '', msgT = 0, result = null, ctl = null, splash = [], itemT = 0, endT = 0, round = 0, roundWins = [0, 0];
function start(i) { lv = i; P = POOLS[i]; round = 0; roundWins = [0, 0]; newRound(); }
function newRound() { const n = P.rivals + 1; boats = [];
  for (let k = 0; k < n; k++) { const a = Math.PI / 2 + k * Math.PI * 2 / n, rx = AW / 2 - 30, ry = AH / 2 - 26; boats.push({ id: k, x: AX + AW / 2 + Math.cos(a) * rx, y: AY + AH / 2 + Math.sin(a) * ry, vx: 0, vy: 0, ang: a + Math.PI, soak: 0, boost: 1, bt: 0, out: false, sink: 0, star: 0, hitT: 0, think: 0, tx: 0, ty: 0 }); }
  items = []; splash = []; itemT = 3; endT = 0; rt = 45; result = null; state = 'count'; msgT = 2; msg = 'ROUND ' + (round + 1); PP.sfx('click'); }
const alive = () => boats.filter(b => !b.out);
function doBoost(b) { if (b.boost < 1 || b.out) return; b.boost = 0; b.bt = .35; const sp = Math.hypot(b.vx, b.vy) || 1; const dx = b.vx / sp, dy = b.vy / sp; const ax = sp > 5 ? dx : Math.cos(b.ang), ay = sp > 5 ? dy : Math.sin(b.ang); b.vx += ax * 150; b.vy += ay * 150; PP.sfx('jump'); for (let k = 0; k < 8; k++) splash.push({ x: b.x - ax * 10, y: b.y - ay * 10, vx: -ax * 40 + (Math.random() - .5) * 40, vy: -ay * 40 + (Math.random() - .5) * 40, t: .5 }); }
function cpu(b, dt) { const D = P.ai; b.think -= dt;
  if (b.think <= 0) { b.think = .25 + Math.random() * .3; const foes = alive().filter(o => o !== b); if (!foes.length) return { ax: 0, ay: 0 };
    let best = null, bs = -1e9; foes.forEach(o => { const d = Math.hypot(o.x - b.x, o.y - b.y); const sc = -d + o.soak * 60 + (o.id === 0 ? 8 : 0); if (sc > bs) { bs = sc; best = o; } }); b.target = best;
    const it = items.find(i2 => Math.hypot(i2.x - b.x, i2.y - b.y) < 60); b.item = it && b.soak > .4 ? it : null; }
  const tg = b.item || b.target; if (!tg || tg.out) return { ax: 0, ay: 0 };
  if (b.backT > 0) { b.backT -= dt; let ax = b.x - tg.x, ay = b.y - tg.y; const l = Math.hypot(ax, ay) || 1; return { ax: ax / l * D, ay: ay / l * D }; }
  if (!b.item && Math.hypot(tg.x - b.x, tg.y - b.y) < R * 2 + 3 && Math.hypot(b.vx, b.vy) < 70) { b.backT = .5 + Math.random() * .4; }
  let tx = tg.x + (tg.vx || 0) * .3, ty = tg.y + (tg.vy || 0) * .3;
  // steer around rocks
  P.rocks.forEach(([rx, ry, rr]) => { const dx = b.x - rx, dy = b.y - ry, d = Math.hypot(dx, dy); if (d < rr + 30) { tx += dx / d * 40; ty += dy / d * 40; } });
  const cx = AX + AW / 2, cy = AY + AH / 2; if (b.soak > .55 && Math.random() < .5) { tx = tx * .6 + cx * .4; ty = ty * .6 + cy * .4; }
  let ax = tx - b.x, ay = ty - b.y; const l = Math.hypot(ax, ay) || 1; ax /= l; ay /= l;
  const d = Math.hypot(tg.x - b.x, tg.y - b.y); if (!b.item && d < 55 && b.boost >= 1 && Math.random() < dt * 3 * D) { const dot = (b.vx * ax + b.vy * ay) / (Math.hypot(b.vx, b.vy) || 1); if (dot > .7) doBoost(b); }
  return { ax: ax * D, ay: ay * D }; }
const MUS_G = PP.genSong('bumper-boats', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state === 'count') { if (msgT <= 0) { state = 'play'; msg = 'BUMP!'; msgT = .7; PP.sfx('power'); } return; }
  if (state !== 'play' && state !== 'roundEnd') return;
  if (state === 'roundEnd') { endT -= dt; if (endT <= 0) nextRound(); }
  boats.forEach(b => {
    if (b.out) { b.sink = Math.min(1, b.sink + dt); return; }
    let ax = 0, ay = 0;
    if (b.id === 0 && state === 'play') { const c = ctl ? ctl() : null;
      if (c) { ax = c.ax; ay = c.ay; if (c.boost) doBoost(b); }
      else { ax = (PP.down('ArrowRight', 'KeyD') ? 1 : 0) - (PP.down('ArrowLeft', 'KeyA') ? 1 : 0); ay = (PP.down('ArrowDown', 'KeyS') ? 1 : 0) - (PP.down('ArrowUp', 'KeyW') ? 1 : 0);
        if (PP.ptr.down && !(PP.isTouch && PP.ptr.x > 258 && PP.ptr.y > 146)) { const dx = PP.ptr.x - b.x, dy = PP.ptr.y - b.y, d = Math.hypot(dx, dy); if (d > 6) { ax = dx / d; ay = dy / d; } }
        const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; } if (PP.hit('Space', 'boost', 'ShiftLeft')) doBoost(b); } }
    else if (state === 'play') { const c = cpu(b, dt); ax = c.ax; ay = c.ay; }
    const thrust = 230 * (b.star > 0 ? 1.25 : 1); b.vx += ax * thrust * dt; b.vy += ay * thrust * dt;
    if (ax || ay) { const ta = Math.atan2(ay, ax); let da = ta - b.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); b.ang += da * Math.min(1, dt * 8); }
    // currents
    const cx = AX + AW / 2, cy = AY + AH / 2, dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy) || 1;
    if (P.pool) { b.vx += (-dx / d * 40 - dy / d * 50) * dt; b.vy += (-dy / d * 40 + dx / d * 50) * dt; if (d < 14) { b.soak += dt * .25; } }
    if (P.cur) { b.vx += -dy / d * 70 * dt; b.vy += dx / d * 70 * dt; }
    const drag = Math.pow(.35, dt); b.vx *= drag; b.vy *= drag;
    const sp = Math.hypot(b.vx, b.vy), mx = 190 + (b.bt > 0 ? 120 : 0); if (sp > mx) { b.vx *= mx / sp; b.vy *= mx / sp; }
    b.x += b.vx * dt; b.y += b.vy * dt; b.boost = Math.min(1, b.boost + dt * (b.id === 0 ? .45 : .3)); if (b.bt > 0) b.bt -= dt; if (b.star > 0) b.star -= dt; if (b.hitT > 0) b.hitT -= dt;
    // walls
    if (b.x < AX + R) { b.x = AX + R; b.vx = Math.abs(b.vx) * .7; } if (b.x > AX + AW - R) { b.x = AX + AW - R; b.vx = -Math.abs(b.vx) * .7; }
    if (b.y < AY + R) { b.y = AY + R; b.vy = Math.abs(b.vy) * .7; } if (b.y > AY + AH - R) { b.y = AY + AH - R; b.vy = -Math.abs(b.vy) * .7; }
    P.rocks.forEach(([rx, ry, rr]) => { const ex = b.x - rx, ey = b.y - ry, e = Math.hypot(ex, ey); if (e < rr + R) { const nx = ex / e, ny = ey / e; b.x = rx + nx * (rr + R); b.y = ry + ny * (rr + R); const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.7 * vn * nx; b.vy -= 1.7 * vn * ny; } } });
    if (Math.random() < sp / 400) splash.push({ x: b.x - Math.cos(b.ang) * 9, y: b.y - Math.sin(b.ang) * 9, vx: (Math.random() - .5) * 20, vy: (Math.random() - .5) * 20, t: .5 });
  });
  // collisions between boats
  for (let i = 0; i < boats.length; i++) for (let j = i + 1; j < boats.length; j++) { const a = boats[i], b = boats[j]; if (a.out || b.out) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= R * 2 || d === 0) continue; const nx = dx / d, ny = dy / d, ov = R * 2 - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
    const va = a.vx * nx + a.vy * ny, vb = b.vx * nx + b.vy * ny, rel = va - vb; if (rel <= 0) continue;
    const ka = a.star > 0 ? 1.6 : 1, kb = b.star > 0 ? 1.6 : 1, imp = rel * 1.1;
    a.vx -= imp * nx * .8 / ka; a.vy -= imp * ny * .8 / ka; b.vx += imp * nx * .8 / kb; b.vy += imp * ny * .8 / kb;
    // whoever was moving into the other does less soaking to themselves
    const pa = Math.max(0, va), pb = Math.max(0, -vb), tot = pa + pb + 1;
    const dmg = Math.max(0, rel - 30) / 520; a.soak += dmg * (pb / tot) * 1.6 * kb / ka * (a.id === 0 ? .72 : 1); b.soak += dmg * (pa / tot) * 1.6 * ka / kb * (b.id === 0 ? .72 : 1);
    if (rel > 60) { PP.sfx(rel > 160 ? 'boom' : 'hit'); if (a.id === 0 || b.id === 0) PP.shake(rel > 160 ? 4 : 2); a.hitT = b.hitT = .25; for (let k = 0; k < 10; k++) splash.push({ x: a.x + nx * R, y: a.y + ny * R, vx: (Math.random() - .5) * 90, vy: (Math.random() - .5) * 90, t: .6 }); } }
  boats.forEach(b => { if (!b.out && b.soak >= 1) { b.out = true; b.soak = 1; PP.sfx(b.id === 0 ? 'lose' : 'pop'); PP.floatText(COLS[b.id][2] + ' SOAKED', b.x, b.y - 14, '#fff'); for (let k = 0; k < 20; k++) splash.push({ x: b.x, y: b.y, vx: (Math.random() - .5) * 120, vy: (Math.random() - .5) * 120, t: .8 }); } });
  // items
  itemT -= dt; if (itemT <= 0 && items.length < 2 && state === 'play') { itemT = 5 + Math.random() * 4; let x, y, tries = 0; do { x = AX + 20 + Math.random() * (AW - 40); y = AY + 20 + Math.random() * (AH - 40); tries++; } while (tries < 20 && P.rocks.some(([rx, ry, rr]) => Math.hypot(x - rx, y - ry) < rr + 14)); items.push({ x, y, k: Math.random() < .6 ? 'duck' : 'star', t: 10 }); }
  items.forEach(it => { it.t -= dt; boats.forEach(b => { if (!b.out && !it.got && Math.hypot(b.x - it.x, b.y - it.y) < R + 6) { it.got = true; if (it.k === 'duck') { b.soak = Math.max(0, b.soak - .35); PP.floatText('DRY', it.x, it.y - 8, '#9fe0ff'); } else { b.star = 6; PP.floatText('POWER', it.x, it.y - 8, '#ffd23f'); } if (b.id === 0) PP.sfx('coin'); } }); });
  items = items.filter(it => !it.got && it.t > 0);
  splash.forEach(s => { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; }); splash = splash.filter(s => s.t > 0);
  if (state === 'play') { rt -= dt; if (rt <= 0) { const al2 = alive(), low = Math.min(...al2.map(b => b.soak)); al2.forEach(b => { if (b.soak > low + .001) { b.out = true; } }); if (alive().length > 1) alive().slice(1).forEach(b => b.out = true); msg = 'TIME UP'; }
    const al = alive(); if (boats[0].out || al.length <= 1) { const won = !boats[0].out; roundWins[won ? 0 : 1]++; state = 'roundEnd'; endT = 1.8; msg = won ? 'YOU WIN THE ROUND!' : 'SOAKED!'; msgT = 1.8; PP.sfx(won ? 'win' : 'lose'); } }
}
function nextRound() { round++; if (roundWins[0] >= 2 || roundWins[1] >= 2) { const won = roundWins[0] >= 2; if (won) { S.open = Math.max(S.open, lv + 2); S.wins[lv] = 1; PP.save('bumper-boats', S); PP.burst(160, 90, 40, ['#ffd23f', '#fff', '#5ad8ff'], 120, 1, 60); } result = { won }; state = 'done'; PP.sfx(won ? 'win' : 'lose'); return; } newRound(); }
// ---------- drawing ----------
function boat(b) { const c = COLS[b.id], x = Math.round(b.x), y = Math.round(b.y + b.sink * 3);
  if (b.out) g.globalAlpha = 1 - b.sink * .6;
  g.fillStyle = '#00000033'; g.beginPath(); g.ellipse(x + 1, y + 3, R + 1, R - 1, 0, 0, 7); g.fill();
  g.fillStyle = b.hitT > 0 ? '#fff' : c[0]; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = c[1]; g.beginPath(); g.arc(x - 2, y - 3, R - 5, Math.PI, Math.PI * 1.8); g.fill();
  g.fillStyle = '#2a4a6a'; g.beginPath(); g.arc(x, y, R - 4, 0, 7); g.fill();
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + .3; PP.rect(x + Math.cos(a) * (R - 2) - 1, y + Math.sin(a) * (R - 2) - 1, 2, 2, '#ffffff99'); }
  const hx = x + Math.cos(b.ang) * 1.5, hy = y + Math.sin(b.ang) * 1.5; PP.rect(hx - 2.5, hy - 3, 5, 5, '#f0c8a0'); PP.rect(hx - 3, hy - 4, 6, 2, c[0]); PP.rect(hx + Math.cos(b.ang) * 2 - .5, hy + Math.sin(b.ang) * 2, 1, 1, K);
  if (b.star > 0 && Math.floor(clock * 10) % 2) { g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, R + 2, 0, 7); g.stroke(); }
  if (b.id === 0 && !b.out && state !== 'menu') { const my = y - R - 15 + Math.round(Math.sin(clock * 6)); PP.rect(x - 4, my - 1, 9, 2, K); PP.rect(x - 3, my, 7, 2, '#ffd23f'); PP.rect(x - 2, my + 2, 5, 1, '#ffd23f'); PP.rect(x - 1, my + 3, 3, 1, '#ffd23f'); PP.rect(x, my + 4, 1, 1, '#ffd23f'); }
  if (!b.out) { PP.rect(x - 8, y - R - 6, 16, 3, '#00000066'); PP.rect(x - 8, y - R - 6, 16 * b.soak, 3, b.soak > .7 ? '#ff5a5a' : '#5ad8ff'); }
  g.globalAlpha = 1; }
function pool() {
  // deck tiles
  g.fillStyle = '#e8d8b8'; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 12) for (let y = 0; y < H; y += 12) if ((x + y) % 24 === 0) PP.rect(x, y, 12, 12, '#dcc8a4');
  PP.rect(AX - 6, AY - 6, AW + 12, AH + 12, '#f4f4f4'); PP.rect(AX - 4, AY - 4, AW + 8, AH + 8, '#5ab8f8');
  g.fillStyle = '#3a9ae8'; g.fillRect(AX, AY, AW, AH); RIP.forEach(([rx, ry], k) => { const x = AX + ((rx * AW + clock * 8) % AW), y = AY + ry * AH; PP.rect(x, y, 5, 1, '#6abaff'); PP.rect(x + 1, y - 1, 3, 1, '#5aaaf0'); });
  for (let y = AY; y < AY + AH; y += 16) for (let x = AX; x < AX + AW; x += 16) PP.rect(x, y, 1, 1, '#2a8ad8');
  if (P.pool) { const cx = AX + AW / 2, cy = AY + AH / 2; for (let r = 8; r < 60; r += 8) { g.strokeStyle = 'rgba(255,255,255,' + (.35 - r / 200) + ')'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r, clock * 2 + r * .1, clock * 2 + r * .1 + 3.5); g.stroke(); } PP.rect(cx - 3, cy - 3, 6, 6, '#1a5aa8'); }
  if (P.cur) { for (let k = 0; k < 16; k++) { const a = clock * .5 + k * Math.PI / 8, rr = 60 + (k % 3) * 18; PP.rect(AX + AW / 2 + Math.cos(a) * rr * 1.6, AY + AH / 2 + Math.sin(a) * rr * .9, 4, 1, '#ffffff88'); } }
  P.rocks.forEach(([rx, ry, rr], i) => { g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(rx, ry + 2, rr + 3, 0, 7); g.fill();
    if (lv === 1 || lv === 4) { g.fillStyle = '#c8c8d8'; g.beginPath(); g.arc(rx, ry, rr, 0, 7); g.fill(); g.fillStyle = '#5ab8f8'; g.beginPath(); g.arc(rx, ry, rr - 4, 0, 7); g.fill(); for (let k = 0; k < 6; k++) { const a = clock * 3 + k; PP.rect(rx + Math.cos(a) * 4, ry - 6 - Math.abs(Math.sin(a * 2)) * 8, 2, 2, '#fff'); } }
    else { g.fillStyle = '#e8d890'; g.beginPath(); g.arc(rx, ry, rr, 0, 7); g.fill(); g.fillStyle = '#4aa84a'; g.beginPath(); g.arc(rx - 1, ry - 2, rr * .55, 0, 7); g.fill(); PP.rect(rx - 1, ry - rr * .6, 2, 6, '#7a5a3a'); } });
  // floating rings on the deck for fun
  for (const [x, y, c] of [[6, 8, '#ff5a3a'], [306, 190, '#ffd23f'], [306, 8, '#5ad87a']]) { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 4, 0, 7); g.stroke(); }
}
function render() { PP.pad((state === 'play' || state === 'count') && { b: [['BOOST', 'Space']] });
  if (!P) P = POOLS[0];
  pool();
  if (state === 'menu') return menu();
  items.forEach(it => { const bob = Math.sin(clock * 4 + it.x) * 1.5, x = it.x, y = it.y + bob; if (it.t < 2 && Math.floor(clock * 8) % 2) return;
    if (it.k === 'duck') { PP.rect(x - 4, y - 1, 8, 5, '#ffd23f'); PP.rect(x + 1, y - 5, 4, 4, '#ffd23f'); PP.rect(x + 5, y - 3, 2, 2, '#ff8a2a'); PP.rect(x + 3, y - 4, 1, 1, K); }
    else { g.fillStyle = '#ffd23f'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2.5 : 6; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } });
  boats.filter(b => b.out).forEach(boat); boats.filter(b => !b.out).forEach(boat);
  splash.forEach(s => PP.rect(s.x - 1, s.y - 1, 2, 2, 'rgba(255,255,255,' + Math.min(1, s.t * 2) + ')'));
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, 14, 'rgba(10,26,42,.7)'); PP.text(P.n, 4, 4, { c: '#fff' }); PP.text('ROUND ' + (round + 1) + '  WINS ' + roundWins[0] + '-' + roundWins[1], 96, 4, { c: '#ffd23f' }); PP.text(Math.ceil(Math.max(0, rt)) + 'S', 214, 4, { c: rt < 10 ? '#ff9a6a' : '#fff' });
  const me = boats[0]; PP.text('BOOST', 250, 4, { c: '#9fe0ff' }); PP.rect(284, 5, 32, 5, '#2a3a4a'); PP.rect(284, 5, 32 * me.boost, 5, me.boost >= 1 ? '#5ad87a' : '#5a8ab8');
  if (msgT > 0) PP.text(state === 'count' ? msg : msg, W / 2, 90, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'count' && round === 0) PP.text(PP.isTouch ? 'HOLD WHERE YOU WANT TO GO - TAP BOOST TO RAM' : 'ARROWS OR MOUSE TO STEER - SPACE TO BOOST', W / 2, 112, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { g.fillStyle = 'rgba(10,26,42,.75)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(r.won ? 'POOL CHAMPION!' : 'WASHED OUT', W / 2, 46, { a: 'c', s: 2, c: r.won ? '#ffd23f' : '#9fe0ff', sh: K }); PP.text('ROUNDS ' + roundWins[0] + ' - ' + roundWins[1], W / 2, 72, { a: 'c', c: '#fff' });
    PP.text(r.won ? (lv < POOLS.length - 1 ? 'NEXT POOL UNLOCKED' : 'YOU BEAT EVERY POOL!') : 'WIN TWO ROUNDS TO TAKE THE POOL', W / 2, 86, { a: 'c', c: r.won ? '#5ad87a' : '#ffb86a' });
    if (r.won && lv < POOLS.length - 1 && PP.button('NEXT POOL', 40, 108, 76, 22, { fill: '#ffd23f' })) start(lv + 1);
    if (PP.button('AGAIN', r.won && lv < POOLS.length - 1 ? 122 : 82, 108, 76, 22, { fill: r.won ? '#f4f4f4' : '#ffd23f' })) start(lv); if (PP.button('POOLS', r.won && lv < POOLS.length - 1 ? 204 : 164, 108, 76, 22)) state = 'menu'; PP.drawParts(); }
  if ((state === 'play' || state === 'count') && PP.isTouch) PP.drawV();
}
function menu() { g.fillStyle = 'rgba(10,26,42,.45)'; g.fillRect(0, 0, W, H);
  PP.text('BUMPER BOATS', W / 2, 8, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  for (let k = 0; k < 4; k++) boat({ id: k, x: 112 + k * 32, y: 50 + Math.sin(clock * 3 + k) * 2, ang: clock + k, soak: 0, out: false, sink: 0, star: 0, hitT: 0 });
  POOLS.forEach((Pl, i) => { const x = 14 + (i % 3) * 100, y = 74 + Math.floor(i / 3) * 56, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 48, { disabled: !open, fill: '#9fe0ff' })) start(i);
    if (open) { PP.text(Pl.n, x + 46, y + 10, { a: 'c', c: K }); PP.text((Pl.rivals) + (Pl.rivals > 1 ? ' RIVALS' : ' RIVAL'), x + 46, y + 22, { a: 'c', c: '#2a5a8a' }); PP.text(S.wins[i] ? 'WON' : '', x + 46, y + 34, { a: 'c', c: '#2a8a3a' }); } });
}
PP.vbuttons([{ k: 'boost', x: 262, y: 150, w: 54, h: 46, label: 'BOOST' }]);
PP.loop(update, render);
