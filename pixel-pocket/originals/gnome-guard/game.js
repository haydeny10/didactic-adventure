/* Gnome Guard - an original Pixel Pocket game */
const W = 320, H = 180, TOP = 12;
PP.screen(W, H, '#4a8a3a'); PP.wide = 'free';
const g = PP.x, K = '#000';
let S = PP.load('gnome-guard', { best: 0, wins: 0 });
const save = () => PP.save('gnome-guard', S);
const PEST = {
  slug: { hp: 2, sp: 15, r: 5, c: '#c8a040', pts: 1 },
  snail: { hp: 6, sp: 9, r: 6, c: '#b06a3a', pts: 2 },
  beetle: { hp: 1, sp: 34, r: 4, c: '#3a3a6a', pts: 1 },
  crow: { hp: 2, sp: 44, r: 6, c: '#2a2a32', pts: 2, fly: 1 },
  mole: { hp: 4, sp: 0, r: 6, c: '#6a4a3a', pts: 3 },
  caterpillar: { hp: 26, sp: 8, r: 9, c: '#7ad04a', pts: 20, boss: 1 },
};
const CARDS = [
  { id: 'rate', n: 'QUICK PUMP', d: 'SQUIRT 25% FASTER', f: () => P.cd *= .75 },
  { id: 'range', n: 'LONG NOZZLE', d: '+25% RANGE', f: () => P.range *= 1.25 },
  { id: 'dmg', n: 'BIG DROPS', d: '+1 DAMAGE', f: () => P.dmg += 1 },
  { id: 'multi', n: 'TWIN SPRAY', d: '+1 EXTRA SHOT', f: () => P.multi += 1 },
  { id: 'pierce', n: 'POWER JET', d: 'SHOTS GO THROUGH', f: () => P.pierce += 1 },
  { id: 'speed', n: 'SPEEDY BOOTS', d: 'WALK 20% FASTER', f: () => P.sp *= 1.2 },
  { id: 'splash', n: 'SPLASH', d: 'DROPS SPLASH AROUND', f: () => P.splash += 6 },
  { id: 'sprink', n: 'SPRINKLER', d: 'PLACE A HELPER', f: () => sprinklers.push({ x: P.x, y: P.y, t: 0 }) },
  { id: 'grow', n: 'COMPOST', d: 'VEG FULLY REGROW', f: () => veg.forEach(v => { v.hp = v.max; }) },
  { id: 'fence', n: 'MOLE TRAPS', d: 'MOLES POP OUT SLOWER', f: () => P.trap += 1 },
];
let state = 'menu', P, veg, pests, shots, sprinklers, wave, waveT, spawnQ, squished, ended, endT, cards, msgT, clock = 0, BOT = null, tufts = [];
for (let i = 0; i < 160; i++) tufts.push({ x: Math.random() * W, y: TOP + Math.random() * (H - TOP), k: i % 3 });
function start() {
  P = { x: 160, y: 100, sp: 62, cd: .55, t: 0, range: 62, dmg: 1, multi: 1, pierce: 0, splash: 0, trap: 0, face: 1, walk: 0 };
  veg = []; const kinds = ['carrot', 'cabbage', 'pumpkin', 'carrot', 'cabbage', 'pumpkin'];
  for (let i = 0; i < 6; i++) { const cx = 118 + (i % 3) * 42, cy = 78 + Math.floor(i / 3) * 40; veg.push({ x: cx, y: cy, k: kinds[i], hp: 8, max: 8, bite: 0 }); }
  pests = []; shots = []; sprinklers = []; wave = 0; squished = 0; ended = 0; endT = 0; cards = null; msgT = 4;
  state = 'play'; PP.parts.length = 0; nextWave(); PP.sfx('click');
}
function nextWave() {
  wave++; waveT = 0; spawnQ = [];
  const n = 6 + wave * 3, add = (k, c) => { for (let i = 0; i < c; i++) spawnQ.push({ k, at: 1 + Math.random() * (14 + wave * 1.5) }); };
  add('slug', Math.round(n * .5));
  if (wave >= 2) add('beetle', Math.round(n * .25));
  if (wave >= 3) add('snail', Math.round(n * .15));
  if (wave >= 4) add('crow', Math.round(wave * .7));
  if (wave >= 5) add('mole', Math.round(wave * .5));
  if (wave === 6 || wave === 12) spawnQ.push({ k: 'caterpillar', at: 6 });
  spawnQ.sort((a, b) => a.at - b.at);
  PP.floatText('WAVE ' + wave, 160, 60, '#ffe066');
}
function spawn(k) {
  const d = PEST[k]; let x, y;
  if (k === 'mole') { const v = PP.pick(veg.filter(v => v.hp > 0)); if (!v) return; const a = Math.random() * 6.28; x = v.x + Math.cos(a) * 16; y = v.y + Math.sin(a) * 12; pests.push({ k, x, y, hp: d.hp + Math.floor(wave / 4), max: d.hp, warn: 1.3 + P.trap * .8, t: 0, bite: 0 }); return; }
  const side = Math.floor(Math.random() * 4);
  if (side === 0) { x = -8; y = TOP + Math.random() * (H - TOP); } else if (side === 1) { x = W + 8; y = TOP + Math.random() * (H - TOP); } else if (side === 2) { x = Math.random() * W; y = TOP - 8; } else { x = Math.random() * W; y = H + 8; }
  const hp = d.hp + (d.boss ? wave * 4 : Math.floor(wave / 5));
  pests.push({ k, x, y, hp, max: hp, t: Math.random() * 6, bite: 0, warn: 0 });
}
function aliveVeg() { return veg.filter(v => v.hp > 0); }
function shoot(from, tgt, n, dmg, range) {
  const a0 = Math.atan2(tgt.y - from.y, tgt.x - from.x);
  for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .16; shots.push({ x: from.x, y: from.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, life: range / 190, dmg, pierce: from === P ? P.pierce : 0, hit: new Set() }); }
}
function hurt(e, dmg) {
  e.hp -= dmg; e.flash = .1;
  if (e.hp <= 0 && !e.dead) { e.dead = 1; squished += PEST[e.k].pts; PP.burst(e.x, e.y, 8, [PEST[e.k].c, '#a8e0ff', '#fff'], 50, .4, 60); PP.sfx(PEST[e.k].boss ? 'boom' : 'pop'); if (PEST[e.k].boss) PP.shake(5); }
}
const MUS_G = PP.genSong('gnome-guard', false);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'play') return;
  clock += dt; if (msgT > 0) msgT -= dt;
  if (ended) { endT += dt; return; }
  if (cards) {
    if (BOT) { pickCard(BOT.card ? BOT.card(cards) : 0); return; }
    for (let i = 0; i < 3; i++) if (PP.hit('Digit' + (i + 1))) pickCard(i);
    return;
  }
  waveT += dt;
  while (spawnQ.length && spawnQ[0].at <= waveT) spawn(spawnQ.shift().k);
  // gnome movement
  let mx = 0, my = 0;
  if (BOT) { const m = BOT.move(); mx = m[0]; my = m[1]; }
  else {
    if (PP.down('ArrowLeft', 'KeyA')) mx -= 1; if (PP.down('ArrowRight', 'KeyD')) mx += 1; if (PP.down('ArrowUp', 'KeyW')) my -= 1; if (PP.down('ArrowDown', 'KeyS')) my += 1;
    if (!mx && !my && PP.ptr.down && (PP.ptr.y > TOP || PP.ptr.out)) { const dx = PP.ptr.x - P.x, dy = PP.ptr.y - P.y, d = Math.hypot(dx, dy); if (d > 4) { mx = dx / d; my = dy / d; } }
  }
  const ml = Math.hypot(mx, my); if (ml > 0) { mx /= ml; my /= ml; P.x += mx * P.sp * dt; P.y += my * P.sp * dt; P.walk += dt; if (mx) P.face = mx > 0 ? 1 : -1; }
  P.x = Math.max(6, Math.min(W - 6, P.x)); P.y = Math.max(TOP + 8, Math.min(H - 4, P.y));
  // auto squirt at the nearest pest in range
  P.t -= dt;
  const live = pests.filter(e => !e.dead && !(e.k === 'mole' && e.warn > 0));
  if (P.t <= 0) { const tg = live.filter(e => Math.hypot(e.x - P.x, e.y - P.y) < P.range).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0]; if (tg) { shoot(P, tg, P.multi, P.dmg, P.range); P.t = P.cd; PP.sfx('shoot'); } }
  for (const s of sprinklers) { s.t -= dt; if (s.t <= 0) { const tg = live.filter(e => Math.hypot(e.x - s.x, e.y - s.y) < 50)[0]; if (tg) { shoot(s, tg, 1, 1, 50); s.t = .9; } } }
  // shots
  for (const s of shots) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    for (const e of pests) { if (e.dead || s.hit.has(e) || (e.k === 'mole' && e.warn > 0)) continue; if (Math.hypot(e.x - s.x, e.y - s.y) < PEST[e.k].r + 2) { s.hit.add(e); hurt(e, s.dmg); if (P.splash && s.pierce >= 0) for (const o of pests) if (o !== e && !o.dead && Math.hypot(o.x - s.x, o.y - s.y) < P.splash + 4) hurt(o, Math.max(1, s.dmg - 1));
      PP.burst(s.x, s.y, 3, ['#a8e0ff', '#fff'], 30, .25, 0); if (s.pierce-- <= 0) { s.life = 0; break; } } }
  }
  shots = shots.filter(s => s.life > 0);
  // pests
  for (const e of pests) {
    if (e.dead) continue; const d = PEST[e.k]; e.t += dt; if (e.flash > 0) e.flash -= dt;
    if (e.k === 'mole') { if (e.warn > 0) { e.warn -= dt; continue; } const v = veg.filter(v => v.hp > 0).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (v && Math.hypot(v.x - e.x, v.y - e.y) < 22) { e.bite -= dt; if (e.bite <= 0) { v.hp--; v.bite = .3; e.bite = 1.2; PP.sfx('tick'); } } continue; }
    const v = veg.filter(v => v.hp > 0).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (!v) continue;
    const dx = v.x - e.x, dy = v.y - e.y, dist = Math.hypot(dx, dy);
    if (dist > 9) { const wob = d.fly ? 0 : Math.sin(e.t * 3) * .4; e.x += (dx / dist + -dy / dist * wob) * d.sp * dt; e.y += (dy / dist + dx / dist * wob) * d.sp * dt; e.dir = dx > 0 ? 1 : -1; }
    else { e.bite -= dt; if (e.bite <= 0) { v.hp -= 1; v.bite = .3; e.bite = d.boss ? .7 : 1.1; PP.sfx('tick'); if (d.fly) { e.dead = 1; PP.burst(e.x, e.y, 5, ['#2a2a32', '#5a5a6a'], 40, .4, 40); } } }
  }
  pests = pests.filter(e => !e.dead);
  for (const v of veg) if (v.bite > 0) v.bite -= dt;
  if (!aliveVeg().length) { ended = 'lose'; endT = 0; S.best = Math.max(S.best, wave - 1); save(); PP.sfx('lose'); return; }
  if (!spawnQ.length && !pests.length) {
    if (wave >= 12) { ended = 'win'; endT = 0; S.best = Math.max(S.best, 12); S.wins++; save(); PP.sfx('win'); return; }
    S.best = Math.max(S.best, wave); save();
    cards = PP.shuffle(CARDS.slice()).slice(0, 3); PP.sfx('power');
  }
}
function pickCard(i) { cards[i].f(); PP.sfx('coin'); cards = null; shots = []; veg.forEach(v => { if (v.hp > 0) v.hp = Math.min(v.max, v.hp + 1); }); nextWave(); }
/* ---------- drawing ---------- */
function vegDraw(v) {
  const x = Math.round(v.x), y = Math.round(v.y), sh = v.bite > 0 ? Math.round(Math.sin(clock * 60)) : 0;
  PP.rect(x - 9, y + 2, 18, 6, '#6a4a2a'); PP.rect(x - 8, y + 3, 16, 4, '#7a5a32'); PP.rect(x - 6, y + 4, 2, 1, '#5a3a1a'); PP.rect(x + 3, y + 5, 2, 1, '#5a3a1a');
  if (v.hp <= 0) { PP.rect(x - 2, y + 1, 4, 2, '#8a6a3a'); return; }
  const k = v.hp / v.max;
  if (v.k === 'carrot') { PP.rect(x - 2 + sh, y - 2, 5, 6, '#ff8a2a'); PP.rect(x - 1 + sh, y - 1, 1, 1, '#c8601a'); PP.rect(x - 4 + sh, y - 9, 2, 7, '#4aa83a'); PP.rect(x + sh, y - 10, 2, 8, '#5ac048'); PP.rect(x + 3 + sh, y - 8, 2, 6, '#4aa83a'); }
  else if (v.k === 'cabbage') { PP.rect(x - 6 + sh, y - 6, 12, 9, '#6ac04a'); PP.rect(x - 4 + sh, y - 8, 8, 13, '#6ac04a'); PP.rect(x - 3 + sh, y - 5, 6, 6, '#a8e07a'); PP.rect(x + sh, y - 5, 1, 6, '#5aa83a'); }
  else { PP.rect(x - 7 + sh, y - 5, 14, 9, '#ff9a2a'); PP.rect(x - 5 + sh, y - 7, 10, 13, '#ff9a2a'); PP.rect(x - 3 + sh, y - 6, 1, 10, '#d8761a'); PP.rect(x + 2 + sh, y - 6, 1, 10, '#d8761a'); PP.rect(x - 1 + sh, y - 10, 2, 4, '#5a8a2a'); }
  if (k < 1) { PP.rect(x - 7, y + 9, 14, 2, '#3a2a1a'); PP.rect(x - 7, y + 9, Math.round(14 * k), 2, k > .5 ? '#7ad05a' : k > .25 ? '#ffd23f' : '#ff5a4a'); }
}
function pestDraw(e) {
  const x = Math.round(e.x), y = Math.round(e.y), d = PEST[e.k], f = e.dir || 1, wf = Math.sin(clock * 20) > 0;
  if (e.k === 'mole' && e.warn > 0) { const k = 1 - e.warn / (1.3 + P.trap * .8); PP.rect(x - 4, y + 1, 8, 3, '#7a5a32'); PP.rect(x - 2 - Math.round(k * 2), y - 1, 4 + Math.round(k * 4), 2, '#8a6a3a'); if (Math.sin(clock * 15) > 0) PP.rect(x - 1, y - 2, 2, 1, '#5a3a1a'); return; }
  const R = (a, b, w, h, c) => PP.rect(f > 0 ? x + a : x - a - w, y + b, w, h, e.flash > 0 ? '#fff' : c);
  PP.rect(x - d.r, y + d.r - 1, d.r * 2, 2, 'rgba(0,0,0,.2)');
  if (e.k === 'slug') { R(-5, -1, 10, 4, '#c8a040'); R(2, -3, 4, 3, '#d8b050'); R(5, -5, 1, 2, '#c8a040'); R(5, -6, 1, 1, K); R(-5, 2, 10, 1, '#a88030'); }
  else if (e.k === 'snail') { R(-5, 0, 11, 3, '#d8b070'); R(4, -3, 3, 3, '#d8b070'); R(6, -6, 1, 3, '#d8b070'); R(6, -7, 1, 1, K); R(-5, -6, 8, 7, '#b06a3a'); R(-4, -7, 6, 1, '#b06a3a'); R(-3, -5, 4, 4, '#d88a4a'); R(-2, -4, 2, 2, '#8a4a2a'); }
  else if (e.k === 'beetle') { R(-3, -3, 7, 6, '#3a3a6a'); R(-3, -3, 7, 1, '#5a5aa8'); R(0, -3, 1, 6, '#1a1a3a'); R(4, -2, 2, 4, '#1a1a2a'); const l = wf ? 1 : 0; R(-2 + l, -4, 1, 1, K); R(1 - l, -4, 1, 1, K); R(-2 + l, 3, 1, 1, K); R(1 - l, 3, 1, 1, K); }
  else if (e.k === 'crow') { R(-5, -2, 10, 5, '#2a2a32'); R(4, -4, 4, 4, '#2a2a32'); R(8, -3, 3, 2, '#ffb03a'); R(6, -3, 1, 1, '#fff'); R(-8, -1, 3, 2, '#2a2a32'); if (wf) R(-3, -8, 7, 6, '#3a3a4a'); else R(-3, 3, 7, 4, '#3a3a4a'); }
  else if (e.k === 'mole') { R(-5, -3, 10, 7, '#6a4a3a'); R(-4, -4, 8, 1, '#6a4a3a'); R(3, -1, 3, 3, '#ffb0b0'); R(1, -2, 1, 1, K); R(-2, 3, 3, 1, '#ffb0b0'); R(-6, 3, 12, 2, '#7a5a32'); }
  else if (e.k === 'caterpillar') { for (let s = 0; s < 6; s++) { const sx = -12 + s * 4, sy = Math.round(Math.sin(e.t * 6 + s) * 1.5); R(sx, -4 + sy, 5, 7, s % 2 ? '#7ad04a' : '#5ab03a'); R(sx + 1, 2 + sy, 1, 2, '#3a6a2a'); } R(11, -6, 6, 7, '#5ab03a'); R(14, -5, 1, 2, K); R(12, -9, 1, 3, '#3a6a2a'); R(15, -9, 1, 3, '#3a6a2a'); }
  if (e.max > 3 && e.hp < e.max) { PP.rect(x - 6, y - d.r - 5, 12, 2, '#3a1a1a'); PP.rect(x - 6, y - d.r - 5, Math.round(12 * e.hp / e.max), 2, '#ff5a4a'); }
}
function gnomeDraw(x, y, f, walk) {
  x = Math.round(x); y = Math.round(y); const b = walk ? Math.round(Math.abs(Math.sin(walk * 12))) : 0;
  const R = (a, c, w, h, col) => PP.rect(f > 0 ? x + a : x - a - w, y + c - b, w, h, col);
  PP.rect(x - 5, y + 5, 10, 2, 'rgba(0,0,0,.25)');
  R(-3, 3, 2, 2 + b, '#3a2a1a'); R(1, 3, 2, 2 + b, '#3a2a1a');
  R(-4, -3, 8, 7, '#3a6ac8'); R(-4, 1, 8, 1, '#5a3a20');
  R(-4, -6, 8, 4, '#f0c8a0'); R(1, -5, 1, 1, K); R(2, -4, 2, 1, '#e8a080');
  R(-4, -3, 8, 4, '#f4f4f4'); R(-3, 0, 6, 2, '#f4f4f4'); R(-2, 2, 4, 1, '#f4f4f4');
  R(-4, -8, 8, 2, '#d83a3a'); R(-3, -11, 6, 3, '#d83a3a'); R(-2, -13, 4, 2, '#d83a3a'); R(-1, -15, 2, 2, '#d83a3a');
  R(4, -2, 5, 2, '#ffd23f'); R(8, -3, 2, 4, '#ffd23f'); R(9, -2, 2, 1, '#5ac8ff');
}
function lawn() {
  PP.rect(0, 0, W, H, '#4a8a3a');
  for (const t of tufts) { const c = t.k === 0 ? '#3a7a2a' : t.k === 1 ? '#5a9a42' : '#428238'; PP.rect(t.x, t.y, 1, 2, c); PP.rect(t.x + 2, t.y - 1, 1, 3, c); }
  PP.rect(96, 60, 128, 70, '#5a4028'); PP.rect(98, 62, 124, 66, '#6a4a2a');
  for (let x = 96; x < 224; x += 8) { PP.rect(x, 58, 6, 3, '#a87a4a'); PP.rect(x, 129, 6, 3, '#a87a4a'); }
  // fence posts and flowers around the edge
  for (let x = 4; x < W; x += 24) { PP.rect(x, TOP + 2, 2, 6, '#c8a070'); PP.rect(x + 8, H - 6, 3, 3, ['#ff8ac8', '#ffd23f', '#b88aff'][(x / 24) % 3 | 0]); }
}
function render() { PP.pad(state === 'play' && !ended && !cards && {});
  if (state === 'menu') return menu();
  lawn();
  const items = [...veg.map(v => ({ y: v.y + 4, d: () => vegDraw(v) })), ...pests.map(e => ({ y: e.y, d: () => pestDraw(e) })), { y: P.y + 3, d: () => gnomeDraw(P.x, P.y, P.face, P.walk) }, ...sprinklers.map(s => ({ y: s.y, d: () => { PP.rect(s.x - 1, s.y - 6, 2, 8, '#8a8a92'); PP.rect(s.x - 3, s.y - 8, 6, 2, '#5ac8ff'); PP.rect(s.x - 4, s.y + 1, 8, 2, 'rgba(0,0,0,.2)'); } }))];
  items.sort((a, b) => a.y - b.y).forEach(o => o.d());
  for (const s of shots) { PP.rect(Math.round(s.x) - 1, Math.round(s.y) - 1, 3, 3, '#5ac8ff'); PP.rect(Math.round(s.x), Math.round(s.y) - 1, 1, 1, '#e0f8ff'); }
  if (!cards && !ended) { g.strokeStyle = 'rgba(160,220,255,.18)'; g.beginPath(); g.arc(P.x, P.y, P.range, 0, 6.29); g.stroke(); }
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, TOP, 'rgba(20,40,20,.85)');
  PP.text('WAVE ' + wave + '/12', 3, 3, { c: '#ffe066' });
  PP.text('SQUISHED ' + squished, 100, 3, { c: '#fff' });
  PP.text('VEG ' + aliveVeg().length + '/6', 200, 3, { c: aliveVeg().length < 3 ? '#ff8a6a' : '#c8f0a0' });
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#2a4a2a' })) { state = 'menu'; return; }
  if (msgT > 0 && wave === 1 && !cards) { PP.box(30, 150, 260, 22, 'rgba(20,40,20,.92)', '#ffe066'); PP.text('MOVE: ARROWS / WASD OR HOLD THE SCREEN', 160, 154, { a: 'c', c: '#fff' }); PP.text('YOUR GNOME SQUIRTS PESTS BY ITSELF', 160, 163, { a: 'c', c: '#c8f0a0' }); }
  if (cards) {
    g.fillStyle = 'rgba(10,20,10,.7)'; g.fillRect(0, TOP, W, H - TOP);
    PP.text('WAVE ' + wave + ' CLEARED! PICK AN UPGRADE', 160, 30, { a: 'c', c: '#ffe066', sh: K });
    cards.forEach((c, i) => { const x = 14 + i * 100; if (PP.button('', x, 50, 92, 84, { fill: '#3a6a3a' })) { pickCard(i); return; }
      PP.text(c.n, x + 46, 60, { a: 'c', c: '#fff', sh: K }); PP.text(c.d, x + 46, 108, { a: 'c', c: '#c8f0a0' }); PP.text(String(i + 1), x + 46, 122, { a: 'c', c: '#8ab88a' }); cardIcon(c.id, x + 46, 85); });
    if (!cards) return;
    PP.text('VEG REGROW A LITTLE BETWEEN WAVES', 160, 150, { a: 'c', c: '#c8e8c8' });
  }
  if (ended && endT > .6) {
    PP.box(60, 40, 200, 96, 'rgba(20,40,20,.94)', ended === 'win' ? '#7ad05a' : '#ff6a6a');
    PP.text(ended === 'win' ? 'HARVEST SAVED!' : 'THE PESTS ATE IT ALL', 160, 50, { a: 'c', s: ended === 'win' ? 2 : 1, c: '#fff', sh: K });
    if (ended === 'win') { const st = aliveVeg().length >= 5 ? 3 : aliveVeg().length >= 3 ? 2 : 1; for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 68, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a3a', sh: K }); }
    else PP.text('YOU REACHED WAVE ' + wave, 160, 70, { a: 'c', c: '#ffe066' });
    PP.text('SQUISHED ' + squished + '   BEST WAVE ' + S.best, 160, 90, { a: 'c', c: '#c8e8c8' });
    if (PP.button('PLAY AGAIN', 80, 108, 76, 20, { fill: '#3a9a4a' })) start();
    if (PP.button('MENU', 164, 108, 76, 20, { fill: '#4a5a4a' })) state = 'menu';
  }
}
function cardIcon(id, x, y) {
  if (id === 'sprink') { PP.rect(x - 1, y - 6, 2, 10, '#8a8a92'); PP.rect(x - 5, y - 8, 10, 3, '#5ac8ff'); return; }
  if (id === 'grow') { PP.rect(x - 3, y - 2, 6, 8, '#ff8a2a'); PP.rect(x - 4, y - 9, 2, 7, '#4aa83a'); PP.rect(x, y - 10, 2, 8, '#5ac048'); return; }
  if (id === 'speed') { PP.rect(x - 6, y, 8, 5, '#7a4a2a'); PP.rect(x - 6, y - 5, 4, 5, '#7a4a2a'); PP.rect(x + 3, y + 1, 5, 1, '#fff'); PP.rect(x + 4, y + 3, 4, 1, '#fff'); return; }
  if (id === 'fence') { PP.rect(x - 7, y - 2, 14, 2, '#a87a4a'); PP.rect(x - 5, y - 6, 2, 10, '#c8a070'); PP.rect(x + 3, y - 6, 2, 10, '#c8a070'); return; }
  const n = id === 'multi' ? 2 : 1; for (let i = 0; i < n; i++) { const yy = y - 3 + i * 6 - (n - 1) * 3; PP.rect(x - 8, yy, 6, 3, '#ffd23f'); for (let k = 0; k < (id === 'range' ? 4 : 2); k++) PP.rect(x - 1 + k * 4, yy, id === 'dmg' ? 4 : 2, id === 'dmg' ? 4 : 2, '#5ac8ff'); }
  if (id === 'pierce') PP.rect(x - 1, y - 1, 12, 1, '#e0f8ff');
  if (id === 'splash') { PP.rect(x + 6, y - 5, 2, 2, '#5ac8ff'); PP.rect(x + 9, y + 1, 2, 2, '#5ac8ff'); PP.rect(x + 5, y + 4, 2, 2, '#5ac8ff'); }
}
function menu() {
  clock += 1 / 60; if (!P) P = { range: 0 };
  lawn();
  veg = veg && veg.length ? veg : [];
  [[118, 78, 'carrot'], [160, 78, 'cabbage'], [202, 78, 'pumpkin']].forEach(([x, y, k]) => vegDraw({ x, y: y + 30, k, hp: 6, max: 6, bite: 0 }));
  gnomeDraw(160 + Math.sin(clock) * 40, 140, Math.cos(clock) > 0 ? 1 : -1, clock);
  pestDraw({ k: 'slug', x: 60 + (clock * 12) % 40, y: 120, dir: 1, t: clock, max: 2, hp: 2 }); pestDraw({ k: 'snail', x: 270 - (clock * 8) % 30, y: 112, dir: -1, t: clock, max: 2, hp: 2 });
  PP.box(70, 22, 180, 34, 'rgba(20,40,20,.85)', '#ffe066');
  PP.text('GNOME GUARD', 160, 28, { a: 'c', s: 2, c: '#fff', sh: '#d83a3a' });
  PP.text('BEST WAVE ' + S.best + (S.wins ? '   HARVESTS ' + S.wins : ''), 160, 46, { a: 'c', c: '#ffe066' });
  if (PP.button('PLAY', 124, 60, 72, 22, { fill: '#3a9a4a' }) || PP.hit('Space', 'Enter')) start();
}
PP.loop(update, render);
