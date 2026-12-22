/* Bumper Boats - an original Pixel Pocket arena game */
const W = 320, H = 200;
const g = ART.start(W, H, '#e8d0a0'), K = '#1a1a2a', R = 9; PP.wide = 'free';
const { R: Q, el, oe, tri, line, art } = EDU;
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
/* inflatable boats at triple size, and kids who look front, back or sideways */
const tubeA = i => art('bot' + i, 72, 66, c => { const f = COLS[i][0], l = ART.mix(f, '#ffffff', .55), d = ART.mix(f, '#201040', .35), X = 36, Y = 34; el(c, X, Y + 2, 32, 28, K); el(c, X, Y + 3, 30, 25, d); el(c, X, Y - 1, 30, 26, f); for (let k = 0; k < 8; k++) { const a = k * .785 + .39, q = a + .3; tri(c, [[X + Math.cos(a) * 18, Y - 1 + Math.sin(a) * 15], [X + Math.cos(a) * 31, Y - 1 + Math.sin(a) * 27], [X + Math.cos(q) * 31, Y - 1 + Math.sin(q) * 27], [X + Math.cos(q) * 18, Y - 1 + Math.sin(q) * 15]], '#ffffff'); } for (let k = 0; k < 40; k++) { const a = 3.3 + k * .045; el(c, X + Math.cos(a) * 25, Y - 2 + Math.sin(a) * 21, 2, 1, l); } el(c, X, Y - 1, 18, 15, K); el(c, X, Y, 16, 13, '#2c4a86'); el(c, X, Y + 5, 13, 7, '#3c62a8'); });
const crewA = (i, v) => art('bok' + i + v, 54, 60, c => { const f = COLS[i][0], sk = ['#f8d0a8', '#c88c5c', '#ffe0c0', '#a86a44', '#f8d0a8', '#e0a878'][i], hr = ['#6a3a20', '#2a2030', '#f0c050', '#2a2030', '#7a4a2a', '#d8602a'][i], X = 27; oe(c, X, 44, 10, 10, '#ffffff'); Q(c, X - 9, 42, 19, 4, f); if (v !== 'u') { Q(c, X - 4, 37, 9, 15, '#ff8a2a'); Q(c, X, 37, 1, 15, K); } else Q(c, X - 7, 37, 15, 14, '#ff8a2a'); [[-11, 46], [11, 46]].forEach(p => oe(c, X + p[0], p[1], 3, 3, sk)); oe(c, X, 24, 14, 13, sk); el(c, X, 15, 15, 8, K); el(c, X, 14, 14, 7, f); el(c, X - 5, 10, 5, 2, ART.mix(f, '#ffffff', .6)); Q(c, X - 1, 5, 4, 4, '#ffffff');
  if (v === 'u') { Q(c, X - 12, 18, 25, 12, hr); el(c, X, 30, 11, 5, hr); } else if (v === 'd') { Q(c, X - 14, 17, 4, 9, hr); Q(c, X + 11, 17, 4, 9, hr); Q(c, X - 13, 18, 27, 3, K); Q(c, X - 12, 18, 25, 2, ART.mix(f, '#201040', .3)); [-5, 6].forEach(q => { el(c, X + q, 26, 2, 3, K); Q(c, X + q, 24, 1, 2, '#ffffff'); }); el(c, X, 32, 3, 2, '#a02a34'); [-9, 10].forEach(q => el(c, X + q, 30, 2, 1, '#ff9a8a')); } else { Q(c, X - 14, 17, 9, 13, hr); Q(c, X - 4, 18, 23, 4, K); Q(c, X - 3, 18, 21, 2, ART.mix(f, '#201040', .3)); [3, 10].forEach(q => { el(c, X + q, 26, 2, 3, K); Q(c, X + q, 24, 1, 2, '#ffffff'); }); el(c, X + 7, 32, 3, 1, '#a02a34'); el(c, X, 30, 2, 1, '#ff9a8a'); } });
function boat(b) { const x = b.x, y = b.y + b.sink * 3, sp = Math.hypot(b.vx || 0, b.vy || 0), bob = Math.sin(clock * 4 + b.id * 2) * .5, c = Math.cos(b.ang), s = Math.sin(b.ang), v = Math.abs(c) > .6 ? 's' : s > 0 ? 'd' : 'u', sq = b.hitT > 0 ? Math.sin(b.hitT * 30) * .12 : 0, al = b.out ? 1 - b.sink * .7 : 1; g.globalAlpha = al; g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(x, y + 4, R + 3.6 + Math.sin(clock * 5 + b.id) * .8, R + 1.4, 0, 0, 7); g.stroke(); ART.shade(x + 1.5, y + 5, R + 2, R - 1, .22); g.globalAlpha = al;
  if (b.star > 0) ART.glow(x, y, 21, '#ffd23f', .6 + Math.sin(clock * 9) * .2); g.globalAlpha = 1; ART.put(tubeA(b.id), x, y + bob, .345, { sx: 1 + sq, sy: 1 - sq, a: al, flash: b.hitT > .2 }); if (!b.out || b.sink < .5) ART.put(crewA(b.id, v), x + c * 1.6, y - 5.4 + bob + s * .8, .31, { flip: v === 's' && c < 0, a: al }); if (b.bt > 0) for (let k = 1; k < 4; k++) { g.globalAlpha = .3 / k; el(g, x - c * k * 7, y - s * k * 7, R - k, R - 1 - k, '#ffffff'); g.globalAlpha = 1; }
  if (b.id === 0 && !b.out && state !== 'menu') { const m = y - R - 23 + Math.sin(clock * 6) * 1.3; tri(g, [[x - 5.4, m - 1], [x + 5.4, m - 1], [x, m + 6]], K); tri(g, [[x - 3.6, m], [x + 3.6, m], [x, m + 4.6]], '#ffd23f'); }
  if (!b.out && state !== 'menu') ART.bar(x - 9, y - R - 12, 18, 4, b.soak, b.soak > .7 ? '#ff5a5a' : '#5ad8ff'); }
const PCOL = [['#48bce8', '#7adcf8'], ['#3aa8e8', '#6ccaf8'], ['#38c0d0', '#70e4e4'], ['#4a86e0', '#7ab4f8'], ['#3ab4c0', '#74dcd8'], ['#4a78d8', '#7aa8f8']];
function pool() { const [w1, w2] = PCOL[POOLS.indexOf(P)]; ART.bg('bopool' + POOLS.indexOf(P), c => { for (let y = 0; y < H; y += 10) for (let x = 0; x < W; x += 10) { const e = (x + y) / 10 % 2; Q(c, x, y, 10, 10, e ? '#f0d8a8' : '#e4c890'); Q(c, x, y, 10, 1, e ? '#fce8c4' : '#f0d8a8'); Q(c, x + 9, y, 1, 10, '#d0b078'); } Q(c, AX - 7, AY - 6, AW + 15, AH + 14, '#b89860'); Q(c, AX - 8, AY - 8, AW + 16, AH + 16, K); Q(c, AX - 7, AY - 7, AW + 14, AH + 14, '#ffffff'); for (let k = 0; k < (AW + 14) / 16; k++) [AY - 7, AY + AH + 2].forEach(y => Q(c, AX - 7 + k * 16, y, 8, 5, '#f0584a')); for (let k = 0; k < (AH + 14) / 16; k++) [AX - 7, AX + AW + 2].forEach(x => Q(c, x, AY - 7 + k * 16, 5, 8, '#f0584a')); Q(c, AX - 2, AY - 2, AW + 4, AH + 4, K); Q(c, AX - 1, AY - 1, AW + 2, AH + 2, ART.mix(w1, '#102060', .35)); Q(c, AX, AY, AW, AH, w1); for (let y = 0; y < AH; y += 12) for (let x = 0; x < AW; x += 12) { Q(c, AX + x, AY + y, 12, 1, ART.mix(w1, '#ffffff', .1)); Q(c, AX + x, AY + y, 1, Math.min(12, AH - y), ART.mix(w1, '#ffffff', .1)); } Q(c, AX, AY, AW, 5, ART.mix(w1, '#102060', .28)); Q(c, AX, AY, 3, AH, ART.mix(w1, '#102060', .18));
    /* towels, rubber rings and a parasol on the deck */ [[3, 60, '#ff7ab0'], [306, 90, '#5ad0a0']].forEach(([x, y, q]) => { Q(c, x, y, 7, 24, K); Q(c, x + 1, y + 1, 5, 22, q); for (let k = 0; k < 4; k++) Q(c, x + 1, y + 4 + k * 5, 5, 2, '#ffffff'); }); });
  /* light ripples */ g.save(); g.beginPath(); g.rect(AX, AY, AW, AH); g.clip(); g.strokeStyle = w2; g.lineWidth = 1.3; g.globalAlpha = .75; RIP.forEach(([rx, ry], k) => { const x = AX + ((rx * AW + clock * 8) % (AW + 20)) - 10, y = AY + ry * AH, q = 5 + k % 4 * 2, s = Math.sin(clock * 2 + k) * 1.2; g.beginPath(); g.moveTo(x - q, y + s); g.quadraticCurveTo(x - q / 2, y - 2.4 - s, x, y); g.quadraticCurveTo(x + q / 2, y + 2.4 + s, x + q, y - s); g.stroke(); if (k % 5 === 0) { PP.rect(x + 3, y - 4, 2, .8, '#ffffff'); PP.rect(x + 3.6, y - 4.6, .8, 2, '#ffffff'); } }); g.globalAlpha = 1;
  if (P.pool) { const cx = AX + AW / 2, cy = AY + AH / 2; for (let k = 0; k < 6; k++) el(g, cx, cy, 34 - k * 5, 30 - k * 4.4, ART.mix(w1, '#0c2068', .1 + k * .13)); g.lineCap = 'round'; for (let r = 8; r < 62; r += 7) { g.strokeStyle = 'rgba(255,255,255,' + (.8 - r / 90) + ')'; g.lineWidth = 1.7; const a = clock * (2.6 - r * .02) + r * .5; for (const o of [0, 3.14]) { g.beginPath(); g.ellipse(cx, cy, r, r * .88, 0, a + o, a + o + 1.9); g.stroke(); } } }
  if (P.cur) for (let k = 0; k < 18; k++) { const a = clock * .55 + k * .349, rr = 58 + (k % 3) * 17, x = AX + AW / 2 + Math.cos(a) * rr * 1.6, y = AY + AH / 2 + Math.sin(a) * rr * .9, t = Math.atan2(Math.cos(a) * .9, -Math.sin(a) * 1.6); g.save(); g.translate(x, y); g.rotate(t); g.globalAlpha = .8; tri(g, [[5, 0], [-1, -3.4], [1, 0], [-1, 3.4]], '#ffffff'); PP.rect(-8, -.6, 7, 1.2, '#ffffff'); g.restore(); } g.globalAlpha = 1; g.restore();
  P.rocks.forEach(([rx, ry, rr], i) => { g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(rx, ry + 2, rr + 3 + Math.sin(clock * 3 + i) * .8, rr + 2, 0, 0, 7); g.stroke(); const ii = POOLS.indexOf(P); if (ii === 1 || ii === 4) { ART.put(art('bofn' + rr, rr * 6 + 8, rr * 6 + 8, c => { const X = rr * 3 + 4, q = rr * 3; el(c, X, X + 2, q + 2, q, K); el(c, X, X + 1, q, q - 2, '#8a96c4'); el(c, X, X - 1, q, q - 3, '#e4ecff'); el(c, X, X - 1, q * .78, q * .74, K); el(c, X, X, q * .74, q * .7, '#5ac8f4'); el(c, X, X + 1, q * .3, q * .28, K); el(c, X, X - 1, q * .27, q * .25, '#c4d0f0'); el(c, X, X - 3, q * .16, q * .12, '#ffffff'); }), rx, ry, 1 / 3); for (let k = 0; k < 14; k++) { const a = k * .449, p = (clock * 1.1 + k * .37) % 1, X = rx + Math.cos(a) * p * rr * .85, Y = ry + Math.sin(a) * p * rr * .6 - Math.sin(p * 3.14) * rr * 1.1; el(g, X, Y, 1.5 - p * .5, 1.5 - p * .5, k % 2 ? '#ffffff' : '#b8f0ff'); } for (let k = 0; k < 4; k++) PP.rect(rx - 1, ry - k * rr * .24 - 2, 2, rr * .22, k % 2 ? '#ffffff' : '#b8f0ff'); }
    else { ART.put(art('bois' + rr, rr * 6 + 8, rr * 6 + 8, c => { const X = rr * 3 + 4, q = rr * 3; el(c, X, X + 1, q + 2, q, K); el(c, X, X + 1, q, q - 2, '#c89a5a'); el(c, X, X - 1, q, q - 3, '#ffe4a0'); el(c, X, X - 2, q * .62, q * .56, '#3a9a48'); el(c, X - 1, X - 4, q * .56, q * .48, '#64c45c'); }), rx, ry, 1 / 3); ART.stand('palm', rx, ry + 1, rr * .062, { rot: Math.sin(clock * 1.5 + i) * .04 }); } });
  const ring = (x, y, a, b) => { [[7, K], [5, a]].forEach(([w, c]) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(x, y, 5, 0, 7); g.stroke(); }); g.lineWidth = 5; g.strokeStyle = b; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x, y, 5, k * 1.571, k * 1.571 + .7); g.stroke(); } g.lineWidth = 1; }; ring(5, 194, '#f0584a', '#fff'); ring(315, 193, '#ffc22b', '#fff'); }
function render() { PP.pad((state === 'play' || state === 'count') && { b: [['BOOST', 'Space']] });
  ART.pace(); if (!P) P = POOLS[0];
  pool();
  if (state === 'menu') return menu();
  items.forEach(it => { const bob = Math.sin(clock * 4 + it.x) * 1.5, x = it.x, y = it.y + bob; if (it.t < 2 && Math.floor(clock * 8) % 2) return;
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x, y + 5, 7.5, 2.8, 0, 0, 7); g.stroke();
    if (it.k === 'duck') ART.put(art('boduck', 48, 44, c => { oe(c, 21, 29, 16, 11, '#ffd23f'); el(c, 17, 25, 9, 4, '#fff4b0'); tri(c, [[3, 22], [12, 24], [8, 32]], K); tri(c, [[5, 23], [11, 25], [8, 30]], '#ffd23f'); oe(c, 31, 14, 10, 10, '#ffd23f'); el(c, 28, 9, 4, 2, '#fff4b0'); tri(c, [[39, 12], [47, 15], [39, 20]], K); tri(c, [[39, 14], [45, 16], [39, 18]], '#ff8a2a'); el(c, 33, 12, 2, 3, K); Q(c, 33, 10, 1, 2, '#ffffff'); el(c, 19, 31, 7, 4, '#f0a82a'); }), x, y - 1, .36, { rot: Math.sin(clock * 3 + it.x) * .12 }); else { ART.glow(x, y, 16, '#ffd23f', .6); ART.star(x, y, 1, .72, Math.sin(clock * 3) * .25); } });
  boats.filter(b => b.out).forEach(boat); boats.filter(b => !b.out).forEach(boat);
  splash.forEach(s => { const z = .5 + s.t * 2.2; g.globalAlpha = Math.min(1, s.t * 2.4); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(s.x, s.y, z, 0, 7); g.fill(); g.globalAlpha = 1; });
  PP.drawParts();
  // HUD
  ART.hud(14, '#24407c'); PP.text(P.n, 4, 4, { c: '#fff' }); PP.text('ROUND ' + (round + 1) + '  WINS ' + roundWins[0] + '-' + roundWins[1], 103, 4, { c: '#ffd23f' }); PP.text(Math.ceil(Math.max(0, rt)), 214, 4, { c: rt < 10 ? '#ff9a6a' : '#fff' });
  const me = boats[0]; PP.text('BOOST', 250, 4, { c: '#9fe0ff' }); ART.bar(284, 4, 33, 7, me.boost, me.boost >= 1 ? '#5ad87a' : '#5a9ae8');
  if (msgT > 0) PP.text(state === 'count' ? msg : msg, W / 2, 90, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'count' && round === 0) PP.text(PP.isTouch ? 'HOLD WHERE YOU WANT TO GO - TAP BOOST TO RAM' : 'ARROWS OR MOUSE TO STEER - SPACE TO BOOST', W / 2, 112, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(16,30,80,.5)'); const r = result; ART.panel(28, 36, 264, 104); PP.rect(30, 38, 260, 23, r.won ? '#8ae06a' : '#ffb0a0');
    PP.text(r.won ? 'POOL CHAMPION!' : 'WASHED OUT', W / 2, 43, { a: 'c', s: 2, c: K }); PP.text('ROUNDS ' + roundWins[0] + ' - ' + roundWins[1], W / 2, 72, { a: 'c', c: K });
    PP.text(r.won ? (lv < POOLS.length - 1 ? 'NEXT POOL UNLOCKED' : 'YOU BEAT EVERY POOL!') : 'WIN TWO ROUNDS TO TAKE THE POOL', W / 2, 86, { a: 'c', c: r.won ? '#1f8a42' : '#a86a00' });
    if (r.won && lv < POOLS.length - 1 && PP.button('NEXT POOL', 40, 108, 76, 22, { fill: '#8ae06a' })) start(lv + 1);
    if (PP.button('AGAIN', r.won && lv < POOLS.length - 1 ? 122 : 82, 108, 76, 22, { fill: r.won ? '#f4f4f4' : '#ffd23f' })) start(lv); if (PP.button('POOLS', r.won && lv < POOLS.length - 1 ? 204 : 164, 108, 76, 22, { fill: '#8ad4ff' })) state = 'menu'; PP.drawParts(); }
  if ((state === 'play' || state === 'count') && PP.isTouch) PP.drawV();
}
function menu() { ART.title(['BUMPER BOATS'], 6, ['#ffd23f'], clock, 3.7);
  for (let k = 0; k < 4; k++) boat({ id: k, x: 106 + k * 36, y: 56 + Math.sin(clock * 3 + k) * 2, ang: clock + k, soak: 0, out: false, sink: 0, star: 0, hitT: 0 });
  POOLS.forEach((Pl, i) => { const x = 14 + (i % 3) * 100, y = 74 + Math.floor(i / 3) * 56, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 48, { disabled: !open, fill: PCOL[i][1] })) start(i);
    if (open) { PP.text(Pl.n, x + 46, y + 10, { a: 'c', c: K }); PP.text((Pl.rivals) + (Pl.rivals > 1 ? ' RIVALS' : ' RIVAL'), x + 46, y + 22, { a: 'c', c: '#2a5a8a' }); if (S.wins[i]) ART.star(x + 46, y + 38, 1, .55); } });
}
PP.vbuttons([{ k: 'boost', x: 262, y: 150, w: 54, h: 46, label: 'BOOST' }]);
PP.loop(update, render);
