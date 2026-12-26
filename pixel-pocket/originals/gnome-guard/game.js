/* Gnome Guard - an original Pixel Pocket game */
const W = 320, H = 180, TOP = 12;
const g = ART.start(W, H, '#3f7a34'), K = '#1a1a2a'; PP.wide = 'free';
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
let state = 'menu', P, veg, pests, shots, sprinklers, wave, waveT, spawnQ, squished, ended, endT, cards, msgT, clock = 0, BOT = null;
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
  const a0 = Math.atan2(tgt.y - from.y, tgt.x - from.x); from.aim = a0; from.kick = .12;
  for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .16; shots.push({ x: from.x, y: from.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, life: range / 190, dmg, pierce: from === P ? P.pierce : 0, hit: new Set() }); }
}
function hurt(e, dmg) {
  e.hp -= dmg; e.flash = .1;
  if (e.hp <= 0 && !e.dead) { e.dead = 1; squished += PEST[e.k].pts; ghosts.push({ k: e.k, x: e.x, y: e.y, d: e.dir || 1, t: 0 }); PP.burst(e.x, e.y, 14, [PEST[e.k].c, '#a8e0ff', '#fff'], 50, .4, 60); PP.sfx(PEST[e.k].boss ? 'boom' : 'pop'); if (PEST[e.k].boss) PP.shake(5); }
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
      PP.burst(s.x, s.y, 3, ['#a8e0ff', '#fff'], 30, .25, 0); rings.push([s.x, s.y, 0, P.splash ? P.splash + 6 : 6]); if (s.pierce-- <= 0) { s.life = 0; break; } } }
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
const { R: BR, el, oe, tri, line, art } = EDU; let rings = [], ghosts = [], flies = [], bflies = [], newT = 0, lastW = 0;
for (let i = 0; i < 4; i++) bflies.push({ a: i * 1.7, x: 40 + i * 75, y: 40 + (i * 53) % 110, c: ['#ff8ad0', '#ffd23f', '#8ae0ff', '#ffffff'][i] });
for (let i = 0; i < 14; i++) flies.push({ x: (i * 79) % W, y: 20 + (i * 47) % 150, p: i });
const SPR = {
  bed: c => { oe(c, 14, 5, 11, 3, '#5a3820', '#3a2414'); el(c, 13, 4, 8, 2, '#744a2a'); BR(c, 8, 5, 2, 1, '#3f2616'); BR(c, 17, 6, 2, 1, '#3f2616'); },
  carrot: c => { [[-6, 1], [-3, -4], [0, -6], [3, -4], [6, 1]].forEach(([d, h], i) => { line(c, 14, 15, 14 + d, 6 + h, K, 4); }); [[-6, 1], [-3, -4], [0, -6], [3, -4], [6, 1]].forEach(([d, h], i) => { line(c, 14, 15, 14 + d, 6 + h, i % 2 ? '#3f9a3a' : '#66cc4a', 2); BR(c, 13 + d, 5 + h, 3, 2, '#8ae86a'); }); tri(c, [[7, 14], [21, 14], [18, 24], [14, 29], [10, 24]], K); oe(c, 14, 16, 6, 3, '#ff8a2a'); tri(c, [[8, 15], [20, 15], [17, 24], [14, 27], [11, 24]], '#ff8a2a'); BR(c, 10, 15, 2, 6, '#ffb45a'); BR(c, 15, 18, 4, 1, '#d8641a'); BR(c, 11, 21, 3, 1, '#d8641a'); BR(c, 14, 24, 2, 1, '#d8641a'); },
  cabbage: c => { oe(c, 7, 20, 6, 6, '#3f9a3a'); oe(c, 21, 20, 6, 6, '#3f9a3a'); oe(c, 14, 17, 10, 9, '#66c048'); el(c, 14, 18, 7, 7, '#96dc6a'); el(c, 13, 16, 4, 4, '#c4f090'); line(c, 14, 25, 14, 13, '#5aa83c'); line(c, 14, 20, 8, 15, '#5aa83c'); line(c, 14, 20, 20, 15, '#5aa83c'); line(c, 14, 16, 11, 12, '#5aa83c'); BR(c, 8, 12, 3, 1, '#d8ffb0'); line(c, 7, 24, 4, 18, '#7acc58'); line(c, 21, 24, 24, 18, '#7acc58'); },
  pumpkin: c => { oe(c, 7, 19, 6, 7, '#e8741c'); oe(c, 21, 19, 6, 7, '#e8741c'); oe(c, 14, 19, 7, 8, '#ff9a2e'); el(c, 7, 18, 3, 5, '#ffa84a'); el(c, 13, 17, 3, 6, '#ffc06a'); BR(c, 5, 14, 2, 3, '#ffd89a'); line(c, 14, 12, 16, 6, K, 5); line(c, 14, 12, 16, 7, '#5a9a34', 3); line(c, 16, 9, 23, 8, '#3f7a2a', 2); oe(c, 23, 7, 3, 2, '#66c048'); },
  slug: f => c => { const w = f ? 1 : 0; oe(c, 10 - w, 12, 8 + w, 3, '#d8a83c'); oe(c, 17, 9, 4, 4, '#e8c05a'); el(c, 9, 10, 5, 1, '#f4dc90'); [5, 9, 13].forEach(x => el(c, x, 12, 1, 1, '#b07c24')); line(c, 16, 5, 15, 2, K, 1); line(c, 19, 5, 20, 2, K, 1); oe(c, 15, 2, 1, 1, '#fff'); oe(c, 20, 2, 1, 1, '#fff'); BR(c, 18, 11, 3, 1, '#8a5a1c'); },
  snail: f => c => { oe(c, 12, 18, 11, 2, '#e8c890'); oe(c, 21, 13, 4, 5, '#e8c890'); oe(c, 10, 10, 9, 8, '#c86a3a'); el(c, 10, 10, 6, 5, '#e8965a'); el(c, 10, 10, 3, 3, '#a84e28'); el(c, 9, 10, 1, 1, '#ffc88a'); el(c, 6, 5, 2, 1, '#ffd8b0'); line(c, 20, 8, 19, 3, K, 1); line(c, 23, 8, 24, 3, K, 1); oe(c, 19, 2 + f, 1, 1, '#fff'); oe(c, 24, 2, 1, 1, '#fff'); BR(c, 22, 15, 3, 1, '#a07040'); },
  beetle: f => c => { [4, 9, 14].forEach((x, i) => { const d = (i + f) % 2 ? 1 : -1; line(c, x + 1, 4, x + d, 1, K, 1); line(c, x + 1, 12, x + d, 15, K, 1); }); oe(c, 15, 8, 3, 4, '#2a2a4a'); oe(c, 8, 8, 7, 5, '#4a4ab8'); BR(c, 2, 8, 12, 1, '#22224a'); el(c, 7, 5, 4, 1, '#9a9aff'); BR(c, 16, 6, 2, 1, '#fff'); BR(c, 16, 10, 2, 1, '#fff'); line(c, 17, 5, 19, 2, K); line(c, 17, 11, 19, 14, K); },
  crow: f => c => { tri(c, [[7, 14], [0, 10], [1, 18]], K); oe(c, 13, 14, 8, 6, '#34344a'); el(c, 13, 17, 5, 2, '#50506e'); oe(c, 21, 9, 5, 5, '#34344a'); tri(c, [[24, 7], [32, 11], [24, 13]], K); tri(c, [[25, 8], [30, 11], [25, 12]], '#ffb03a'); oe(c, 22, 8, 2, 2, '#fff'); BR(c, 22, 8, 2, 2, K); if (f) { tri(c, [[8, 13], [18, 13], [6, 0]], K); tri(c, [[9, 12], [16, 12], [8, 3]], '#5a5a80'); } else { tri(c, [[8, 13], [18, 13], [7, 25]], K); tri(c, [[9, 14], [16, 14], [9, 22]], '#5a5a80'); } line(c, 18, 3, 20, 6, K, 2); },
  mole: f => c => { oe(c, 13, 19, 12, 3, '#7a4e2c', '#3a2414'); oe(c, 13, 12, 8, 9, '#7a5648'); el(c, 13, 16, 5, 4, '#a88070'); oe(c, 13, 12, 3, 2, '#ff9ab0'); [-4, 4].forEach(d => { BR(c, 12 + d, 7, 2, 2, K); BR(c, 12 + d, 7, 1, 1, '#fff'); oe(c, 13 + d * 2, 17 - (f ? 1 : 0), 3, 2, '#ffc0c8'); }); BR(c, 12, 15, 1, 2, '#fff'); BR(c, 14, 15, 1, 2, '#fff'); oe(c, 13, 3, 6, 2, '#ffd23f'); BR(c, 11, 1, 4, 1, '#fff0a0'); el(c, 6, 21, 5, 1, '#96643c'); },
  seg: i => c => { [7, 11].forEach(x => BR(c, x - 2, 15, 3, 3, K)); oe(c, 9, 9, 7, 7, i ? '#7ad84a' : '#54b838'); el(c, 7, 6, 3, 2, '#c8ff9a'); el(c, 9, 12, 2, 2, '#ffd23f'); },
  cathead: c => { line(c, 7, 6, 4, 0, K, 2); line(c, 14, 6, 17, 0, K, 2); oe(c, 4, 2, 2, 2, '#ff5a7a'); oe(c, 17, 2, 2, 2, '#ff5a7a'); oe(c, 11, 12, 9, 8, '#e84a4a'); el(c, 8, 8, 3, 2, '#ff9a90'); oe(c, 8, 11, 2, 3, '#fff'); oe(c, 15, 11, 2, 3, '#fff'); BR(c, 8, 11, 2, 3, K); BR(c, 15, 11, 2, 3, K); BR(c, 9, 17, 6, 1, '#5a1a1a'); line(c, 5, 6, 9, 8, K, 1); line(c, 18, 6, 14, 8, K, 1); },
  gnome: f => c => { const a = f === 1 ? 2 : 0, b = f === 2 ? 2 : 0; oe(c, 9, 33 - a, 3, 2, '#5a3420'); oe(c, 17, 33 - b, 3, 2, '#5a3420'); oe(c, 13, 26, 7, 6, '#3a78d8'); el(c, 11, 23, 3, 2, '#7ab0ff'); BR(c, 7, 28, 13, 2, '#5a3420'); BR(c, 12, 27, 4, 4, '#ffd23f'); BR(c, 13, 28, 2, 2, '#5a3420'); oe(c, 5, 25, 2, 3, '#3a78d8'); oe(c, 14, 16, 7, 5, '#ffd4ac'); tri(c, [[5, 16], [22, 16], [20, 24], [14, 29], [8, 24]], K); tri(c, [[6, 17], [21, 17], [19, 23], [14, 27], [9, 23]], '#ffffff'); line(c, 10, 19, 12, 24, '#d0d8e8'); line(c, 17, 19, 16, 24, '#d0d8e8'); oe(c, 17, 16, 2, 2, '#ff9a80'); BR(c, 13, 13, 2, 3, K); BR(c, 19, 13, 2, 3, K); BR(c, 13, 13, 1, 1, '#fff'); BR(c, 19, 13, 1, 1, '#fff'); tri(c, [[5, 13], [23, 13], [10, -1]], K); tri(c, [[7, 12], [21, 12], [11, 1]], '#e83c3c'); tri(c, [[7, 12], [11, 12], [11, 2]], '#ff7a6a'); oe(c, 14, 12, 8, 1, '#fff'); oe(c, 10, 1, 1, 1, '#ffd23f'); },
  gun: c => { oe(c, 9, 5, 7, 3, '#ffc82e'); el(c, 8, 4, 5, 1, '#fff0a0'); BR(c, 15, 3, 8, 5, K); BR(c, 16, 4, 6, 3, '#ff7a3a'); oe(c, 8, 1, 3, 1, '#6ad8ff'); BR(c, 6, 8, 4, 5, K); BR(c, 7, 8, 2, 4, '#d89a1c'); },
  drop: c => { oe(c, 5, 4, 3, 3, '#4ac0ff', '#1c6ab0'); tri(c, [[0, 4], [5, 1], [5, 7]], '#4ac0ff'); BR(c, 5, 2, 2, 1, '#fff'); },
  sprink: c => { oe(c, 9, 17, 6, 2, '#5a6a80'); BR(c, 7, 7, 5, 10, K); BR(c, 8, 7, 3, 9, '#a8b8cc'); oe(c, 9, 6, 6, 2, '#ff6a5a'); BR(c, 5, 5, 4, 1, '#ffb0a0'); oe(c, 9, 3, 2, 1, '#ffd23f'); },
};
const spr = (k, f) => { const Z = { bed: [28, 10], carrot: [28, 30], cabbage: [28, 30], pumpkin: [28, 30], slug: [24, 17], snail: [28, 22], beetle: [20, 17], crow: [33, 27], mole: [27, 24], seg: [18, 19], cathead: [22, 22], gnome: [28, 37], gun: [24, 14], drop: [10, 9], sprink: [19, 20] }[k]; return art('gg-' + k + (f === undefined ? '' : f), Z[0], Z[1], f === undefined ? SPR[k] : SPR[k](f)); };
function garden(c) {
  const r = ART.rnd(4242); for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 20) { const s = Math.floor((x + y * .5) / 40) % 2; BR(c, x, y, 20, 4, s ? '#58a844' : '#50a03e'); } for (let i = 0; i < 520; i++) { const x = r() * W, y = r() * H; BR(c, x, y, 1, 2, r() < .5 ? '#3f8a34' : '#76c45a'); } for (let i = 0; i < 40; i++) { const x = r() * W, y = 20 + r() * 150; [[-2, 0], [0, -2], [2, 0]].forEach(p => BR(c, x + p[0], y + p[1], 1, 4, '#3a8230')); }
  /* flowers in little clumps */ for (let i = 0; i < 26; i++) { const x = r() * W, y = 24 + r() * 146; if (x > 88 && x < 232 && y > 48 && y < 140) continue; const f = ['#ff8ac8', '#ffe066', '#ffffff', '#b89aff'][i % 4]; for (let k = 0; k < 3; k++) { const a = x + r() * 9, b = y + r() * 6; BR(c, a, b + 1, 1, 3, '#2f7a2c'); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(p => BR(c, a + p[0], b + p[1], 1, 1, f)); BR(c, a, b, 1, 1, '#f08a20'); } }
  /* stepping stones to the gate */ [[160, 146], [152, 156], [163, 166], [154, 176]].forEach(p => { oe(c, p[0], p[1], 8, 3, '#b0b4c4', '#5a7050'); el(c, p[0] - 2, p[1] - 1, 4, 1, '#d8dce8'); });
  /* picket fence along the back */ BR(c, 0, 17, W, 3, '#c8b8a0'); BR(c, 0, 17, W, 1, '#fff8ea'); BR(c, 0, 24, W, 2, '#c8b8a0'); for (let x = 2; x < W; x += 9) { tri(c, [[x - 1, 15], [x + 2.5, 10], [x + 7, 15]], K); BR(c, x - 1, 15, 8, 13, K); tri(c, [[x, 15], [x + 2.5, 11], [x + 6, 15]], '#fffaf0'); BR(c, x, 15, 6, 12, '#fffaf0'); BR(c, x + 4, 15, 2, 12, '#dccfb8'); } for (let x = 0; x < W; x += 3) BR(c, x, 26 + (x % 5) % 3, 1, 4, x % 2 ? '#3f8a34' : '#76c45a');
  /* mushroom cottage */ oe(c, 28, 50, 13, 11, '#fff0d8'); BR(c, 16, 58, 25, 4, '#50a03e'); oe(c, 28, 36, 21, 11, '#e83c3c'); el(c, 24, 31, 12, 4, '#ff7a6a'); BR(c, 8, 43, 41, 3, K); BR(c, 9, 42, 39, 2, '#b82a34'); [[16, 36, 4], [30, 31, 4], [41, 38, 3], [26, 40, 2]].forEach(p => el(c, p[0], p[1], p[2], p[2] - 1, '#fff')); oe(c, 28, 55, 5, 7, '#9a5a30'); BR(c, 21, 58, 15, 7, '#54a441'); BR(c, 31, 54, 1, 2, '#ffd23f'); oe(c, 17, 50, 3, 3, '#ffe88a'); BR(c, 17, 47, 1, 7, K); oe(c, 39, 50, 3, 3, '#ffe88a'); BR(c, 39, 47, 1, 7, K); BR(c, 41, 22, 6, 9, K); BR(c, 42, 23, 4, 8, '#a8745a');
  /* pond */ oe(c, 286, 148, 24, 13, '#b8bccc', '#6a7088'); el(c, 286, 148, 21, 11, '#2f86d0'); el(c, 283, 145, 14, 6, '#5ab4f0'); [[272, 151], [297, 142]].forEach(p => { el(c, p[0], p[1], 5, 2, '#4ab04a'); BR(c, p[0], p[1] - 2, 2, 1, '#2f86d0'); }); oe(c, 297, 140, 1, 1, '#ff9ad0', '#ff9ad0');
  /* bushes and tree */ const bush = (x, y, b) => { oe(c, x - 8, y, 7, 6, '#3a8a3c', '#1e4a28'); oe(c, x + 8, y, 7, 6, '#3a8a3c', '#1e4a28'); oe(c, x, y - 3, 9, 8, '#44a044', '#1e4a28'); el(c, x - 3, y - 6, 4, 2, '#7acc62'); if (b) [[-9, 0], [4, 0], [9, -2], [-2, -5]].forEach(p => el(c, x + p[0], y + p[1], 1, 1, b)); }; bush(296, 40, '#ff5a7a'); bush(16, 150, '#ffffff'); bush(40, 166, '#ffd23f'); bush(262, 172);
  /* the vegetable patch */ BR(c, 93, 57, 136, 78, '#2f5a26'); BR(c, 92, 54, 136, 78, K); BR(c, 93, 55, 134, 76, '#c08850'); BR(c, 93, 55, 134, 2, '#e8b87a'); BR(c, 93, 128, 134, 3, '#8a5a30'); BR(c, 98, 60, 124, 67, '#3f2616'); BR(c, 99, 62, 122, 64, '#6b4326'); for (let y = 64; y < 125; y += 7) { BR(c, 99, y, 122, 2, '#7d5232'); BR(c, 99, y + 3, 122, 1, '#573419'); } for (let i = 0; i < 120; i++) BR(c, 100 + r() * 120, 63 + r() * 61, r() < .3 ? 2 : 1, 1, r() < .5 ? '#4a2c18' : '#8f6240'); [[92, 54], [224, 54], [92, 127], [224, 127]].forEach(p => { BR(c, p[0] - 1, p[1] - 2, 7, 8, K); BR(c, p[0], p[1] - 1, 5, 6, '#d89c60'); BR(c, p[0], p[1] - 1, 5, 1, '#ffd8a0'); });
}
function vegDraw(v) {
  const x = v.x, y = v.y, big = 1; ART.put(spr('bed'), x, y + 7); if (v.hp <= 0) { ART.put(spr('bed'), x, y + 5, .8); PP.rect(x - 3, y + 1, 1, 4, '#8a9a4a'); PP.rect(x + 1, y + 2, 4, 1, '#8a9a4a'); return; }
  const k = v.hp / v.max, sh = v.bite > 0 ? Math.sin(clock * 60) * 1.4 : 0, sw = Math.sin(clock * 2 + x) * .03; ART.put(spr(v.k), x + sh, y - 6, 1, { rot: sw, sy: 1 + Math.sin(clock * 3 + x) * .02, sx: v.bite > 0 ? 1.08 : 1, flash: v.bite > .22 });
  /* bite marks get bigger as it is eaten */ const n = Math.floor((1 - k) * 4.01); for (let i = 0; i < n; i++) { const p = [[-7, 1], [7, -1], [-5, -5], [5, 6]][i]; el(g, x + p[0] + sh, y + p[1], 3, 2, '#6b4326'); }
  if (k < 1) { PP.rect(x - 10, y + 12, 20, 4, K); PP.rect(x - 9, y + 13, 18, 2, '#4a3a3a'); PP.rect(x - 9, y + 13, 18 * k, 2, k > .5 ? '#7ae05a' : k > .25 ? '#ffd23f' : '#ff5a4a'); }
}
function pestDraw(e) {
  const d = PEST[e.k], f = e.dir || 1, fl = f < 0, fz = e.flash > 0, fr = Math.floor(e.t * (e.k === 'beetle' || e.k === 'crow' ? 12 : 4)) % 2, x = e.x, y = e.y;
  if (e.k === 'mole' && e.warn > 0) { const k = 1 - e.warn / (1.3 + P.trap * .8), j = Math.sin(clock * 40) * .8; ART.shade(x, y + 4, 10, 3); oe(g, x + j, y + 2 - k * 2, 5 + k * 5, 2 + k * 2, '#7a4e2c', '#3a2414'); el(g, x - 2 + j, y + 1 - k * 2, 3 + k * 2, 1, '#96643c'); PP.text('!', x + .5, y - 14 + Math.sin(clock * 12), { a: 'c', c: '#ff5a4a', sh: K }); return; }
  if (e.k === 'crow') { ART.shade(x, y + 14, 8, 2, .2); ART.put(spr('crow', fr), x, y - 4 + Math.sin(e.t * 8) * 1.5, 1, { flip: fl, flash: fz }); }
  else if (e.k === 'caterpillar') { for (let s = 0; s < 6; s++) { const X = x + (-24 + s * 8) * f, Y = y - 2 + Math.sin(e.t * 6 + s) * 2; ART.shade(X, y + 7, 7, 2, .22); ART.put(spr('seg', s % 2), X, Y, 1, { flash: fz }); } ART.put(spr('cathead'), x + 25 * f, y - 5 + Math.sin(e.t * 6 + 6) * 2, 1, { flip: fl, flash: fz }); }
  else { ART.shade(x, y + d.r + 1, d.r + 5, 2); const h = { slug: 2, snail: 3, beetle: 1, mole: 4 }[e.k]; ART.put(spr(e.k, fr), x, y - h + (e.k === 'mole' ? Math.sin(e.t * 5) : 0), 1, { flip: fl, flash: fz, sx: e.k === 'slug' ? 1 + Math.sin(e.t * 8) * .06 : 1 }); }
  if (e.max > 3 && e.hp < e.max) { const w = d.boss ? 40 : 16, Y = y - d.r - (d.boss ? 16 : 15); PP.rect(x - w / 2 - 1, Y - 1, w + 2, 4, K); PP.rect(x - w / 2, Y, w, 2, '#5a2a2a'); PP.rect(x - w / 2, Y, w * Math.max(0, e.hp / e.max), 2, '#ff6a5a'); }
}
function gnomeDraw(x, y, f, walk, me) {
  const mv = me ? PP.time - (me.wt || 0) < .1 : 1, fr = walk && mv ? 1 + Math.floor(walk * 9) % 2 : 0, b = fr ? Math.abs(Math.sin(walk * 14)) * 1.6 : Math.sin(clock * 3) * .4, a = me && me.aim !== undefined ? me.aim : f > 0 ? 0 : Math.PI, k = me && me.kick > 0 ? me.kick * 20 : 0, back = Math.cos(a) < 0; if (me && me.aim !== undefined && me.kick > -.6) f = back ? -1 : 1;
  ART.shade(x, y + 6, 9, 3, .3); ART.put(spr('gnome', fr), x, y - 11 - b, 1, { flip: f < 0, rot: fr ? Math.sin(walk * 14) * .05 : 0 }); g.save(); g.translate(x + 5 * f - Math.cos(a) * k, y - 3 - b - Math.sin(a) * k); g.rotate(a); if (back) g.scale(1, -1); ART.put(spr('gun'), 4, 0); g.restore(); oe(g, x + 4 * f, y - 2 - b, 2, 2, '#ffd4ac');
}
/* the day goes by: morning, golden evening, then moonlight for the last waves */
function mood() { const w = state === 'menu' ? 1 : wave; if (w >= 11) { PP.rect(0, 0, W, H, 'rgba(26,30,96,.34)'); g.globalCompositeOperation = 'lighter'; ART.glow(P.x, P.y - 4, 60, '#ffd88a', .3); ART.glow(28, 48, 34, '#ffcf6a', .4); flies.forEach(f => ART.glow(f.x + Math.sin(clock + f.p) * 9, f.y + Math.cos(clock * .8 + f.p * 2) * 7, 6, '#d8ff7a', .5 + Math.sin(clock * 3 + f.p) * .4)); g.globalCompositeOperation = 'source-over'; } else if (w >= 8) PP.rect(0, 0, W, H, 'rgba(255,120,40,.13)'); }
function lawn() { ART.bg('garden', garden); PP.rect(276 + Math.sin(clock) * 4, 146, 7, 1, '#c8f0ff'); PP.rect(290 - Math.sin(clock * 1.3) * 4, 152, 5, 1, '#c8f0ff'); for (let i = 0; i < 3; i++) { const k = (clock * .35 + i / 3) % 1; g.globalAlpha = .45 * (1 - k); el(g, 44 + Math.sin(k * 5) * 3, 21 - k * 16, 2 + k * 3, 2 + k * 2, '#ffffff'); g.globalAlpha = 1; } }
const flutter = () => bflies.forEach(b => { const x = b.x + Math.sin(clock * .5 + b.a) * 34, y = b.y + Math.sin(clock * .9 + b.a * 2) * 16, w = Math.abs(Math.sin(clock * 12 + b.a)) * 3 + .5; el(g, x - w, y, w, 2, b.c); el(g, x + w, y, w, 2, b.c); PP.rect(x - .5, y - 2, 1, 5, K); });
function render() { ART.pace(); PP.pad(state === 'play' && !ended && !cards && {});
  if (state === 'menu') return menu();
  if (P.walk !== P.lw) { P.lw = P.walk; P.wt = PP.time; } const dt = 1 / 60; P.kick = (P.kick === undefined ? -1 : P.kick) - dt; if (wave !== lastW) { lastW = wave; newT = 2; } newT -= dt;
  lawn();
  const items = [...veg.map(v => ({ y: v.y + 7, d: () => vegDraw(v) })), ...pests.map(e => ({ y: e.y + (PEST[e.k].fly ? 40 : 0), d: () => pestDraw(e) })), { y: P.y + 5, d: () => gnomeDraw(P.x, P.y, P.face, P.walk, P) }, ...sprinklers.map(s => ({ y: s.y + 3, d: () => { ART.shade(s.x, s.y + 4, 8, 2); ART.put(spr('sprink'), s.x, s.y - 4, 1, { sx: 1 + (s.t > .8 ? .12 : 0) }); for (let i = 0; i < 6; i++) { const k = (clock * 1.4 + i / 6) % 1, d = i % 2 ? 1 : -1; PP.rect(s.x + d * k * 13, s.y - 12 - Math.sin(k * 3.14) * 7, 1.4, 1.4, '#a8e8ff'); } } }))];
  items.sort((a, b) => a.y - b.y).forEach(o => o.d());
  ghosts.forEach(o => { o.t += dt * 2.6; const k = o.t; ART.put(o.k === 'caterpillar' ? spr('cathead') : spr(o.k, 0), o.x, o.y - 4 - k * 16, 1 + k * .3, { a: Math.max(0, 1 - k), flip: o.d < 0, sy: Math.max(.2, 1 - k * .5), flash: k < .2 }); }); ghosts = ghosts.filter(o => o.t < 1);
  for (const s of shots) { const a = Math.atan2(s.vy, s.vx); PP.rect(s.x - Math.cos(a) * 9, s.y - Math.sin(a) * 9, 1.4, 1.4, '#a8e8ff'); PP.rect(s.x - Math.cos(a) * 6, s.y - Math.sin(a) * 6, 2, 2, '#7ad4ff'); ART.put(spr('drop'), s.x, s.y, P.dmg > 1 ? 1.25 : 1, { rot: a }); }
  rings.forEach(r => { r[2] += dt * 4; g.strokeStyle = 'rgba(190,240,255,' + Math.max(0, 1 - r[2]) + ')'; g.lineWidth = 1.5; g.beginPath(); g.arc(r[0], r[1], 2 + r[2] * r[3], 0, 7); g.stroke(); }); rings = rings.filter(r => r[2] < 1);
  if (!cards && !ended) { g.save(); g.strokeStyle = 'rgba(220,246,255,.4)'; g.lineWidth = 1; g.setLineDash([4, 5]); g.lineDashOffset = -clock * 6; g.beginPath(); g.arc(P.x, P.y, P.range, 0, 6.29); g.stroke(); g.restore(); }
  flutter(); if (wave < 11) { LIVE.air('clouds'); LIVE.air('petals'); } mood(); PP.drawParts();
  // HUD
  PP.rect(0, 0, W, TOP + 1, K); PP.rect(0, 0, W, TOP, '#6a4226'); PP.rect(0, 0, W, 1, '#a8744a'); PP.rect(0, TOP - 1, W, 1, '#4a2c18');
  PP.text('WAVE ' + wave + '/12', 4, 3, { c: '#ffe066', sh: K }); const tot = 6 + wave * 3, left = spawnQ.length + pests.length; PP.rect(72, 3, 52, 6, K); PP.rect(73, 4, 50, 4, '#3a2414'); PP.rect(73, 4, 50 * Math.max(0, Math.min(1, 1 - left / Math.max(tot, left))), 4, '#7ae05a'); PP.rect(73, 4, 50 * Math.max(0, Math.min(1, 1 - left / Math.max(tot, left))), 1, '#d0ffb0');
  PP.text('SQUISHED ' + squished, 132, 3, { c: '#fff', sh: K }); veg.forEach((v, i) => ART.put(spr(v.k), 226 + i * 12, 5, .36, { a: v.hp > 0 ? 1 : .25 }));
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#8ad46a' })) { state = 'menu'; return; }
  if (newT > 0 && !cards && !ended) { const k = Math.min(1, (2 - newT) * 5), o = newT < .3 ? newT / .3 : 1; g.globalAlpha = o; const w = 112 * k; PP.box(160 - w / 2, 14, Math.max(4, w), 21, 'rgba(26,26,42,.9)', '#ffe066'); if (k === 1) PP.text(wave === 12 ? 'LAST WAVE!' : 'WAVE ' + wave, 160, 18, { a: 'c', s: 2, c: '#ffe066', sh: K }); g.globalAlpha = 1; PP.parts = PP.parts.filter(p => !(p.txt && /^WAVE/.test(p.txt))); }
  if (msgT > 0 && wave === 1 && !cards) { ART.panel(30, 150, 260, 24); PP.text(PP.isTouch ? 'USE THE PAD OR HOLD THE SCREEN TO WALK' : 'WALK WITH THE ARROWS OR HOLD THE SCREEN', 160, 154, { a: 'c', c: K }); PP.text('YOUR GNOME SQUIRTS PESTS BY HIMSELF', 160, 164, { a: 'c', c: '#2f7a34' }); }
  if (cards) {
    PP.rect(0, TOP, W, H - TOP, 'rgba(14,24,30,.72)');
    PP.text('WAVE ' + wave + ' CLEARED!', 160, 20, { a: 'c', s: 2, c: '#ffe066', sh: K }); PP.text('PICK AN UPGRADE', 160, 38, { a: 'c', c: '#fff', sh: K });
    const CC = ['#8ad4ff', '#ffc22b', '#ff9ac8'];
    cards.forEach((c, i) => { const x = 14 + i * 100, b = Math.sin(clock * 3 + i) * 1; if (PP.button('', x, 50, 92, 96, { fill: '#fff8e4', hover: '#ffffff' })) { pickCard(i); return; }
      PP.rect(x + 2, 52, 88, 15, CC[i]); PP.text(c.n, x + 46, 56, { a: 'c', c: K }); oe(g, x + 46, 92 , 20, 18, ART.mix(CC[i], '#ffffff', .55), CC[i]); cardIcon(c.id, x + 46, 92 + b); const l = PP.wrap(c.d, 84); l.forEach((t, k) => PP.text(t, x + 46, 119 + k * 9, { a: 'c', c: '#5a4030' })); });
    if (!cards) return;
    PP.text('VEG REGROW A LITTLE BETWEEN WAVES', 160, 158, { a: 'c', c: '#c8ffb0', sh: K });
  }
  if (ended && endT > .6) {
    const win = ended === 'win'; PP.rect(0, TOP, W, H - TOP, 'rgba(14,24,30,.5)'); ART.panel(60, 32, 200, 112); PP.rect(62, 34, 196, 22, win ? '#8ae06a' : '#ff9a8a');
    PP.text(win ? 'HARVEST SAVED!' : 'THE PESTS ATE IT ALL', 160, win ? 38 : 41, { a: 'c', s: win ? 2 : 1.25, c: K });
    if (win) { const st = aliveVeg().length >= 5 ? 3 : aliveVeg().length >= 3 ? 2 : 1; for (let i = 0; i < 3; i++) { const k = Math.min(1, Math.max(0, (endT - .8 - i * .3) * 5)); ART.star(128 + i * 32, 74, i < st && k > 0, i < st && k > 0 ? 1 + (1 - k) * .8 : 1); } }
    else { PP.text('YOU REACHED WAVE ' + wave, 160, 64, { a: 'c', s: 1.5, c: '#c8402c' }); ['slug', 'snail', 'beetle'].forEach((k, i) => ART.put(spr(k, Math.floor(clock * 4) % 2), 126 + i * 34, 86, 1)); }
    PP.text('SQUISHED ' + squished + '   BEST WAVE ' + S.best, 160, 100, { a: 'c', c: '#5a4030' });
    if (PP.button('PLAY AGAIN', 76, 116, 80, 20, { fill: '#8ae06a' })) start();
    if (PP.button('MENU', 164, 116, 80, 20, { fill: '#8ad4ff' })) state = 'menu';
  }
}
function cardIcon(id, x, y) {
  const A = ART.put, D = (a, b, k = 1.4, r = 0) => A(spr('drop'), x + a, y + b, k, { rot: r });
  if (id === 'sprink') return A(spr('sprink'), x, y, 1.5); if (id === 'grow') return A(spr('carrot'), x, y - 1, 1);
  if (id === 'speed') return A(art('gg-boot', 26, 24, c => { oe(c, 10, 8, 5, 7, '#a8643a'); oe(c, 14, 17, 9, 4, '#a8643a'); BR(c, 6, 12, 8, 6, '#a8643a'); BR(c, 4, 20, 20, 2, '#5a3420'); BR(c, 5, 2, 11, 3, '#ffd23f'); BR(c, 8, 8, 2, 6, '#d8945a'); }), x + 2, y, 1.1, { rot: Math.sin(clock * 8) * .1 });
  if (id === 'fence') return A(art('gg-trap', 28, 24, c => { oe(c, 14, 17, 12, 5, '#7a4e2c', '#3a2414'); el(c, 14, 15, 8, 2, '#3a2414'); for (let i = 0; i < 5; i++) { tri(c, [[2 + i * 5, 15], [6 + i * 5, 3], [10 + i * 5, 15]], K); tri(c, [[4 + i * 5, 14], [6 + i * 5, 6], [8 + i * 5, 14]], '#e8eef8'); }; BR(c, 3, 13, 23, 2, '#8a94a8'); }), x, y, 1.1);
  A(spr('gun'), x - 6, y + 2, 1.1); if (id === 'multi') { D(13, -5); D(13, 7); } else if (id === 'dmg') D(14, 1, 2.2); else if (id === 'range') { D(9, 0, 1); D(15, -1, 1.1); D(22, -1, 1.2); } else if (id === 'pierce') { PP.rect(x + 7, y - 2, 19, 4, '#1c6ab0'); PP.rect(x + 7, y - 1, 18, 2, '#c8f4ff'); } else if (id === 'splash') { D(13, 0); [[18, -8], [22, 0], [18, 8], [10, -10]].forEach(p => PP.rect(x + p[0], y + p[1], 2.5, 2.5, '#4ac0ff')); } else { D(11, 0, 1.2); D(18, 0, 1.2); for (let i = 0; i < 3; i++) PP.rect(x - 24, y - 4 + i * 4, 6, 1, '#fff'); }
}
function menu() {
  clock += 1 / 60; if (!P) P = { range: 0, x: 160, y: 100, trap: 0 }; lawn();
  [[118, 'carrot'], [160, 'cabbage'], [202, 'pumpkin']].forEach(([x, k], i) => { vegDraw({ x, y: 108, k, hp: 6, max: 6, bite: 0 }); });
  const gx = 160 + Math.sin(clock * .7) * 62; pestDraw({ k: 'slug', x: 40 + (clock * 12) % 46, y: 112, dir: 1, t: clock, max: 2, hp: 2 }); pestDraw({ k: 'snail', x: 280 - (clock * 8) % 36, y: 104, dir: -1, t: clock, max: 2, hp: 2 }); pestDraw({ k: 'crow', x: 330 - (clock * 26) % 360, y: 58 + Math.sin(clock) * 6, dir: -1, t: clock, max: 2, hp: 2 }); pestDraw({ k: 'beetle', x: (clock * 30) % 360 - 20, y: 152, dir: 1, t: clock, max: 2, hp: 2 }); gnomeDraw(gx, 142, Math.cos(clock * .7) > 0 ? 1 : -1, clock);
  flutter(); ART.title(['GNOME GUARD'], 24, ['#ff6a5a'], clock, 4);
  if (PP.button('PLAY', 118, 64, 84, 24, { fill: '#8ae06a' }) || PP.hit('Space', 'Enter')) return start();
  const t = 'BEST WAVE ' + S.best + (S.wins ? '   HARVESTS ' + S.wins : ''); PP.box(160 - PP.tw(t) / 2 - 6, 162, PP.tw(t) + 12, 14, '#fff8e4', K); PP.text(t, 160, 165, { a: 'c', c: K });
}
PP.loop(update, render);
