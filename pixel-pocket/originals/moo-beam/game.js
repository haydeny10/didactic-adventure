/* Moo Beam - an original Pixel Pocket arcade game */
const W = 320, H = 200;
PP.screen(W, H, '#141a3a');
const g = PP.x, K = '#0a0e1e', GY = 172, UY = 42;
const KINDS = { chick: { w: 7, h: 7, pts: 1, wt: 1.4 }, sheep: { w: 13, h: 10, pts: 2, wt: 1 }, cow: { w: 17, h: 12, pts: 3, wt: .8 }, gold: { w: 17, h: 12, pts: 10, wt: .7 } };
const NIGHTS = [
  { quota: 18, len: 60, lights: [[262, 150, .5, 1.6]], farmer: 0 },
  { quota: 24, len: 60, lights: [[262, 150, .6, 1.4], [40, GY, .45, 2.2]], farmer: 0 },
  { quota: 30, len: 60, lights: [[262, 150, .65, 1.2], [40, GY, .5, 2]], farmer: 1 },
  { quota: 36, len: 65, lights: [[262, 150, .75, 1.1], [40, GY, .55, 1.8], [160, GY, .4, 2.6]], farmer: 1 },
  { quota: 42, len: 65, lights: [[262, 150, .72, 1], [40, GY, .55, 1.6], [160, GY, .45, 2.4]], farmer: 2 },
  { quota: 48, len: 70, lights: [[262, 150, .9, .9], [40, GY, .7, 1.5], [160, GY, .55, 2.2]], farmer: 2 },
];
const UP = [{ n: 'BEAM POWER', c: [8, 16, 28] }, { n: 'ENGINE', c: [6, 14, 24] }, { n: 'BATTERY', c: [8, 16, 28] }];
let S = PP.load('moo-beam', { open: 1, coins: 0, up: [0, 0, 0], best: [] });
let state = 'menu', night = 0, ufo, animals, lights, farmers, pts, t, spot, energy, beam, clock = 0, msg = '', msgT = 0, result = null, ctl = null, stars = [], spawnT;
for (let i = 0; i < 60; i++) stars.push([Math.random() * W, Math.random() * 120, Math.random()]);
function addAnimal(k) { const A = KINDS[k]; animals.push({ k, x: 20 + Math.random() * (W - 40), y: GY - A.h, vx: 0, vy: 0, dir: Math.random() < .5 ? -1 : 1, walk: Math.random() * 3, lift: false, ground: true, wob: 0 }); }
function randKind() { const r = Math.random(); return r < .04 + night * .01 ? 'gold' : r < .35 ? 'cow' : r < .7 ? 'sheep' : 'chick'; }
function startNight(n) { night = n; const N = NIGHTS[n]; ufo = { x: W / 2, vx: 0 }; animals = []; for (let i = 0; i < 11; i++) addAnimal(randKind());
  lights = N.lights.map(([x, y, sp, ph]) => ({ x, y, sp, ph, a: 0 })); farmers = []; for (let i = 0; i < N.farmer; i++) farmers.push({ x: 60 + i * 180, dir: 1, sp: 22 + i * 6, a: 0 });
  result = null; pts = 0; t = N.len; spot = 0; energy = 1; beam = false; spawnT = 3; state = 'play'; msg = 'NIGHT ' + (n + 1) + ' - BEAM UP ' + N.quota + ' POINTS'; msgT = 2.4; PP.sfx('click'); }
const beamW = () => 14, liftV = () => 58 + S.up[0] * 16, ufoV = () => 110 + S.up[1] * 25, drain = () => .2 - S.up[2] * .04;
function lightAngle(L) { return -Math.PI / 2 + Math.sin(clock * L.sp + L.ph) * 1.05; }
function inLight(L, x, y, half) { const a = Math.atan2(y - L.y, x - L.x), d = a - L.a; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < half; }
const MUS_G = PP.genSong('moo-beam', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'play') return;
  t -= dt; if (t <= 0) return endNight(false);
  const c = ctl ? ctl() : { l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt'), b: PP.down('Space', 'ArrowDown', 'KeyS', 'beam') };
  const ax = (c.r ? 1 : 0) - (c.l ? 1 : 0); ufo.vx += ax * 600 * dt; ufo.vx *= Math.pow(.02, dt); ufo.vx = Math.max(-ufoV(), Math.min(ufoV(), ufo.vx)); ufo.x = Math.max(16, Math.min(W - 16, ufo.x + ufo.vx * dt));
  const wasBeam = beam; beam = c.b && energy > .02; if (beam) energy = Math.max(0, energy - drain() * dt); else energy = Math.min(1, energy + .3 * dt); if (beam && !wasBeam) PP.sfx('power');
  // lights and farmers
  let seen = false;
  lights.forEach(L => { L.a = lightAngle(L); if (inLight(L, ufo.x, UY, .09)) seen = true; });
  farmers.forEach(f => { f.x += f.dir * f.sp * dt; if (f.x < 20 || f.x > W - 20) f.dir *= -1; f.a = -Math.PI / 2 + Math.sin(clock * 1.3 + f.x * .01) * .5 + f.dir * .2; if (inLight({ x: f.x, y: GY - 12, a: f.a }, ufo.x, UY, .14)) seen = true; });
  if (seen) { spot += dt * .38; if (Math.random() < dt * 6) PP.sfx('tick'); } else spot = Math.max(0, spot - dt * .16);
  if (spot >= 1) return endNight(true);
  // animals
  animals.forEach(an => { const A = KINDS[an.k], under = beam && Math.abs(an.x - ufo.x) < beamW() / 2 + A.w / 3;
    if (under) { an.lift = true; an.ground = false; an.vy = -liftV() * A.wt; an.x += (ufo.x - an.x) * Math.min(1, dt * 3); an.wob += dt * 12; }
    else if (!an.ground) { an.lift = false; an.vy += 220 * dt; }
    else { an.walk -= dt; if (an.walk <= 0) { an.walk = 1 + Math.random() * 3; an.dir = Math.random() < .3 ? 0 : Math.random() < .5 ? -1 : 1; }
      // animals shuffle away from a nearby saucer shadow
      const near = Math.abs(an.x - ufo.x) < 40 ? Math.sign(an.x - ufo.x || 1) * .6 : 0; an.vx = (an.dir + near) * (an.k === 'chick' ? 22 : 12); an.x = Math.max(8, Math.min(W - 8, an.x + an.vx * dt)); }
    if (!an.ground) { an.y += an.vy * dt; if (an.y >= GY - A.h) { an.y = GY - A.h; an.ground = true; an.vy = 0; PP.sfx('tick'); } }
    if (an.y < UY + 6) { an.gone = true; pts += A.pts; PP.sfx(an.k === 'gold' ? 'win' : 'coin'); PP.floatText('+' + A.pts, ufo.x, UY - 14, an.k === 'gold' ? '#ffd23f' : '#9fffb0'); PP.burst(ufo.x, UY + 4, 10, ['#9fffb0', '#fff'], 50, .5, 10); } });
  animals = animals.filter(a => !a.gone);
  spawnT -= dt; if (spawnT <= 0 && animals.length < 13) { spawnT = 1.6; addAnimal(randKind()); const a = animals[animals.length - 1]; a.x = Math.random() < .5 ? -10 : W + 10; a.dir = a.x < 0 ? 1 : -1; a.walk = 4; }
  if (pts >= NIGHTS[night].quota && !result) { msg = 'QUOTA REACHED - KEEP GOING FOR BONUS'; msgT = 2; result = 'q'; PP.sfx('power'); }
}
function endNight(spotted) { const N = NIGHTS[night], ok = !spotted && pts >= N.quota; const earned = ok ? pts + (pts - N.quota) : Math.floor(pts / 2);
  S.coins += earned; if (ok) S.open = Math.max(S.open, night + 2); if (!S.best[night] || pts > S.best[night]) S.best[night] = pts; PP.save('moo-beam', S);
  result = { ok, spotted, pts, earned }; state = 'done'; PP.sfx(ok ? 'win' : 'lose'); }
// ---------- drawing ----------
function animal(an) { const A = KINDS[an.k], x = Math.round(an.x - A.w / 2), y = Math.round(an.y), w = an.lift ? Math.round(Math.sin(an.wob) * 1) : 0, legs = an.ground && Math.abs(an.vx) > 1 ? Math.floor(clock * 8) % 2 : 0;
  if (an.k === 'chick') { PP.rect(x + 1, y + 1, 5, 4, '#fff'); PP.rect(x + 4, y, 3, 3, '#fff'); PP.rect(x + 7, y + 1, 1, 1, '#ffa020'); PP.rect(x + 5, y - 1, 1, 1, '#e83a3a'); PP.rect(x + 2, y + 5, 1, 2 - legs, '#ffa020'); PP.rect(x + 4, y + 5, 1, 1 + legs, '#ffa020'); PP.rect(x + 5, y + 1, 1, 1, K); return; }
  if (an.k === 'sheep') { PP.rect(x + w, y + 1, 11, 6, '#f4f4f4'); PP.rect(x + 1 + w, y, 9, 1, '#f4f4f4'); PP.rect(x + 10 + w, y + 1, 3, 4, '#3a3a3a'); PP.rect(x + 11 + w, y + 2, 1, 1, '#fff'); PP.rect(x + 2, y + 7, 1, 3 - legs, '#3a3a3a'); PP.rect(x + 8, y + 7, 1, 2 + legs, '#3a3a3a'); return; }
  const body = an.k === 'gold' ? '#ffd23f' : '#fff', spot2 = an.k === 'gold' ? '#c89020' : '#2a2a2a';
  PP.rect(x + w, y + 2, 14, 7, body); PP.rect(x + 3 + w, y + 3, 4, 3, spot2); PP.rect(x + 9 + w, y + 5, 3, 3, spot2); PP.rect(x + 13 + w, y, 4, 5, body); PP.rect(x + 15 + w, y + 3, 2, 2, '#ffb0b0'); PP.rect(x + 14 + w, y + 1, 1, 1, K); PP.rect(x + 13 + w, y - 1, 1, 1, '#c8c8c8');
  PP.rect(x + 1, y + 9, 2, 3 - legs, spot2); PP.rect(x + 11, y + 9, 2, 2 + legs, spot2); PP.rect(x - 1 + w, y + 3, 1, 4, spot2);
  if (an.k === 'gold' && Math.floor(clock * 6) % 2) PP.rect(x + 5, y - 2, 1, 1, '#fff'); }
function saucer(x, y, b) { x = Math.round(x); y = Math.round(y + Math.sin(clock * 3) * 1.5);
  g.fillStyle = '#9fffd0aa'; g.beginPath(); g.ellipse(x, y - 4, 7, 6, 0, Math.PI, 0); g.fill(); PP.rect(x - 2, y - 7, 2, 2, '#ffffffaa');
  PP.rect(x - 4, y - 6, 8, 5, '#5ac8a0'); PP.rect(x - 2, y - 5, 1, 1, K); PP.rect(x + 1, y - 5, 1, 1, K); PP.rect(x - 1, y - 3, 2, 1, K); PP.rect(x - 5, y - 9, 1, 3, '#5ac8a0'); PP.rect(x + 4, y - 9, 1, 3, '#5ac8a0');
  g.fillStyle = '#c8d0e0'; g.beginPath(); g.ellipse(x, y, 16, 5, 0, 0, 7); g.fill(); g.fillStyle = '#8890a8'; g.beginPath(); g.ellipse(x, y + 2, 14, 3, 0, 0, Math.PI); g.fill();
  for (let i = 0; i < 5; i++) PP.rect(x - 11 + i * 5, y, 2, 2, (Math.floor(clock * 6) + i) % 5 === 0 ? '#fff' : ['#ff5a6a', '#ffd23f', '#5ad8ff', '#9fff7a', '#ff9aff'][i]); }
function render() {
  // sky and ground
  const N = NIGHTS[night], dawn = state === 'play' ? Math.max(0, 1 - t / 12) : 0;
  const sky = g.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, dawn > 0 ? 'rgb(' + Math.round(20 + dawn * 60) + ',' + Math.round(26 + dawn * 40) + ',' + Math.round(58 + dawn * 40) + ')' : '#141a3a'); sky.addColorStop(1, dawn > 0 ? 'rgb(' + Math.round(60 + dawn * 160) + ',' + Math.round(50 + dawn * 70) + ',90)' : '#2a2a5a'); g.fillStyle = sky; g.fillRect(0, 0, W, GY);
  stars.forEach(([x, y, b]) => PP.rect(x, y, 1, 1, 'rgba(255,255,255,' + ((.4 + .6 * Math.abs(Math.sin(clock * b * 2 + x))) * (1 - dawn)) + ')'));
  g.fillStyle = '#f4f0d0'; g.beginPath(); g.arc(46, 26, 12, 0, 7); g.fill(); g.fillStyle = '#d8d4b0'; g.beginPath(); g.arc(42, 23, 3, 0, 7); g.arc(50, 30, 2, 0, 7); g.fill();
  // hills, barn, house
  g.fillStyle = '#1e2a3e'; g.beginPath(); g.moveTo(0, GY); for (let x = 0; x <= W; x += 8) g.lineTo(x, 140 + Math.sin(x * .02) * 8 + Math.sin(x * .05) * 4); g.lineTo(W, GY); g.fill();
  PP.rect(88, 128, 44, 44, '#7a2a2a'); g.fillStyle = '#5a1e1e'; g.beginPath(); g.moveTo(84, 130); g.lineTo(110, 110); g.lineTo(136, 130); g.fill(); PP.rect(100, 148, 20, 24, '#4a1818'); PP.rect(102, 150, 16, 1, '#c8a070'); PP.rect(102, 160, 16, 1, '#c8a070'); PP.rect(105, 120, 10, 7, '#ffd23f88');
  PP.rect(240, 150, 40, 22, '#4a5a7a'); g.fillStyle = '#2a3048'; g.beginPath(); g.moveTo(236, 152); g.lineTo(260, 136); g.lineTo(284, 152); g.fill(); PP.rect(248, 156, 8, 7, '#ffd23f'); PP.rect(264, 156, 8, 7, '#ffd23f'); PP.rect(258, 148, 6, 4, '#3a3a4a');
  PP.rect(0, GY, W, H - GY, '#2a5a2a'); PP.rect(0, GY, W, 2, '#3a7a3a'); for (let x = 0; x < W; x += 24) { PP.rect(x, GY - 10, 2, 10, '#6a4a2a'); } PP.rect(0, GY - 8, W, 1, '#6a4a2a'); PP.rect(0, GY - 4, W, 1, '#6a4a2a');
  if (state === 'menu') return menu();
  if (state === 'shop') return shop();
  // search lights
  lights.forEach(L => { const a = L.a, len = 260; g.fillStyle = 'rgba(255,250,200,.16)'; g.beginPath(); g.moveTo(L.x, L.y); g.lineTo(L.x + Math.cos(a - .09) * len, L.y + Math.sin(a - .09) * len); g.lineTo(L.x + Math.cos(a + .09) * len, L.y + Math.sin(a + .09) * len); g.fill(); PP.rect(L.x - 3, L.y - 3, 6, 5, '#c8c8d8'); PP.rect(L.x - 2, L.y - 2, 4, 2, '#fff8c0'); });
  farmers.forEach(f => { const a = f.a, len = 170; g.fillStyle = 'rgba(255,250,200,.13)'; g.beginPath(); g.moveTo(f.x, GY - 12); g.lineTo(f.x + Math.cos(a - .14) * len, GY - 12 + Math.sin(a - .14) * len); g.lineTo(f.x + Math.cos(a + .14) * len, GY - 12 + Math.sin(a + .14) * len); g.fill();
    const x = Math.round(f.x), lg = Math.floor(clock * 6) % 2; PP.rect(x - 3, GY - 16, 6, 8, '#3a6ab8'); PP.rect(x - 2, GY - 21, 4, 5, '#f0c8a0'); PP.rect(x - 4, GY - 23, 8, 2, '#c8a040'); PP.rect(x - 2, GY - 25, 4, 2, '#c8a040'); PP.rect(x - 3, GY - 8, 2, 8 - lg, '#2a3a6a'); PP.rect(x + 1, GY - 8, 2, 7 + lg, '#2a3a6a'); PP.rect(x + 2 * f.dir, GY - 14, 2, 3, '#888'); });
  // beam
  if (beam) { const bw = beamW(); g.fillStyle = 'rgba(160,255,200,' + (.22 + Math.sin(clock * 20) * .05) + ')'; g.beginPath(); g.moveTo(ufo.x - 6, UY + 4); g.lineTo(ufo.x + 6, UY + 4); g.lineTo(ufo.x + bw, GY); g.lineTo(ufo.x - bw, GY); g.fill();
    for (let k = 0; k < 5; k++) { const yy = UY + 6 + ((clock * 60 + k * 26) % (GY - UY - 6)); PP.rect(ufo.x - 6 - (yy - UY) / 15, yy, 12 + (yy - UY) / 7.5, 1, 'rgba(220,255,230,.5)'); } }
  animals.forEach(animal);
  saucer(ufo.x, UY, beam);
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, 13, 'rgba(10,14,30,.7)');
  PP.text('NIGHT ' + (night + 1), 4, 3, { c: '#fff' }); PP.text(pts + '/' + N.quota, 70, 3, { c: pts >= N.quota ? '#9fffb0' : '#ffd23f' });
  PP.text('BEAM', 122, 3, { c: '#9fffd0' }); PP.rect(150, 4, 40, 5, '#2a2a4a'); PP.rect(150, 4, 40 * energy, 5, energy > .25 ? '#5ad8a0' : '#ff9a5a');
  PP.text('SEEN', 198, 3, { c: '#ffb0a0' }); PP.rect(224, 4, 40, 5, '#2a2a4a'); PP.rect(224, 4, 40 * Math.min(1, spot), 5, spot > .7 ? '#ff3a3a' : '#ffd23f');
  PP.text(Math.ceil(t) + 'S', 316, 3, { a: 'r', c: t < 10 ? '#ff9a5a' : '#fff' });
  if (msgT > 0) PP.text(msg, W / 2, 20, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { g.fillStyle = 'rgba(10,14,30,.8)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(r.ok ? 'NIGHT COMPLETE!' : r.spotted ? 'SPOTTED!' : 'THE SUN CAME UP', W / 2, 36, { a: 'c', s: 2, c: r.ok ? '#9fffb0' : '#ff9a7a', sh: K });
    PP.text('POINTS ' + r.pts + ' OF ' + NIGHTS[night].quota, W / 2, 62, { a: 'c', c: '#fff' }); PP.text('+' + r.earned + ' STAR COINS', W / 2, 74, { a: 'c', c: '#ffd23f' });
    PP.text(r.ok ? 'EXTRA POINTS EARN DOUBLE COINS' : r.spotted ? 'STAY OUT OF THE SEARCHLIGHTS' : 'BEAM UP ANIMALS FASTER', W / 2, 88, { a: 'c', c: '#c8c8e8' });
    if (PP.button('UPGRADES', 40, 110, 76, 22, { fill: '#9fffd0' })) state = 'shop';
    if (PP.button(r.ok && night < NIGHTS.length - 1 ? 'NEXT NIGHT' : 'TRY AGAIN', 122, 110, 76, 22, { fill: '#ffd23f' })) startNight(r.ok && night < NIGHTS.length - 1 ? night + 1 : night);
    if (PP.button('NIGHTS', 204, 110, 76, 22)) state = 'menu'; PP.drawParts(); }
  if (state === 'play' && PP.isTouch) PP.drawV();
}
function shop() { g.fillStyle = 'rgba(10,14,30,.75)'; g.fillRect(0, 0, W, H);
  PP.text('SAUCER UPGRADES', W / 2, 12, { a: 'c', s: 2, c: '#9fffd0', sh: K }); PP.text('STAR COINS ' + S.coins, W / 2, 34, { a: 'c', c: '#ffd23f' });
  UP.forEach((u, i) => { const y = 50 + i * 36, lv = S.up[i], cost = u.c[lv]; PP.text(u.n, 40, y + 6, { c: '#fff' }); for (let k = 0; k < 3; k++) PP.rect(40 + k * 12, y + 18, 10, 6, k < lv ? '#9fffd0' : '#3a3a5a');
    if (lv < 3) { if (PP.button('BUY ' + cost, 200, y + 2, 80, 22, { disabled: S.coins < cost, fill: '#ffd23f' })) { S.coins -= cost; S.up[i]++; PP.save('moo-beam', S); PP.sfx('coin'); } } else PP.text('MAX', 240, y + 8, { a: 'c', c: '#9fffd0' }); });
  PP.text('POWER LIFTS FASTER - ENGINE FLIES FASTER - BATTERY BEAMS LONGER', W / 2, 160, { a: 'c', c: '#c8c8e8' });
  if (PP.button('BACK', 120, 172, 80, 22)) state = result && result.pts != null ? 'done' : 'menu'; }
function menu() {
  g.fillStyle = 'rgba(10,14,30,.4)'; g.fillRect(0, 0, W, H);
  PP.text('MOO BEAM', W / 2, 8, { a: 'c', s: 3, c: '#9fffd0', sh: K }); saucer(W / 2, 52, true);
  PP.text(PP.isTouch ? 'FLY WITH THE ARROWS - HOLD BEAM TO LIFT' : 'ARROWS TO FLY - HOLD SPACE TO BEAM UP ANIMALS', W / 2, 66, { a: 'c', c: '#fff', sh: K });
  NIGHTS.forEach((N, i) => { const x = 14 + (i % 3) * 100, y = 80 + Math.floor(i / 3) * 40, open = i < S.open;
    if (PP.button(open ? 'NIGHT ' + (i + 1) : 'LOCKED', x, y, 92, 34, { disabled: !open, fill: '#9fffd0' })) startNight(i);
    if (open) PP.text(S.best[i] ? 'BEST ' + S.best[i] : 'NEED ' + N.quota, x + 46, y + 23, { a: 'c', c: '#2a4a3a' }); });
  if (PP.button('UPGRADES ' + S.coins, 110, 172, 100, 22, { fill: '#ffd23f' })) { result = null; state = 'shop'; }
}
PP.vbuttons([{ k: 'lt', x: 4, y: 150, w: 44, h: 46, label: '←' }, { k: 'rt', x: 52, y: 150, w: 44, h: 46, label: '→' }, { k: 'beam', x: 262, y: 150, w: 54, h: 46, label: 'BEAM' }]);
PP.loop(update, render);
