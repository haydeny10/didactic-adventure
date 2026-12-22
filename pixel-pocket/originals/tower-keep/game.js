/* Tower Keep - an original Pixel Pocket tower defense game */
const W = 320, H = 200;
PP.screen(W, H, '#3a6a3a');
const g = PP.x;
const TS = 16, GW = 20, GH = 10, OY = 14;
const MAPS = [
  { name: 'MEADOW', path: [[-1, 2], [5, 2], [5, 7], [11, 7], [11, 3], [16, 3], [16, 8], [20, 8]], grass: '#4a8a3a', g2: '#549a42' },
  { name: 'DESERT', path: [[-1, 8], [3, 8], [3, 2], [8, 2], [8, 8], [13, 8], [13, 1], [17, 1], [17, 5], [20, 5]], grass: '#c8a85a', g2: '#d4b468' },
  { name: 'SNOWY', path: [[-1, 5], [3, 5], [3, 1], [7, 1], [7, 8], [12, 8], [12, 4], [15, 4], [15, 7], [20, 7]], grass: '#d8e8f0', g2: '#e4f0f6' },
];
const TW = {
  arrow: { name: 'ARCHER', cost: 30, col: '#c8843a', range: [42, 48, 56], rate: [.6, .5, .38], dmg: [6, 10, 16] },
  cannon: { name: 'CANNON', cost: 55, col: '#6a6a7a', range: [38, 42, 48], rate: [1.5, 1.35, 1.2], dmg: [16, 28, 46], splash: 18 },
  frost: { name: 'FROST', cost: 45, col: '#7ad0f0', range: [36, 42, 48], rate: [1, .9, .8], dmg: [2, 4, 7], slow: [.5, .4, .3] },
  magic: { name: 'MAGIC', cost: 80, col: '#b06ae0', range: [50, 56, 64], rate: [.9, .75, .6], dmg: [14, 24, 40], chain: [2, 3, 4] },
};
const ENS = {
  goblin: { hp: 22, sp: 22, gold: 3, col: '#5ad06a', size: 1 },
  wolf: { hp: 16, sp: 40, gold: 3, col: '#8a7a6a', size: 1 },
  troll: { hp: 80, sp: 13, gold: 7, col: '#6a9a8a', size: 1.3, armor: 4 },
  boss: { hp: 420, sp: 11, gold: 40, col: '#3a8a3a', size: 2, armor: 3 },
};
const GOB = PP.sprite(['..k..k..', '.kgkkgk.', 'kggggggk', 'kgwkgwkg', '.kggggk.', '.kbbbbk.', 'kgkbbkgk', '.kk..kk.'], { k: '#1e1e2e', g: '#5ad06a', w: '#fff', b: '#8a5a3a' }, 1);
const WOLF = PP.sprite(['k......kk', 'kk...kkgk', '.kkkkkgwk', '.kggggggk', 'kgggggkk.', 'k.kk.kk..'], { k: '#1e1e2e', g: '#8a7a6a', w: '#fff' }, 1);
const TROLL = PP.sprite(['..kkkk..', '.kggggk.', 'kgwggwgk', 'kggkkggk', 'kssssssk', 'kgssssgk', '.kgkkgk.', '.kk..kk.'], { k: '#1e1e2e', g: '#6a9a8a', w: '#fff', s: '#9aa0b0' }, 1);
const BOSS = PP.sprite(['.y.y.y..', '.yyyyy..', 'kggggggk', 'kgwggwgk', 'kggrrggk', '.kbbbbk.', 'kgkbbkgk', '.kk..kk.'], { k: '#1e1e2e', g: '#3a8a3a', w: '#fff', b: '#6a3a2a', y: '#ffd23f', r: '#ff5a5a' }, 1);
const IMG = { goblin: GOB, wolf: WOLF, troll: TROLL, boss: BOSS };
let save = PP.load('tower-keep', { best: [0, 0, 0] });
let map, pathPts, pathSet, towers, ens, shots, gold, lives, wave, spawnQ, spawnT, state = 'menu', selTool = 'arrow', selTower = null, speed = 1, waveOn = false, mapI = 0, fxs = [];
function buildPath(m) { const pts = m.path.map(([x, y]) => [x * TS + TS / 2, OY + y * TS + TS / 2]); const set = new Set();
  for (let i = 0; i < m.path.length - 1; i++) { let [x, y] = m.path[i]; const [x2, y2] = m.path[i + 1]; while (x !== x2 || y !== y2) { set.add(x + ',' + y); x += Math.sign(x2 - x); y += Math.sign(y2 - y); } set.add(x2 + ',' + y2); }
  return { pts, set }; }
function start(i) { mapI = i; map = MAPS[i]; const b = buildPath(map); pathPts = b.pts; pathSet = b.set; towers = []; ens = []; shots = []; gold = 120; lives = 20; wave = 0; spawnQ = []; waveOn = false; state = 'play'; selTower = null; speed = 1; PP.sfx('click'); }
function waveList(n) { const q = []; const k = n + 1; const add = (t, c, gap) => { for (let i = 0; i < c; i++) q.push({ t, gap }); };
  if (k % 5 === 0) { add('goblin', 4 + k, .5); add('boss', Math.floor(k / 5), 2); } else { add('goblin', 5 + k * 2, .7 - Math.min(.35, k * .02)); if (k >= 3) add('wolf', 2 + k, .4); if (k >= 6) add('troll', Math.floor(k / 2), 1.2); }
  return q; }
function nextWave() { if (waveOn) return; spawnQ = waveList(wave); spawnT = 0; waveOn = true; PP.sfx('power'); }
function hpScale() { return 1 + wave * .2 + Math.max(0, wave - 8) * .18; }
function spawn(t) { const d = ENS[t]; const hp = d.hp * hpScale(); ens.push({ t, hp, max: hp, d: 0, seg: 0, x: pathPts[0][0], y: pathPts[0][1], slow: 0, slowK: 1, id: Math.random() }); }
function moveEn(e, dt) { let sp = ENS[e.t].sp * (e.slow > 0 ? e.slowK : 1) * dt; while (sp > 0 && e.seg < pathPts.length - 1) { const [x2, y2] = pathPts[e.seg + 1]; const dx = x2 - e.x, dy = y2 - e.y, L = Math.hypot(dx, dy); if (L <= sp) { e.x = x2; e.y = y2; e.seg++; sp -= L; } else { e.x += dx / L * sp; e.y += dy / L * sp; sp = 0; } e.dir = dx < 0 ? -1 : 1; } e.d += 1; }
function progress(e) { return e.seg * 1000 - Math.hypot(pathPts[Math.min(pathPts.length - 1, e.seg + 1)][0] - e.x, pathPts[Math.min(pathPts.length - 1, e.seg + 1)][1] - e.y); }
function damage(e, dmg) { const a = ENS[e.t].armor || 0; e.hp -= Math.max(1, dmg - a); if (e.hp <= 0 && !e.dead) { e.dead = true; gold += ENS[e.t].gold; PP.burst(e.x, e.y, 8, [ENS[e.t].col, '#fff'], 60, .4, 50); PP.floatText('+' + ENS[e.t].gold, e.x, e.y - 6, '#ffd23f'); PP.sfx(e.t === 'boss' ? 'boom' : 'pop'); if (e.t === 'boss') PP.shake(5); } }
function tCell(p) { const c = Math.floor(p.x / TS), r = Math.floor((p.y - OY) / TS); return c >= 0 && r >= 0 && c < GW && r < GH ? [c, r] : null; }
const MUS_G = PP.genSong('tower-keep', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') { MAPS.forEach((m, i) => { if (PP.tapped(28 + i * 92, 70, 80, 70)) start(i); }); return; }
  if (state === 'win' || state === 'lose') { if (PP.tapped(120, 128, 80, 16) || PP.hit('Enter')) state = 'menu'; return; }
  /* ui bar at bottom: y 190 */
  const keys = Object.keys(TW);
  keys.forEach((k, i) => { if (PP.tapped(2 + i * 50, 178, 48, 20) || PP.hit('Digit' + (i + 1))) { selTool = k; selTower = null; PP.sfx('click'); } });
  if (PP.tapped(204, 178, 50, 20) || PP.hit('Space')) nextWave();
  if (PP.tapped(256, 178, 30, 20)) { speed = speed === 1 ? 2 : speed === 2 ? 3 : 1; PP.sfx('click'); }
  if (PP.tapped(288, 178, 30, 20)) { state = 'menu'; return; }
  if (selTower) { const t = selTower, d = TW[t.k];
    const bx = PP.clamp(t.x - 30, 2, W - 64), by = t.y > 100 ? t.y - 44 : t.y + 12;
    if (t.lv < 2 && PP.tapped(bx, by, 60, 14) && gold >= upCost(t)) { gold -= upCost(t); t.spent += upCost(t); t.lv++; PP.sfx('power'); PP.burst(t.x, t.y, 10, ['#ffd23f', '#fff'], 50, .5, 0); return; }
    if (PP.tapped(bx, by + 16, 60, 14)) { gold += Math.floor(t.spent * .6); towers.splice(towers.indexOf(t), 1); selTower = null; PP.sfx('coin'); return; } }
  if (PP.ptr.hit && PP.ptr.y < 174) { const cell = tCell(PP.ptr); if (cell) { const [c, r] = cell; const ex = towers.find(t => t.c === c && t.r === r);
      if (ex) { selTower = selTower === ex ? null : ex; PP.sfx('click'); }
      else if (selTower) selTower = null;
      else if (!pathSet.has(c + ',' + r)) { const d = TW[selTool]; if (gold >= d.cost) { gold -= d.cost; towers.push({ k: selTool, c, r, x: c * TS + 8, y: OY + r * TS + 8, lv: 0, cd: 0, spent: d.cost, ang: 0 }); PP.sfx('hit'); PP.burst(c * TS + 8, OY + r * TS + 12, 6, ['#c8a878', '#fff'], 40, .3, 50); } else { PP.floatText('NEED GOLD', PP.ptr.x, PP.ptr.y, '#ff8f8f'); PP.sfx('tick'); } } } }
  for (let s = 0; s < speed; s++) sim(dt);
}
function upCost(t) { return Math.floor(TW[t.k].cost * (t.lv + 1) * .9); }
function sim(dt) {
  if (waveOn) { spawnT -= dt; if (spawnQ.length && spawnT <= 0) { const n = spawnQ.shift(); spawn(n.t); spawnT = n.gap; } if (!spawnQ.length && !ens.length) { waveOn = false; wave++; gold += 15 + wave; PP.floatText('WAVE CLEAR +' + (15 + wave), 160, 90, '#ffd23f'); PP.sfx('coin');
      if (wave >= 20) { state = 'win'; save.best[mapI] = 20; PP.save('tower-keep', save); PP.sfx('win'); } } }
  for (const e of ens) { if (e.slow > 0) e.slow -= dt; moveEn(e, dt); if (e.seg >= pathPts.length - 1) { e.dead = true; e.leaked = true; lives -= e.t === 'boss' ? 5 : 1; PP.shake(3); PP.sfx('hit'); } }
  ens = ens.filter(e => !e.dead);
  if (lives <= 0 && state === 'play') { lives = 0; state = 'lose'; save.best[mapI] = Math.max(save.best[mapI], wave); PP.save('tower-keep', save); PP.sfx('lose'); }
  for (const t of towers) { const d = TW[t.k]; t.cd -= dt; const rng = d.range[t.lv]; let target = null, bp = -1e9;
    for (const e of ens) { if (Math.hypot(e.x - t.x, e.y - t.y) <= rng) { const p = progress(e); if (p > bp) { bp = p; target = e; } } }
    if (target) t.ang = Math.atan2(target.y - t.y, target.x - t.x);
    if (target && t.cd <= 0) { t.cd = d.rate[t.lv];
      if (t.k === 'magic') { let from = t, hit = [target]; let cur = target; damage(cur, d.dmg[t.lv]); fxs.push({ a: [t.x, t.y - 6], b: [cur.x, cur.y], t: .15 });
        for (let i = 1; i < d.chain[t.lv]; i++) { const n = ens.filter(e => !hit.includes(e) && !e.dead).sort((a, b) => Math.hypot(a.x - cur.x, a.y - cur.y) - Math.hypot(b.x - cur.x, b.y - cur.y))[0]; if (!n || Math.hypot(n.x - cur.x, n.y - cur.y) > 36) break; fxs.push({ a: [cur.x, cur.y], b: [n.x, n.y], t: .15 }); damage(n, d.dmg[t.lv] * .7); hit.push(n); cur = n; } PP.sfx('tick'); }
      else { shots.push({ k: t.k, x: t.x, y: t.y - 5, tg: target, tx: target.x, ty: target.y, sp: t.k === 'cannon' ? 110 : 190, dmg: d.dmg[t.lv], lv: t.lv }); if (t.k === 'arrow') PP.sfx('shoot'); } } }
  for (const s of shots) { if (!s.tg.dead) { s.tx = s.tg.x; s.ty = s.tg.y; } const dx = s.tx - s.x, dy = s.ty - s.y, L = Math.hypot(dx, dy), st = s.sp * dt;
    if (L <= st) { s.done = true;
      if (s.k === 'cannon') { for (const e of ens) if (Math.hypot(e.x - s.tx, e.y - s.ty) < TW.cannon.splash) damage(e, s.dmg); PP.burst(s.tx, s.ty, 10, ['#ffd23f', '#ff8a3a', '#6a6a6a'], 60, .35, 0); PP.sfx('boom'); }
      else if (!s.tg.dead) { damage(s.tg, s.dmg); if (s.k === 'frost') { s.tg.slow = 2; s.tg.slowK = TW.frost.slow[s.lv]; PP.burst(s.tx, s.ty, 4, ['#b0e8ff', '#fff'], 30, .3, 0); } } }
    else { s.x += dx / L * st; s.y += dy / L * st; } }
  shots = shots.filter(s => !s.done); fxs.forEach(f => f.t -= dt); fxs = fxs.filter(f => f.t > 0);
}
function drawTower(t, x, y, k, lv) { const d = TW[k];
  g.fillStyle = '#00000044'; g.fillRect(x - 6, y + 4, 12, 3);
  g.fillStyle = '#1e1e2e'; g.fillRect(x - 6, y - 6, 12, 12); g.fillStyle = '#9a9aa8'; g.fillRect(x - 5, y - 5, 10, 10); g.fillStyle = '#7a7a88'; g.fillRect(x - 5, y + 1, 10, 4); g.fillStyle = '#b8b8c4'; g.fillRect(x - 5, y - 5, 10, 1);
  for (let i = 0; i < 3; i++) { g.fillStyle = '#1e1e2e'; g.fillRect(x - 6 + i * 5, y - 9, 3, 4); g.fillStyle = '#9a9aa8'; g.fillRect(x - 5 + i * 5, y - 8, 1, 3); }
  g.fillStyle = d.col; g.fillRect(x - 3, y - 3, 6, 5);
  const a = t ? t.ang : -1; g.fillStyle = '#1e1e2e';
  if (k === 'arrow') { g.fillRect(x + Math.cos(a) * 4 - 1, y - 1 + Math.sin(a) * 4 - 1, 3, 3); }
  if (k === 'cannon') { for (let i = 2; i < 8; i++) g.fillRect(Math.round(x + Math.cos(a) * i) - 1, Math.round(y - 1 + Math.sin(a) * i) - 1, 3, 3); }
  if (k === 'frost') { g.fillStyle = '#fff'; g.fillRect(x - 1, y - 4, 2, 7); g.fillRect(x - 3, y - 1, 7, 2); }
  if (k === 'magic') { g.fillStyle = Math.sin(PP.time * 6) > 0 ? '#ffd23f' : '#fff'; g.fillRect(x - 1, y - 13, 3, 3); }
  for (let i = 0; i < lv; i++) { g.fillStyle = '#ffd23f'; g.fillRect(x - 5 + i * 4, y + 6, 3, 2); } }
function drawEnemy(e) { const im = IMG[e.t], s = ENS[e.t].size, w = im.width * s, h = im.height * s, bob = Math.abs(Math.sin(e.d * .15)) * 1.5;
  g.fillStyle = '#00000044'; g.fillRect(e.x - w / 2, e.y + h / 2 - 2, w, 2);
  g.save(); g.translate(Math.round(e.x), Math.round(e.y - bob)); if (e.dir < 0) g.scale(-1, 1); g.drawImage(im, -w / 2, -h / 2 - 2, w, h); g.restore();
  if (e.slow > 0) { g.fillStyle = '#b0e8ff88'; g.fillRect(e.x - w / 2, e.y - h / 2 - 2, w, h); }
  if (e.hp < e.max) { PP.rect(e.x - 6 * s, e.y - h / 2 - 6, 12 * s, 2, '#1e1e2e'); PP.rect(e.x - 6 * s, e.y - h / 2 - 6, 12 * s * e.hp / e.max, 2, e.t === 'boss' ? '#ff5a5a' : '#9fffb0'); } }
function draw() {
  if (state === 'menu') { g.fillStyle = '#3a6a3a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { g.fillStyle = '#4a7a3a'; g.fillRect((i * 71) % W, (i * 37) % H, 2, 3); }
    PP.text('TOWER KEEP', W / 2, 14, { a: 'c', s: 3, c: '#ffd23f', sh: '#1e1e2e' }); drawTower(null, 60, 50, 'arrow', 2); drawTower(null, 260, 50, 'magic', 2); g.drawImage(GOB, 100, 45); g.drawImage(TROLL, 210, 45);
    PP.text('STOP THE GOBLINS! PICK A MAP', W / 2, 52, { a: 'c', c: '#fff', sh: '#1e1e2e' });
    MAPS.forEach((m, i) => { const x = 28 + i * 92; PP.box(x, 70, 80, 70, m.grass, '#1e1e2e'); const b = buildPath(m); g.fillStyle = '#b08a5a'; for (const k of b.set) { const [c, r] = k.split(',').map(Number); if (c >= 0 && c < GW) g.fillRect(x + 4 + c * 3.6, 80 + r * 4, 4, 4); }
      PP.text(m.name, x + 40, 128, { a: 'c', c: '#1e1e2e' }); PP.text('BEST ' + save.best[i] + '/20', x + 40, 146, { a: 'c', c: '#fff', sh: '#1e1e2e' }); });
    PP.text('BUILD TOWERS - TAP A TOWER TO UPGRADE', W / 2, 172, { a: 'c', c: '#ffffffcc' }); return; }
  /* ground */
  for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) { const x = c * TS, y = OY + r * TS; g.fillStyle = (r + c) % 2 ? map.grass : map.g2; g.fillRect(x, y, TS, TS); if (pathSet.has(c + ',' + r)) { g.fillStyle = mapI === 2 ? '#a8b8c8' : '#b08a5a'; g.fillRect(x, y, TS, TS); g.fillStyle = mapI === 2 ? '#98a8b8' : '#9a7a4a'; g.fillRect(x + ((c * 7 + r * 3) % 12), y + ((c * 5 + r * 11) % 12), 2, 2); } else if ((c * 13 + r * 7) % 9 === 0) { g.fillStyle = mapI === 1 ? '#5a9a3a' : mapI === 2 ? '#3a6a4a' : '#2a6a2a'; g.fillRect(x + 5, y + 4, 6, 8); g.fillRect(x + 7, y + 2, 2, 2); } }
  /* keep at end */
  const end = pathPts[pathPts.length - 1]; g.fillStyle = '#1e1e2e'; g.fillRect(W - 12, end[1] - 12, 12, 22); g.fillStyle = '#c8c8d4'; g.fillRect(W - 11, end[1] - 11, 11, 20); g.fillStyle = '#ff5a6a'; g.fillRect(W - 7, end[1] - 18, 6, 4); g.fillStyle = '#1e1e2e'; g.fillRect(W - 7, end[1] - 18, 1, 8);
  /* range preview */
  const hc = PP.ptr.y < 174 ? tCell(PP.ptr) : null;
  if (selTower) { g.strokeStyle = '#ffffffaa'; g.beginPath(); g.arc(selTower.x, selTower.y, TW[selTower.k].range[selTower.lv], 0, 7); g.stroke(); }
  else if (hc && !PP.isTouch && !pathSet.has(hc.join(',')) && !towers.find(t => t.c === hc[0] && t.r === hc[1])) { g.fillStyle = '#ffffff33'; g.fillRect(hc[0] * TS, OY + hc[1] * TS, TS, TS); g.strokeStyle = '#ffffff55'; g.beginPath(); g.arc(hc[0] * TS + 8, OY + hc[1] * TS + 8, TW[selTool].range[0], 0, 7); g.stroke(); }
  const objs = [...towers.map(t => ({ y: t.y, f: () => drawTower(t, t.x, t.y, t.k, t.lv) })), ...ens.map(e => ({ y: e.y, f: () => drawEnemy(e) }))].sort((a, b) => a.y - b.y); objs.forEach(o => o.f());
  for (const s of shots) { if (s.k === 'arrow') { g.fillStyle = '#5a3a1a'; g.fillRect(s.x - 1, s.y - 1, 3, 2); } else if (s.k === 'cannon') { g.fillStyle = '#1e1e2e'; g.beginPath(); g.arc(s.x, s.y, 2.5, 0, 7); g.fill(); } else { g.fillStyle = '#b0e8ff'; g.fillRect(s.x - 1, s.y - 1, 3, 3); } }
  g.strokeStyle = '#e0b8ff'; g.lineWidth = 2; for (const f of fxs) { g.beginPath(); g.moveTo(f.a[0], f.a[1]); g.lineTo((f.a[0] + f.b[0]) / 2 + PP.rnd(-3, 3), (f.a[1] + f.b[1]) / 2 + PP.rnd(-3, 3)); g.lineTo(f.b[0], f.b[1]); g.stroke(); } g.lineWidth = 1;
  PP.drawParts();
  /* top bar */
  g.fillStyle = '#1e1e2e'; g.fillRect(0, 0, W, OY); PP.text('GOLD ' + gold, 4, 3, { c: '#ffd23f' }); PP.text('LIVES ' + lives, 80, 3, { c: '#ff8f8f' }); PP.text('WAVE ' + Math.min(20, wave + (waveOn ? 1 : 0)) + '/20', 150, 3, { c: '#fff' }); PP.text(map.name, W - 4, 3, { a: 'r', c: '#ffffff88' });
  if ((wave + 1) % 5 === 0 && !waveOn) PP.text('BOSS NEXT!', 230, 3, { c: '#ff5a5a' });
  /* bottom bar */
  g.fillStyle = '#1e1e2e'; g.fillRect(0, 174, W, 26);
  Object.keys(TW).forEach((k, i) => { const d = TW[k], x = 2 + i * 50, on = selTool === k && !selTower; PP.box(x, 178, 48, 20, on ? '#ffd23f' : gold >= d.cost ? '#3a4a5a' : '#2a2a3a', '#000'); g.fillStyle = d.col; g.fillRect(x + 4, 183, 6, 10); PP.text(d.name, x + 13, 181, { c: on ? '#1e1e2e' : '#fff' }); PP.text('$' + d.cost, x + 13, 189, { c: on ? '#1e1e2e' : '#ffd23f' }); });
  PP.button(waveOn ? '...' : 'WAVE', 204, 178, 50, 20, { disabled: waveOn }); PP.button('x' + speed, 256, 178, 30, 20); PP.button('MAP', 288, 178, 30, 20);
  if (selTower) { const t = selTower, bx = PP.clamp(t.x - 30, 2, W - 64), by = t.y > 100 ? t.y - 44 : t.y + 12;
    PP.button(t.lv < 2 ? 'UP $' + upCost(t) : 'MAX', bx, by, 60, 14, { disabled: t.lv >= 2 || gold < upCost(t) }); PP.button('SELL $' + Math.floor(t.spent * .6), bx, by + 16, 60, 14); }
  if (!waveOn && wave === 0 && !towers.length) { PP.box(70, 86, 180, 30, '#1e1e2eee', '#ffd23f'); PP.text('TAP GRASS TO BUILD A TOWER', 160, 91, { a: 'c', c: '#fff' }); PP.text('THEN PRESS WAVE', 160, 103, { a: 'c', c: '#ffd23f' }); }
  if (state === 'win' || state === 'lose') { g.fillStyle = '#000000bb'; g.fillRect(0, 0, W, H); PP.box(80, 56, 160, 96, '#3a5a3a', '#ffd23f'); PP.text(state === 'win' ? 'KEEP SAVED!' : 'KEEP FALLEN', W / 2, 66, { a: 'c', s: 2, c: state === 'win' ? '#ffd23f' : '#ff8f8f' }); PP.text('WAVES ' + wave + '/20', W / 2, 96, { a: 'c', c: '#fff' }); PP.text('BEST ' + save.best[mapI], W / 2, 108, { a: 'c', c: '#ffd23f' }); PP.button('MAPS', 120, 128, 80, 16); }
}
PP.loop(update, draw);
