/* Cannon Cove - an original Pixel Pocket game */
const W = 320, H = 180, SEA = 134, CX = 34, CY = 104, GR = 120, COVE = 74;
PP.screen(W, H, '#7ac8f0');
const g = PP.x, K = '#000';
let S = PP.load('cannon-cove', { stars: [] });
const save = () => PP.save('cannon-cove', S);
const SHIP = {
  sloop: { hp: 1, sp: 13, w: 26, h: 7, mast: 22, sail: '#f4ecd8', hull: '#8a5a32' },
  brig: { hp: 2, sp: 9.5, w: 36, h: 9, mast: 28, sail: '#f4ecd8', hull: '#6a4022' },
  galleon: { hp: 3, sp: 6.5, w: 48, h: 11, mast: 34, sail: '#e8d8b0', hull: '#5a3018' },
  raft: { hp: 1, sp: 17, w: 18, h: 4, mast: 12, sail: '#d8c890', hull: '#a87a4a', zig: 1 },
};
// [type, spawn time]; wind; barrels
const LV = [
  { n: 'CALM WATERS', wind: 0, s: [['sloop', 0], ['sloop', 7], ['sloop', 14]], bar: 0 },
  { n: 'A BIGGER BOAT', wind: 0, s: [['sloop', 0], ['brig', 5], ['sloop', 13], ['brig', 18]], bar: 1 },
  { n: 'HEADWIND', wind: -14, s: [['brig', 0], ['sloop', 6], ['sloop', 11], ['brig', 17]], bar: 1 },
  { n: 'THE GALLEON', wind: 8, s: [['galleon', 0], ['sloop', 8], ['brig', 14], ['sloop', 20]], bar: 1 },
  { n: 'RAFT RAIDERS', wind: -6, s: [['raft', 0], ['raft', 4], ['brig', 8], ['raft', 13], ['raft', 17]], bar: 2 },
  { n: 'TAILWIND', wind: 18, s: [['brig', 0], ['galleon', 5], ['sloop', 12], ['brig', 16], ['sloop', 22]], bar: 2 },
  { n: 'SQUALL', wind: -20, s: [['sloop', 0], ['brig', 4], ['raft', 9], ['galleon', 12], ['raft', 19], ['sloop', 23]], bar: 2, rain: 1 },
  { n: 'THE FLEET', wind: 10, s: [['galleon', 0], ['brig', 3], ['brig', 9], ['sloop', 14], ['galleon', 19], ['raft', 25]], bar: 2 },
  { n: 'GUSTY GAP', wind: 'gust', s: [['brig', 0], ['raft', 5], ['sloop', 8], ['galleon', 12], ['brig', 18], ['raft', 22], ['sloop', 26]], bar: 3 },
  { n: 'GRAND ARMADA', wind: 'gust', s: [['galleon', 0], ['brig', 4], ['raft', 8], ['galleon', 12], ['sloop', 16], ['brig', 20], ['raft', 24], ['galleon', 28]], bar: 3, sunset: 1 },
];
LV.forEach(l => { l.ammo = Math.ceil(l.s.reduce((a, [k]) => a + SHIP[k].hp, 0) * 1.6) + 2; });
let state = 'menu', L, li = 0, ships, balls, barrels, ammo, ang, pow, reload, t, queue, harbour, sunk, ended, endT, wind, drag = null, clock = 0, BOT = null, clouds = [];
for (let i = 0; i < 6; i++) clouds.push({ x: Math.random() * W, y: 12 + Math.random() * 40, w: 20 + Math.random() * 26 });
function start(i) {
  li = i; L = LV[i]; ships = []; balls = []; barrels = []; ammo = L.ammo; ang = -.6; pow = .6; reload = 0; t = 0; harbour = 3; sunk = 0; ended = 0; endT = 0;
  queue = L.s.map(([k, at]) => ({ k, at })); wind = L.wind === 'gust' ? 0 : L.wind;
  for (let b = 0; b < L.bar; b++) barrels.push({ x: 150 + b * 50 + Math.random() * 20, y: SEA, t: Math.random() * 6, vx: -2 - Math.random() * 2 });
  state = 'play'; PP.parts.length = 0; PP.sfx('click');
}
function windAt(tt) { return L.wind === 'gust' ? Math.sin(tt * .35) * 22 + Math.sin(tt * .9) * 6 : L.wind; }
function shipBoxes(s) {
  const d = SHIP[s.k], bob = Math.sin(s.t * 2) * 1;
  return [{ x: s.x - d.w / 2, y: SEA - d.h + bob, w: d.w, h: d.h + 2 }, { x: s.x - d.w * .3, y: SEA - d.h - d.mast + bob, w: d.w * .6, h: d.mast - 2 }];
}
function fire() {
  if (reload > 0 || ammo <= 0 || ended) return;
  const v = 90 + pow * 150;
  balls.push({ x: CX + Math.cos(ang) * 12, y: CY + Math.sin(ang) * 12, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v });
  ammo--; reload = .9; PP.sfx('boom'); PP.shake(3);
  PP.burst(CX + Math.cos(ang) * 14, CY + Math.sin(ang) * 14, 8, ['#fff', '#d8d8d8', '#ffb84a'], 40, .5, -20);
}
function stepBall(b, dt, w) { b.vx += w * dt; b.vy += GR * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
const MUS_G = PP.genSong('cannon-cove', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt;
  for (const c of clouds) { c.x += (4 + (state === 'play' ? windAt(t) * .3 : 0)) * dt; if (c.x > W + 30) c.x = -40; if (c.x < -50) c.x = W + 20; }
  if (state !== 'play') return;
  if (ended) { endT += dt; return; }
  t += dt; wind = windAt(t); reload = Math.max(0, reload - dt);
  // aim input
  if (BOT) BOT(dt);
  else {
    if (PP.down('ArrowUp', 'KeyW')) ang = Math.max(-1.45, ang - 1.2 * dt);
    if (PP.down('ArrowDown', 'KeyS')) ang = Math.min(.15, ang + 1.2 * dt);
    if (PP.down('ArrowRight', 'KeyD')) pow = Math.min(1, pow + .7 * dt);
    if (PP.down('ArrowLeft', 'KeyA')) pow = Math.max(0, pow - .7 * dt);
    if (PP.hit('Space', 'Enter')) fire();
    const p = PP.ptr;
    if (p.hit && p.y > 14) drag = { x: p.x, y: p.y };
    if (drag && p.down) {
      const dx = drag.x - p.x, dy = drag.y - p.y, d = Math.hypot(dx, dy);
      if (d > 4) { ang = Math.max(-1.45, Math.min(.15, Math.atan2(dy, dx))); pow = Math.min(1, Math.max(0, (d - 4) / 70)); }
    }
    if (drag && !p.down) { const moved = Math.hypot(drag.x - p.x, drag.y - p.y); drag = null; if (moved > 6) fire(); }
  }
  // spawns
  while (queue.length && queue[0].at <= t) { const q = queue.shift(), d = SHIP[q.k]; ships.push({ k: q.k, x: W + d.w, hp: d.hp, t: Math.random() * 6, hitT: 0, sink: 0, zig: 0 }); }
  if (!queue.length && !ships.length) end('win');
  for (const s of ships) {
    s.t += dt; s.hitT = Math.max(0, s.hitT - dt);
    const d = SHIP[s.k];
    if (s.sink) { s.sink += dt; continue; }
    s.x -= d.sp * dt * (d.zig ? 1 + Math.sin(s.t * 1.5) * .6 : 1);
    if (s.x < COVE) { s.sink = .001; s.lost = 1; harbour--; PP.sfx('hit'); PP.shake(6); PP.floatText('THEY GOT IN!', 80, 90, '#ff6a6a'); if (harbour <= 0) end('lose'); }
  }
  ships = ships.filter(s => !s.sink || s.sink < 2.2);
  for (const b of barrels) { b.t += dt; b.x += b.vx * dt; if (b.x < COVE) b.x = W + 10; }
  for (const b of balls) {
    stepBall(b, dt, wind);
    for (const s of ships) { if (s.sink || b.done) continue;
      if (shipBoxes(s).some(r => b.x > r.x && b.x < r.x + r.w && b.y > r.y && b.y < r.y + r.h)) {
        b.done = 1; s.hp--; s.hitT = .3; PP.sfx('hit'); PP.burst(b.x, b.y, 10, ['#8a5a32', '#ffb84a', '#fff'], 50, .6, 60);
        if (s.hp <= 0) { s.sink = .001; sunk++; PP.sfx('pop'); PP.floatText('SUNK!', s.x, SEA - 40, '#ffe066'); }
      } }
    for (const r of barrels) if (!b.done && Math.hypot(b.x - r.x, b.y - (r.y - 3)) < 7) { b.done = 1; r.x = W + 60 + Math.random() * 60; ammo += 3; PP.sfx('coin'); PP.floatText('+3 SHOT', b.x, b.y - 10, '#ffe066'); PP.burst(b.x, b.y, 8, ['#c8904a', '#ffe066'], 40, .5, 60); }
    if (!b.done && b.y > SEA + 2) { b.done = 1; PP.burst(b.x, SEA, 10, ['#e0f8ff', '#8ad8ff', '#fff'], 45, .6, 90); PP.sfx('pop'); }
    if (b.x > W + 40 || b.x < -20) b.done = 1;
  }
  balls = balls.filter(b => !b.done);
  if (!ended && ammo <= 0 && !balls.length && ships.some(s => !s.sink) ) end('lose');
}
function stars() { const left = ammo / L.ammo; return harbour < 3 ? 1 : left >= .45 ? 3 : left >= .25 ? 2 : 1; }
function end(r) {
  ended = r; endT = 0;
  if (r === 'win') { const st = stars(); S.stars[li] = Math.max(S.stars[li] || 0, st); save(); PP.sfx('win'); } else PP.sfx('lose');
}
// ---------- drawing ----------
function sky() {
  const sun = L && L.sunset, rain = L && L.rain;
  const bands = sun ? ['#ffb06a', '#ffc07a', '#ffd08a', '#ffe0a0'] : rain ? ['#6a7a8a', '#7a8a9a', '#8a9aaa', '#9aaabb'] : ['#5ab8f0', '#6ac0f0', '#7ac8f0', '#8ad0f4'];
  for (let i = 0; i < 4; i++) PP.rect(0, i * 34, W, 34, bands[i]);
  if (!rain) { PP.rect(250, 22, 16, 16, sun ? '#ff7a3a' : '#fff2a0'); PP.rect(248, 24, 20, 12, sun ? '#ff7a3a' : '#fff2a0'); PP.rect(252, 20, 12, 20, sun ? '#ff7a3a' : '#fff2a0'); }
  for (const c of clouds) { const cc = rain ? '#5a6a7a' : '#fff'; PP.rect(c.x, c.y, c.w, 6, cc); PP.rect(c.x + 4, c.y - 4, c.w * .5, 5, cc); PP.rect(c.x + c.w * .45, c.y - 2, c.w * .35, 3, cc); }
  // far island
  PP.rect(200, SEA - 8, 50, 8, sun ? '#a86a5a' : '#6aa0b0'); PP.rect(212, SEA - 13, 22, 6, sun ? '#a86a5a' : '#6aa0b0');
}
function sea() {
  const sun = L && L.sunset;
  PP.rect(0, SEA, W, H - SEA, sun ? '#3a6a9a' : '#2a7ac0');
  PP.rect(0, SEA + 14, W, H - SEA, sun ? '#2a5a8a' : '#2268a8');
  PP.rect(0, SEA + 30, W, H - SEA, sun ? '#224a78' : '#1a5890');
  for (let i = 0; i < 26; i++) { const x = ((i * 47 + clock * 8 * (i % 2 ? 1 : -1)) % (W + 20) + W + 20) % (W + 20) - 10, y = SEA + 3 + (i * 7) % 40; PP.rect(x, y, 6 + (i % 3) * 2, 1, 'rgba(255,255,255,.35)'); }
  PP.rect(0, SEA - 1, W, 2, '#bfe8ff');
}
function cliff() {
  PP.rect(0, 112, 64, H - 112, '#8a7a5a'); PP.rect(0, 112, 64, 4, '#6aa04a'); PP.rect(60, 118, 10, H, '#7a6a4a'); PP.rect(66, 128, 10, H, '#6a5a3a');
  for (let i = 0; i < 8; i++) PP.rect(4 + i * 7, 124 + (i * 11) % 30, 4, 2, '#6a5a3a');
  // fort
  PP.rect(6, 92, 44, 20, '#b0a088'); for (let x = 6; x < 50; x += 8) PP.rect(x, 88, 5, 4, '#b0a088');
  PP.rect(10, 98, 6, 8, '#5a4a3a'); PP.rect(8, 70, 2, 22, '#6a4a2a');
  const wf = Math.sign(wind || .01), wl = 6 + Math.min(10, Math.abs(wind) * .5);
  PP.rect(wf > 0 ? 10 : 10 - wl, 70 + Math.sin(clock * 6), wl, 5, '#e83a3a'); PP.rect(wf > 0 ? 10 : 10 - wl, 72 + Math.sin(clock * 6), wl, 1, '#fff');
  // cove dock
  PP.rect(COVE - 6, SEA - 3, 18, 3, '#a87a4a'); PP.rect(COVE - 4, SEA, 2, 8, '#7a5a32'); PP.rect(COVE + 8, SEA, 2, 8, '#7a5a32');
}
function cannon() {
  PP.rect(CX - 9, CY + 2, 18, 6, '#5a3a22'); PP.rect(CX - 7, CY + 6, 5, 5, '#3a2a1a'); PP.rect(CX + 3, CY + 6, 5, 5, '#3a2a1a');
  const r = reload > 0 ? -reload * 3 : 0;
  for (let i = 0; i < 15; i++) { const x = CX + Math.cos(ang) * (i + r), y = CY + Math.sin(ang) * (i + r), s = i > 12 ? 5 : 4; PP.rect(x - s / 2, y - s / 2, s, s, i > 12 ? '#2a2a2a' : '#3a3a42'); }
}
function shipDraw(s) {
  const d = SHIP[s.k], bob = Math.sin(s.t * 2) * 1, sinkY = s.sink ? s.sink * 14 : 0, tilt = s.sink ? s.sink * .25 : 0;
  g.save(); g.translate(Math.round(s.x), Math.round(SEA + bob + sinkY)); g.rotate(s.lost ? 0 : tilt);
  if (s.lost) g.globalAlpha = Math.max(0, 1 - s.sink);
  const hw = d.w / 2, fl = s.hitT > 0 && Math.floor(s.hitT * 20) % 2;
  // hull
  PP.rect(-hw, -d.h, d.w, d.h, fl ? '#fff' : d.hull); PP.rect(-hw + 3, 0, d.w - 6, 2, fl ? '#fff' : d.hull);
  PP.rect(-hw, -d.h, d.w, 2, '#c89a5a'); PP.rect(-hw - 4, -d.h, 5, 3, d.hull);
  if (d.h > 6) for (let x = -hw + 5; x < hw - 4; x += 7) PP.rect(x, -d.h + 4, 3, 2, '#2a1a10');
  // masts and sails
  const masts = s.k === 'galleon' ? [-12, 6] : s.k === 'brig' ? [-6, 8] : [0];
  for (const mx of masts) {
    PP.rect(mx, -d.h - d.mast, 2, d.mast, '#4a2a1a');
    const sw = s.k === 'raft' ? 10 : d.w * .32, sh = d.mast * .7;
    PP.rect(mx - sw / 2 + 1, -d.h - d.mast + 3, sw, sh, fl ? '#fff' : d.sail); PP.rect(mx - sw / 2 + 1, -d.h - d.mast + 3 + sh * .5, sw, 2, s.k === 'galleon' ? '#c83a3a' : '#8a6a4a');
  }
  PP.rect(masts[0], -d.h - d.mast - 4, 7, 4, s.k === 'galleon' ? '#c83a3a' : '#2a2a2a'); PP.rect(masts[0] + 2, -d.h - d.mast - 3, 2, 2, '#fff');
  g.restore(); g.globalAlpha = 1;
  if (!s.sink && d.hp > 1) for (let i = 0; i < d.hp; i++) PP.rect(s.x - d.hp * 3 + i * 6, SEA - d.h - d.mast - 12, 4, 3, i < s.hp ? '#ff5a4a' : '#3a3a3a');
}
function barrelDraw(b) { const y = b.y + Math.sin(b.t * 3) * 1.2; PP.rect(b.x - 4, y - 7, 8, 8, '#a87a4a'); PP.rect(b.x - 4, y - 5, 8, 1, '#5a3a22'); PP.rect(b.x - 4, y - 2, 8, 1, '#5a3a22'); PP.rect(b.x - 1, y - 10, 2, 3, '#ffe066'); }
function aimGuide() {
  const v = 90 + pow * 150, b = { x: CX + Math.cos(ang) * 12, y: CY + Math.sin(ang) * 12, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v };
  for (let i = 0; i < 9; i++) { for (let k = 0; k < 4; k++) stepBall(b, 1 / 60, 0); if (i > 1) PP.rect(b.x - 1, b.y - 1, 2, 2, 'rgba(255,255,255,' + (0.8 - i * .08) + ')'); }
}
function render() { PP.pad(state === 'play' && !ended && { move: 'AIM', b: [['FIRE', 'Space']] });
  if (state === 'menu' || state === 'levels') return menu();
  sky(); sea(); cliff();
  for (const b of barrels) barrelDraw(b);
  for (const s of ships) shipDraw(s);
  cannon();
  if (!ended) aimGuide();
  for (const b of balls) { PP.rect(b.x - 2, b.y - 2, 4, 4, '#1a1a1a'); PP.rect(b.x - 1, b.y - 1, 1, 1, '#8a8a8a'); }
  if (L.rain) { g.fillStyle = 'rgba(200,220,255,.5)'; for (let i = 0; i < 60; i++) { const x = (i * 53 + clock * 140 + wind * clock) % W, y = (i * 31 + clock * 220) % H; g.fillRect(x, y, 1, 4); } }
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, 13, 'rgba(10,30,60,.8)');
  PP.text(L.n, 3, 3, { c: '#ffe066' });
  PP.text('SHOT ' + ammo, 110, 3, { c: ammo <= 3 ? '#ff8a6a' : '#fff' });
  let hs = ''; for (let i = 0; i < 3; i++) hs += i < harbour ? '★' : '-'; PP.text('COVE ' + hs, 160, 3, { c: '#8ad8ff' });
  const wa = Math.round(wind); PP.text('WIND ' + (wa > 0 ? '>' : wa < 0 ? '<' : '') + Math.abs(wa), 232, 3, { c: '#c8e8ff' });
  if (PP.button('II', W - 20, 0, 20, 13, { fill: '#2a4a6a' })) { state = 'levels'; return; }
  // power bar
  PP.rect(4, 16, 42, 5, 'rgba(0,0,0,.4)'); PP.rect(5, 17, 40 * pow, 3, pow > .8 ? '#ff6a4a' : '#ffd23f');
  if (t < 5 && li === 0) { PP.box(70, 150, 220, 24, 'rgba(10,30,60,.9)', '#ffe066'); PP.text('DRAG BACK AND LET GO TO FIRE', 180, 154, { a: 'c', c: '#fff' }); PP.text('OR ARROWS TO AIM, SPACE TO FIRE', 180, 164, { a: 'c', c: '#8ad8ff' }); }
  if (ended && endT > .8) {
    PP.box(60, 36, 200, 100, 'rgba(10,30,60,.94)', ended === 'win' ? '#7ad05a' : '#ff6a6a');
    PP.text(ended === 'win' ? 'COVE DEFENDED!' : harbour <= 0 ? 'THE PIRATES LANDED' : 'OUT OF SHOT', 160, 46, { a: 'c', s: 2, c: '#fff', sh: K });
    if (ended === 'win') { const st = stars(); for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 66, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a5a', sh: K }); }
    PP.text('SHIPS SUNK ' + sunk + '   SHOT LEFT ' + ammo, 160, 88, { a: 'c', c: '#c8e8ff' });
    const nx = ended === 'win' && li < LV.length - 1;
    if (PP.button(nx ? 'NEXT' : 'RETRY', 72, 106, 84, 20, { fill: '#3a9a4a' })) start(nx ? li + 1 : li);
    if (PP.button('LEVELS', 164, 106, 84, 20, { fill: '#4a5a7a' })) state = 'levels';
  }
}
function menu() {
  L = null; wind = 6; ang = -.5 + Math.sin(clock) * .2;
  sky(); sea(); cliff(); cannon();
  shipDraw({ k: 'galleon', x: 230 - (clock * 5) % 40, t: clock, hp: 3, hitT: 0 }); shipDraw({ k: 'sloop', x: 140 + Math.sin(clock * .4) * 10, t: clock + 1, hp: 1, hitT: 0 });
  PP.box(80, 18, 170, 46, 'rgba(10,30,60,.85)', '#ffe066');
  PP.text('CANNON COVE', 165, 26, { a: 'c', s: 2, c: '#fff', sh: '#c83a3a' });
  const tot = S.stars.reduce((a, b) => a + (b || 0), 0); PP.text('★ ' + tot + '/' + LV.length * 3, 165, 46, { a: 'c', c: '#ffe066' });
  if (state === 'levels') return levels();
  if (PP.button('PLAY', 128, 70, 74, 22, { fill: '#3a9a4a' }) || PP.hit('Space', 'Enter')) state = 'levels';
}
function levels() {
  g.fillStyle = 'rgba(10,30,60,.75)'; g.fillRect(0, 0, W, H);
  PP.text('PICK A BATTLE', 160, 10, { a: 'c', s: 2, c: '#fff', sh: K });
  LV.forEach((l, i) => { const x = 20 + (i % 5) * 58, y = 36 + Math.floor(i / 5) * 62, open = i === 0 || (S.stars[i - 1] || 0) > 0;
    if (PP.button(open ? String(i + 1) : '-', x, y, 50, 34, { fill: open ? '#2a6aa8' : '#3a4a5a', disabled: !open }) && open) start(i);
    PP.text(l.n.replace(/^(A|THE) /, '').split(' ')[0], x + 25, y + 38, { a: 'c', c: open ? '#c8e8ff' : '#6a7a8a' });
    for (let k = 0; k < 3; k++) PP.text('★', x + 13 + k * 12, y + 48, { a: 'c', c: k < (S.stars[i] || 0) ? '#ffd23f' : '#3a4a5a' }); });
  if (PP.button('BACK', 130, 160, 60, 16, { fill: '#4a5a7a' })) state = 'menu';
}
PP.loop(update, render);
