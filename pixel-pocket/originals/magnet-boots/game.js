/* Magnet Boots - an original Pixel Pocket game */
const W = 320, H = 200, T = 10, G = 520, JV = 200, SPD = 72, HB = 4;
PP.screen(W, H, '#0a0a1a');
const g = PP.x, K = '#05050c';
let S = PP.load('magnet-boots', { open: 1, stars: {} });
const save = () => PP.save('magnet-boots', S);
const LV = [
['FIRST STEPS', [
'##############################',
'#                            #',
'#                            #',
'#                            #',
'#                  o         #',
'#                 ###        #',
'#         o                  #',
'#        ###         ##    o #',
'#                   ###  ### #',
'#  S               ####    E #',
'##############################']],
['STICKY WALL', [
'########################',
'#                      #',
'#         o            #',
'#                      #',
'#      MMMMMMM         #',
'#      MMMMMMM      E  #',
'#      MMMMMMM    #### #',
'#  o   MMMMMMM         #',
'#  S   MMMMMMM     o   #',
'########################']],
['UPSIDE DOWN', [
'#############################',
'#MMMMMMMMMMMMMMMMMMMMMMMMMMM#',
'#M        o                M#',
'#M                 o       M#',
'#M                         M#',
'#M                         M#',
'#M                         M#',
'#M o                    E  M#',
'#M                    MMMMMM#',
'#M S  ^^^^^^^^^^^^^^^^#######',
'#############################']],
['ROUND THE BLOCK', [
'##############################',
'#                            #',
'#                o           #',
'#          MMMMMMMMMM        #',
'#          MMMMMMMMMM        #',
'#          MMMMMMMMMM      E #',
'#     o    MMMMMMMMMM     ####',
'#          MMMMMMMMMM        #',
'#                o           #',
'#                            #',
'# S    ^^^^^^^^^^^^^^^^^^    #',
'##############################']],
['DRONE PATROL', [
'################################',
'#MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM#',
'#M          o                 M#',
'#M                            M#',
'#M      d            d        M#',
'#M                         o  M#',
'#M                            M#',
'#M                       E    M#',
'#M                     MMMMMMMM#',
'#M   o                 #########',
'#M S   ^^^^^^^^^^^^^^^^#########',
'################################']],
['THE SHAFT', [
'##################',
'#E               #',
'####   ######    #',
'#M     M    #  o #',
'#M     M    #    #',
'#M  o  M    ##MMM#',
'#M     M         #',
'#M     M     ^^^ #',
'#MMMM  M    ######',
'#      M   o     #',
'#      M         #',
'#  ^^^^M         #',
'#  #####MMMMMM   #',
'#                #',
'# S              #',
'##################']],
['FLOATING ISLANDS', [
'##################################',
'#                                #',
'#   o       MMM          MMM   E #',
'#           MMM     o    MMM  ####',
'#                                #',
'#      MMM         MMM           #',
'#      MMM         MMM       o   #',
'#                                #',
'#                                #',
'#                                #',
'# S  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^#',
'##################################']],
['CROSSFIRE', [
'################################',
'#MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM#',
'#M           v         o      M#',
'#M    d                       M#',
'#M                  v         M#',
'#M  o                         M#',
'#M         d                  M#',
'#M                       o  E M#',
'#M                        MMMMM#',
'#M S   ^^^^^^^^^^^^^^^^^^ #####M',
'################################']],
['ZIG ZAG', [
'##################################',
'#MMMMMMMMM          MMMMMMMMMM   #',
'#                                #',
'#    o                    o      #',
'#         MMMMMMMMMM          E  #',
'#         MMMMMMMMMM         MMM #',
'#M                               #',
'#M              o                #',
'#M                               #',
'#M S ^^^^^^^^^^^^^^^^^^^^^^^^^^^^#',
'##################################']],
['DEEP SPACE', [
'####################################',
'#                                  #',
'#                 o         o      #',
'#       MMM               MMMM   E #',
'#       MMM       MMM     MMMM  ####',
'#                 MMM              #',
'#  o                               #',
'#  MM      d               d       #',
'#  MM                              #',
'# S  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#',
'####################################']],
['MAGNET MAZE', [
'##############################',
'#MMMMMMMMMMMMMMMMMMMMMMMMMMMM#',
'#M        M         M       M#',
'#M  o     M    o    M    E  M#',
'#M        M         M  #####M#',
'#M  MMMMMMM   MMMMMMM       M#',
'#M        ^         ^       M#',
'#M                       o  M#',
'#M   MMMMMMMMMM  MMMMMMMMMMMM#',
'#M                          M#',
'#  S          d             M#',
'##############################']],
['GAUNTLET', [
'######################################',
'#                                    #',
'#        MM        o      MM         #',
'#        MM               MM      E  #',
'#  o          MM                ###  #',
'#             MM     v          ###  #',
'#   MM                    v          #',
'#   MM            MM                 #',
'#                 MM          o      #',
'# S                                  #',
'#####^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#',
'######################################']]];
const NL = LV.length;
let state = 'menu', L = 1, map = [], MW = 0, MH = 0, pl = null, cells = [], drones = [], got = 0, deaths = 0, Tm = 0, ended = null, camX = 0, camY = 0, camA = 0, dead = 0, stars = [], tt = 0, msgT = 0;
for (let i = 0; i < 90; i++) stars.push({ x: Math.random() * 900 - 300, y: Math.random() * 700 - 250, b: Math.random() });
const solid = c => c === '#' || c === 'M';
const at = (tx, ty) => (ty < 0 || ty >= MH || tx < 0 || tx >= MW) ? '#' : map[ty][tx];
function load(n) { L = n; const rows = LV[n - 1][1]; MH = rows.length; MW = Math.max(...rows.map(r => r.length)); map = rows.map(r => r.padEnd(MW, ' ').split('')); cells = []; drones = []; let sx = 0, sy = 0;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const c = map[y][x]; if (c === 'S') { sx = x; sy = y; map[y][x] = ' '; } else if (c === 'o') { cells.push({ x: x * T + 5, y: y * T + 5, got: 0 }); map[y][x] = ' '; } else if (c === 'd' || c === 'v') { drones.push({ x: x * T + 5, y: y * T + 5, vx: c === 'd' ? 40 : 0, vy: c === 'v' ? 40 : 0, sx: x * T + 5, sy: y * T + 5, svx: c === 'd' ? 40 : 0, svy: c === 'v' ? 40 : 0 }); map[y][x] = ' '; } }
  pl = { x: sx * T + 5, y: sy * T + 5, sx: sx * T + 5, sy: sy * T + 5, gx: 0, gy: 1, va: 0, vn: 0, gr: false, face: 1, ph: 0 }; got = 0; deaths = 0; Tm = 0; ended = null; dead = 0; camX = pl.x; camY = pl.y; camA = 0; state = 'play'; PP.parts.length = 0; }
function respawn() { pl.x = pl.sx; pl.y = pl.sy; pl.gx = 0; pl.gy = 1; pl.va = 0; pl.vn = 0; pl.gr = false; dead = 0; drones.forEach(d => { d.x = d.sx; d.y = d.sy; d.vx = d.svx; d.vy = d.svy; }); }
function boxFree(x, y) { const x0 = Math.floor((x - HB) / T), x1 = Math.floor((x + HB - .01) / T), y0 = Math.floor((y - HB) / T), y1 = Math.floor((y + HB - .01) / T); for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solid(at(tx, ty))) return false; return true; }
function hitTile(x, y) { const x0 = Math.floor((x - HB) / T), x1 = Math.floor((x + HB - .01) / T), y0 = Math.floor((y - HB) / T), y1 = Math.floor((y + HB - .01) / T); let m = null; for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) { const c = at(tx, ty); if (c === 'M') return 'M'; if (c === '#') m = '#'; } return m; }
function setGrav(nx, ny, p) { const wx = p.gy * p.va + p.gx * p.vn, wy = -p.gx * p.va + p.gy * p.vn; p.gx = nx; p.gy = ny; p.va = wx * p.gy - wy * p.gx; p.vn = wx * p.gx + wy * p.gy; }
// physics step on a player object (also used by the test bot)
function step(p, dt, inL, inR, inJ) {
  const tx = p.gy, ty = -p.gx; let want = (inR ? 1 : 0) - (inL ? 1 : 0); if (want) p.face = want;
  p.va += (want * SPD - p.va) * Math.min(1, dt * (p.gr ? 14 : 6));
  if (inJ && p.gr) { p.vn = -JV; p.gr = false; p.jumped = 1; } else p.jumped = 0;
  p.vn = Math.min(p.vn + G * dt, 300);
  const prevGr = p.gr, under = p.under; let vx = tx * p.va + p.gx * p.vn, vy = ty * p.va + p.gy * p.vn;
  // x axis
  let nx = p.x + vx * dt; if (boxFree(nx, p.y)) p.x = nx; else { const c = hitTile(nx, p.y), dir = Math.sign(vx); if (dir > 0) p.x = Math.floor((nx + HB) / T) * T - HB; else p.x = Math.ceil((nx - HB) / T) * T + HB; if (c === 'M' && !(p.gx === dir && p.gy === 0)) { setGrav(dir, 0, p); p.vn = 0; } else { if (p.gx === dir) p.vn = 0; else if (p.gx === -dir) p.vn = Math.max(0, p.vn); else p.va = 0; } }
  vx = p.gy * p.va + p.gx * p.vn; vy = -p.gx * p.va + p.gy * p.vn;
  let ny = p.y + vy * dt; if (boxFree(p.x, ny)) p.y = ny; else { const c = hitTile(p.x, ny), dir = Math.sign(vy); if (dir > 0) p.y = Math.floor((ny + HB) / T) * T - HB; else p.y = Math.ceil((ny - HB) / T) * T + HB; if (c === 'M' && !(p.gy === dir && p.gx === 0)) { setGrav(0, dir, p); p.vn = 0; } else { if (p.gy === dir) p.vn = 0; else if (p.gy === -dir) p.vn = Math.max(0, p.vn); else p.va = 0; } }
  p.gr = !boxFree(p.x + p.gx, p.y + p.gy) && p.vn >= 0; if (p.gr) p.vn = 0;
  // what is underfoot (for corner wrapping)
  if (p.gr) { const fx = p.x + p.gx * (HB + 1), fy = p.y + p.gy * (HB + 1), c1 = at(Math.floor((fx - p.gy * (HB - 1)) / T), Math.floor((fy + p.gx * (HB - 1)) / T)), c2 = at(Math.floor((fx + p.gy * (HB - 1)) / T), Math.floor((fy - p.gx * (HB - 1)) / T)); p.under = (c1 === 'M' || c2 === 'M') ? { tx: Math.floor(fx / T), ty: Math.floor(fy / T) } : null; }
  // wrap round an outer corner of a magnetic block
  if (prevGr && !p.gr && !p.jumped && under && Math.abs(p.va) > 5) { const d = Math.sign(p.va), dx = (p.gy) * d, dy = (-p.gx) * d; // movement direction
    // the magnetic tile we just left: last one under us in the movement direction
    const bx = Math.floor((p.x - dx * HB + p.gx * (HB + 2)) / T), by = Math.floor((p.y - dy * HB + p.gy * (HB + 2)) / T);
    if (at(bx, by) === 'M') { const cx = bx * T + 5, cy = by * T + 5, ogx = p.gx, ogy = p.gy, npx = cx + dx * (5 + HB) - ogx * (5 - HB), npy = cy + dy * (5 + HB) - ogy * (5 - HB);
      if (boxFree(npx, npy)) { const sp = Math.abs(p.va); p.x = npx; p.y = npy; p.gx = -dx; p.gy = -dy; p.va = sp * d; p.vn = 0; p.gr = true; p.under = { tx: bx, ty: by }; } } }
  p.ph += Math.abs(p.va) * dt * .3;
}
function killAt(x, y) { const x0 = Math.floor((x - 3) / T), x1 = Math.floor((x + 3) / T), y0 = Math.floor((y - 3) / T), y1 = Math.floor((y + 3) / T); for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (at(tx, ty) === '^') return true; for (const d of drones) if (Math.abs(d.x - x) < 7 && Math.abs(d.y - y) < 7) return true; return x < -40 || y < -40 || x > MW * T + 40 || y > MH * T + 40; }
function exitAt(x, y) { const tx = Math.floor(x / T), ty = Math.floor(y / T); return at(tx, ty) === 'E'; }
function moveDrones(dt) { for (const d of drones) { const nx = d.x + d.vx * dt, ny = d.y + d.vy * dt, c = at(Math.floor((nx + Math.sign(d.vx) * 4) / T), Math.floor((ny + Math.sign(d.vy) * 4) / T)); if (solid(c) || c === '^') { d.vx *= -1; d.vy *= -1; } else { d.x = nx; d.y = ny; } } }
const MUS_G = PP.genSong('magnet-boots', false);
function update(dt) { PP.playSong(MUS_G);
  tt += dt;
  if (state === 'menu') { if (PP.ptr.hit || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'levels'; } return; }
  if (state === 'levels') { for (let i = 0; i < NL; i++) { const x = 22 + (i % 4) * 72, y = 34 + Math.floor(i / 4) * 44, n = i + 1; if (PP.tapped(x, y, 64, 36) && n <= S.open) { PP.sfx('click'); load(n); } } if (PP.tapped(130, 180, 60, 16) || PP.hit('Escape')) state = 'menu'; return; }
  PP.vbuttons([{ k: 'VL', x: 4, y: 160, w: 34, h: 34, label: '<' }, { k: 'VR', x: 44, y: 160, w: 34, h: 34, label: '>' }, { k: 'VJ', x: W - 50, y: 154, w: 46, h: 40, label: 'JUMP' }]);
  if (ended) { ended.t += dt; if (ended.t > .8) { if (PP.tapped(70, 150, 80, 20) || PP.hit(' ', 'Enter')) { PP.sfx('click'); if (L < NL) load(L + 1); else state = 'levels'; } else if (PP.tapped(170, 150, 80, 20)) { PP.sfx('click'); load(L); } } return; }
  if (PP.tapped(268, 2, 48, 14) || PP.hit('Escape')) { state = 'levels'; return; }
  if (PP.hit('r')) { respawn(); }
  Tm += dt; moveDrones(dt);
  if (dead > 0) { dead -= dt; if (dead <= 0) respawn(); return; }
  const og = pl.gx + ',' + pl.gy, inL = PP.left() || PP.down('VL'), inR = PP.right() || PP.down('VR'), inJ = PP.hit(' ', 'ArrowUp', 'w', 'z', 'VJ') || (PP.down(' ', 'ArrowUp', 'w', 'z', 'VJ') && pl.gr && pl.coy);
  const wasGr = pl.gr; step(pl, dt, inL, inR, inJ); pl.coy = false;
  if (pl.jumped) PP.tone({ f: 330, d: .08, w: 'square', v: .06, e: 520 });
  if (og !== pl.gx + ',' + pl.gy) { PP.tone({ f: 180, d: .12, w: 'triangle', v: .12, e: 420 }); PP.burst(pl.x + pl.gx * 4, pl.y + pl.gy * 4, 6, ['#5ae8ff', '#fff'], 30, .3, 0); }
  if (!wasGr && pl.gr) PP.tone({ f: 120, d: .05, w: 'triangle', v: .08 });
  for (const c of cells) if (!c.got && Math.abs(c.x - pl.x) < 8 && Math.abs(c.y - pl.y) < 8) { c.got = 1; got++; PP.sfx('coin'); PP.burst(c.x, c.y, 10, ['#ffd23f', '#fff'], 40, .4, 0); }
  if (killAt(pl.x, pl.y)) { dead = .7; deaths++; PP.sfx('hit'); PP.shake(4); PP.burst(pl.x, pl.y, 16, ['#fff', '#ff8a3a', '#5ae8ff'], 60, .6, 0); return; }
  if (exitAt(pl.x, pl.y)) { const all = got === cells.length, st = 1 + (all ? 1 : 0) + (all && deaths === 0 ? 1 : 0); ended = { st, t: 0 }; S.stars['l' + L] = Math.max(S.stars['l' + L] || 0, st); S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); PP.sfx('win'); }
}
function tileArt(x, y, c) { const px = x * T, py = y * T;
  if (c === '#') { PP.rect(px, py, T, T, '#4a5068'); PP.rect(px, py, T, 1, '#6a7090'); PP.rect(px, py, 1, T, '#5a6078'); PP.rect(px + T - 1, py, 1, T, '#3a3e52'); PP.rect(px, py + T - 1, T, 1, '#2a2e40'); if ((x * 7 + y * 3) % 5 === 0) { PP.rect(px + 2, py + 2, 1, 1, '#8a90a8'); PP.rect(px + 7, py + 7, 1, 1, '#8a90a8'); } }
  else if (c === 'M') { const gl = .6 + Math.sin(tt * 3 + x * .5 + y * .3) * .4; PP.rect(px, py, T, T, '#1e3a5a'); PP.rect(px + 1, py + 1, T - 2, T - 2, '#2a5a8a'); g.globalAlpha = gl; PP.rect(px + 1, py + 1, T - 2, 1, '#5ae8ff'); PP.rect(px + 1, py + T - 2, T - 2, 1, '#5ae8ff'); PP.rect(px + 1, py + 1, 1, T - 2, '#5ae8ff'); PP.rect(px + T - 2, py + 1, 1, T - 2, '#5ae8ff'); g.globalAlpha = 1; PP.rect(px + 4, py + 4, 2, 2, '#9af4ff'); }
  else if (c === '^') { const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]]; let d = dirs.find(([dx, dy]) => solid(at(x + dx, y + dy))) || [0, 1]; g.fillStyle = '#c8ccd8'; for (let k = 0; k < 3; k++) { g.beginPath(); const o = 1.5 + k * 3.3; if (d[1] === 1) { g.moveTo(px + o - 1.5, py + T); g.lineTo(px + o + 1.5, py + T); g.lineTo(px + o, py + 3); } else if (d[1] === -1) { g.moveTo(px + o - 1.5, py); g.lineTo(px + o + 1.5, py); g.lineTo(px + o, py + T - 3); } else if (d[0] === 1) { g.moveTo(px + T, py + o - 1.5); g.lineTo(px + T, py + o + 1.5); g.lineTo(px + 3, py + o); } else { g.moveTo(px, py + o - 1.5); g.lineTo(px, py + o + 1.5); g.lineTo(px + T - 3, py + o); } g.fill(); } g.fillStyle = '#ff5a5a'; }
  else if (c === 'E') { const o = Math.sin(tt * 4) * .5 + .5; PP.rect(px - 1, py - 1, T + 2, T + 2, '#3a3e52'); PP.rect(px, py, T, T, '#1a4a2a'); g.globalAlpha = .4 + o * .5; PP.rect(px + 2, py + 2, T - 4, T - 4, '#6aff8a'); g.globalAlpha = 1; PP.rect(px + 4, py, 2, T, '#2a8a4a'); } }
function astro(p) { g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(-p.gx, p.gy)); if (p.face < 0) g.scale(-1, 1); const st = p.gr && Math.abs(p.va) > 8 ? Math.round(Math.sin(p.ph) * 1.5) : 0;
  PP.rect(-3 + st, 2, 2, 3, '#d8dce8'); PP.rect(1 - st, 2, 2, 3, '#d8dce8'); PP.rect(-3 + st, 4, 3, 1, '#5ae8ff'); PP.rect(1 - st, 4, 3, 1, '#5ae8ff');
  PP.rect(-4, -3, 8, 6, '#f0f0f8'); PP.rect(-5, -2, 2, 4, '#c87a3a'); PP.rect(-3, -7, 7, 5, '#f0f0f8'); PP.rect(-1, -6, 5, 3, '#3a8aff'); PP.rect(0, -6, 2, 1, '#aad4ff'); PP.rect(-1, 0, 3, 1, '#ff5a5a'); g.restore(); }
function droneS(d) { const b = Math.sin(tt * 6 + d.sx) * 1; PP.rect(d.x - 4, d.y - 3 + b, 8, 6, '#5a5a6a'); PP.rect(d.x - 3, d.y - 2 + b, 6, 4, '#8a8a9a'); PP.rect(d.x - 1, d.y - 1 + b, 2, 2, Math.sin(tt * 10) > 0 ? '#ff3a3a' : '#ff9a3a'); PP.rect(d.x - 5, d.y - 4 + b, 2, 1, '#c8c8d8'); PP.rect(d.x + 3, d.y - 4 + b, 2, 1, '#c8c8d8'); }
function render() {
  g.fillStyle = '#0a0a1a'; g.fillRect(0, 0, W, H);
  if (state === 'menu' || state === 'levels') { for (const s of stars) PP.rect(((s.x + tt * 6) % 330 + 330) % 330 - 5, (s.y % 200 + 200) % 200, 1, 1, `rgba(255,255,255,${.3 + s.b * .6})`); }
  if (state === 'menu') { PP.text('MAGNET', W / 2, 24, { a: 'c', s: 3, c: '#5ae8ff', sh: K }); PP.text('BOOTS', W / 2, 50, { a: 'c', s: 3, c: '#fff', sh: K }); for (let i = 0; i < 9; i++) { tileArt(10 + i, 13, 'M'); } g.save(); g.translate(0, 0); astro({ x: 145 + Math.sin(tt) * 30, y: 126, gx: 0, gy: 1, face: Math.cos(tt) > 0 ? 1 : -1, va: 30, ph: tt * 12, gr: true }); g.restore(); g.save(); g.translate(0, 0); for (let i = 0; i < 9; i++) tileArt(10 + i, 7, 'M'); astro({ x: 175 - Math.sin(tt) * 30, y: 84, gx: 0, gy: -1, face: Math.cos(tt) > 0 ? 1 : -1, va: 30, ph: tt * 12, gr: true }); g.restore(); PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 150, { a: 'c', c: '#fff', sh: K }); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); PP.text('★ ' + tot + ' / ' + NL * 3, W / 2, 164, { a: 'c', c: '#ffd23f', sh: K }); return; }
  if (state === 'levels') { PP.text('STATION DECKS', W / 2, 12, { a: 'c', s: 1.5, c: '#5ae8ff', sh: K }); for (let i = 0; i < NL; i++) { const x = 22 + (i % 4) * 72, y = 34 + Math.floor(i / 4) * 44, n = i + 1, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 64, 36, op ? '#1e3a5a' : '#12121e', op ? '#5ae8ff' : '#2a2a3a'); PP.text(op ? String(n) : '-', x + 32, y + 5, { a: 'c', c: op ? '#fff' : '#4a4a5a' }); for (let k = 0; k < 3; k++) PP.text('★', x + 22 + k * 10, y + 22, { c: k < st ? '#ffd23f' : '#22223a' }); } PP.button('BACK', 130, 180, 60, 16); return; }
  // camera
  const ta = Math.PI / 2 - Math.atan2(pl.gy, pl.gx); let da = ta - camA; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; camA += da * .18; camX += (pl.x - camX) * .15; camY += (pl.y - camY) * .15;
  g.save(); g.translate(W / 2, H / 2 + 14); g.rotate(camA); g.translate(-camX, -camY);
  for (const s of stars) PP.rect(s.x, s.y, 1, 1, `rgba(255,255,255,${.3 + s.b * .6})`);
  PP.rect(0, 0, MW * T, MH * T, '#14182a'); for (let y = 0; y < MH; y += 2) for (let x = 0; x < MW; x += 4) { PP.rect(x * T, y * T, 40, 1, '#1a1e34'); PP.rect(x * T, y * T, 1, 20, '#1a1e34'); }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const c = map[y][x]; if (c !== ' ') tileArt(x, y, c); }
  for (const c of cells) if (!c.got) { const b = Math.sin(tt * 4 + c.x) * 1.2; PP.rect(c.x - 2, c.y - 4 + b, 4, 7, '#ffd23f'); PP.rect(c.x - 1, c.y - 5 + b, 2, 1, '#c8c8d8'); PP.rect(c.x - 1, c.y - 2 + b, 2, 3, '#fff8c0'); }
  for (const d of drones) droneS(d);
  if (dead <= 0) astro(pl);
  PP.drawParts();
  g.restore();
  PP.rect(0, 0, W, 18, '#000a'); PP.text('DECK ' + L + ' ' + LV[L - 1][0], 6, 5, { c: '#5ae8ff' }); PP.text('CELLS ' + got + '/' + cells.length, 150, 5, { c: '#ffd23f' }); PP.text(deaths ? 'X' + deaths : '', 222, 5, { c: '#ff8a8a' }); PP.button('DECKS', 268, 2, 48, 14, { fill: '#8a7aa8', hover: '#aa9ac8' });
  if (Tm < 6 && L <= 3) PP.text(L === 1 ? (PP.isTouch ? 'USE THE BUTTONS TO RUN AND JUMP' : 'ARROWS TO RUN, SPACE OR UP TO JUMP') : L === 2 ? 'WALK INTO GLOWING PANELS TO STICK TO THEM' : 'JUMP UP TO THE MAGNETIC CEILING', W / 2, 24, { a: 'c', c: '#fff', sh: K });
  PP.drawV();
  if (ended && ended.t > .4) { g.fillStyle = '#000b'; g.fillRect(0, 0, W, H); PP.text('DECK CLEAR!', W / 2, 36, { a: 'c', s: 2, c: '#6aff8a', sh: K }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 30 + k * 30, 66, { a: 'c', s: 3, c: k < ended.st && ended.t > .6 + k * .15 ? '#ffd23f' : '#3a3a3a' }); PP.text('CELLS ' + got + '/' + cells.length + '   FALLS ' + deaths, W / 2, 104, { a: 'c', c: '#fff' }); PP.text('ALL CELLS FOR 2★, NO FALLS AS WELL FOR 3★', W / 2, 118, { a: 'c', c: '#a8a8c8' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 150, 80, 20); PP.button('RETRY', 170, 150, 80, 20, { fill: '#8ac8ff', hover: '#aad8ff' }); }
}
PP.loop(update, render);
