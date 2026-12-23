/* Magnet Boots - an original Pixel Pocket game */
const W = 320, H = 200, T = 10, G = 520, JV = 200, SPD = 72, HB = 4;
const g = ART.start(W, H, '#0a0a1a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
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
const mtA = i => art('mbm' + i, 60, 60, c => { Q(c, 0, 0, 60, 60, '#6a74a8'); for (const [x, y] of [[0, 0], [30, 0], [0, 30], [30, 30]]) { const q = (x + y) / 30 % 2 ? '#8a96cc' : '#9ca8dc'; Q(c, x + 1, y + 1, 28, 28, q); Q(c, x + 1, y + 1, 28, 3, '#ccd6fa'); Q(c, x + 1, y + 26, 28, 3, '#6670a4'); [[5, 6], [23, 6], [5, 22], [23, 22]].forEach(([a, b]) => Q(c, x + a, y + b, 2, 2, '#5a6498')); } if (i) { Q(c, 6, 40, 18, 4, K); Q(c, 6, 48, 18, 4, K); } });
const mgA = art('mbg', 30, 30, c => { Q(c, 0, 0, 30, 30, '#14306a'); Q(c, 1, 1, 28, 28, '#2a6ac8'); Q(c, 4, 4, 22, 22, '#1e4c9a'); Q(c, 1, 1, 28, 3, '#6ab8ff'); el(c, 15, 15, 8, 8, '#0c2050'); el(c, 15, 15, 6, 6, '#5af0ff'); el(c, 13, 13, 2, 2, '#ffffff'); });
const mspA = art('mbk', 30, 27, c => { for (const x of [0, 10, 20]) { tri(c, [[x, 27], [x + 5, 3], [x + 10, 27]], K); tri(c, [[x + 2, 27], [x + 5, 9], [x + 8, 27]], '#ff7a6a'); tri(c, [[x + 5, 9], [x + 8, 27], [x + 5, 27]], '#c83a4a'); } });
const mdA = art('mbdr', 48, 54, c => { Q(c, 4, 0, 40, 54, K); Q(c, 0, 5, 48, 49, K); Q(c, 4, 6, 40, 48, '#dce4fa'); Q(c, 4, 6, 40, 5, '#ffffff'); Q(c, 9, 12, 30, 42, K); Q(c, 11, 14, 26, 40, '#3ac86a'); Q(c, 11, 14, 26, 8, '#b8ffb0'); Q(c, 23, 14, 2, 40, '#1a7a44'); tri(c, [[24, 24], [34, 36], [14, 36]], '#ffffff'); Q(c, 21, 35, 6, 9, '#ffffff'); });
function tileArt(x, y, c) { const px = x * T, py = y * T, e = (a, b) => { const q = at(x + a, y + b); return !solid(q); }, m = state === 'menu';
  if (c === '#') { g.drawImage(mtA((Math.floor(x / 2) * 7 + Math.floor(y / 2) * 3) % 5 === 0 ? 1 : 0), (x % 2) * 30, (y % 2) * 30, 30, 30, px, py, T + .3, T + .3); if (e(0, -1) && y > 0) { PP.rect(px, py, T + .3, 1, K); PP.rect(px, py + 1, T + .3, 1.4, '#ffffff'); } if (e(0, 1) && y < MH - 1) PP.rect(px, py + T - 1, T + .3, 1, K); if (e(-1, 0) && x > 0) PP.rect(px, py, 1, T + .3, K); if (e(1, 0) && x < MW - 1) PP.rect(px + T - 1, py, 1, T + .3, K); }
  else if (c === 'M') { g.drawImage(mgA, 0, 0, 30, 30, px, py, T + .3, T + .3); const gl = .6 + Math.sin(tt * 3 + x * .5 + y * .3) * .4; if (m || e(0, -1)) PP.rect(px, py - .6, T + .3, 2, 'rgba(90,240,255,' + gl + ')'); if (m || e(0, 1)) PP.rect(px, py + T - 1.4, T + .3, 2, 'rgba(90,240,255,' + gl + ')'); if (!m && e(-1, 0)) PP.rect(px - .6, py, 2, T + .3, 'rgba(90,240,255,' + gl + ')'); if (!m && e(1, 0)) PP.rect(px + T - 1.4, py, 2, T + .3, 'rgba(90,240,255,' + gl + ')'); }
  else if (c === '^') { const d = [[0, 1], [0, -1], [1, 0], [-1, 0]].find(([dx, dy]) => solid(at(x + dx, y + dy))) || [0, 1]; ART.put(mspA, px + 5 + d[0] * .6, py + 5 + d[1] * .6, .3334, { rot: Math.atan2(-d[0], d[1]) }); }
  else if (c === 'E') { ART.glow(px + 5, py + 2, 20, '#8aff9a', .5 + Math.sin(tt * 4) * .2); ART.base(mdA, px + 5, py + T + .3, .3334); } }
const asA = [0, 1, 2].map(k => art('mbas' + k, 60, 66, c => { const o = [[0, 5], [5, 0], [0, 0]][k]; [[22, o[0]], [36, o[1]]].forEach(([x, u], i) => { Q(c, x - 6, 42 - u, 13, 18, K); Q(c, x - 4, 43 - u, 9, 13, i ? '#ffffff' : '#c4cce4'); Q(c, x - 8, 54 - u, 18, 11, K); Q(c, x - 6, 56 - u, 14, 5, '#ff8a3a'); Q(c, x - 6, 61 - u, 14, 3, '#5af0ff'); }); Q(c, 5, 25, 14, 22, K); Q(c, 7, 27, 9, 17, '#ff8a3a'); Q(c, 14, 28, 30, 19, K); Q(c, 16, 30, 26, 14, '#ffffff'); Q(c, 16, 40, 26, 4, '#c4cce4'); Q(c, 25, 32, 12, 7, '#3a4a9a'); Q(c, 27, 34, 3, 3, '#ff5a5a'); Q(c, 32, 34, 3, 3, '#8ae06a'); el(c, 30, 17, 19, 17, K); el(c, 30, 17, 16, 14, '#ffffff'); el(c, 24, 8, 7, 3, '#ffffff'); el(c, 35, 18, 13, 10, K); el(c, 35, 18, 11, 8, '#2a6ae8'); el(c, 38, 14, 6, 3, '#a8e4ff'); el(c, 33, 21, 5, 2, '#5a9aff'); line(c, 22, 34, 30, 41, K, 9); line(c, 22, 34, 29, 40, '#e8ecfa', 5); }));
function astro(p) { g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(-p.gx, p.gy)); const mv = p.gr && Math.abs(p.va) > 8; if (p.gr && (p.gx || p.gy < 0 || state === 'menu')) ART.glow(0, 5, 10, '#5af0ff', .6); ART.put(asA[mv ? (Math.sin(p.ph) > 0 ? 0 : 1) : 2], 0, -3.6, .27, { flip: p.face < 0 }); g.restore(); }
const mrA = art('mbrn', 60, 42, c => { for (const x of [10, 50]) { Q(c, x - 2, 6, 5, 12, K); Q(c, x - 9, 4, 19, 5, K); Q(c, x - 7, 5, 15, 2, '#d0d8f4'); } Q(c, 6, 15, 48, 6, K); el(c, 30, 24, 20, 16, K); el(c, 30, 24, 17, 13, '#7a5ac8'); el(c, 24, 16, 9, 4, '#c8a8ff'); el(c, 30, 26, 9, 8, K); });
function droneS(d) { const b = Math.sin(tt * 6 + d.sx); g.save(); g.translate(d.x, d.y + b); if (pl) g.rotate(-camA); ART.glow(0, 1, 14, '#ff5a5a', .45); ART.put(mrA, 0, 0, .27); ART.puff(0, 1, 1.9, '#ff4a4a'); ART.puff(-.5, .5, .7, '#ffffff'); g.restore(); }
const ceA = art('mbcl', 30, 42, c => { Q(c, 9, 0, 12, 8, K); Q(c, 11, 2, 8, 5, '#dce4fa'); Q(c, 3, 6, 24, 35, K); Q(c, 6, 9, 18, 29, '#ffc22b'); Q(c, 6, 9, 5, 29, '#fff0a8'); tri(c, [[18, 13], [9, 25], [14, 25], [12, 35], [21, 22], [16, 22]], K); });
const mbSky = () => { ART.pace(); ART.space('mb', '#3a2a8a', '#8a3a9a'); ART.put(ART.planet(34, '#ff9a5a', 5), 262, 60, 1 / 3); ART.put(ART.planet(9, '#8ad4ff', 2), 40, 48, 1 / 3); };
function render() {
  mbSky();
  if (state === 'menu' || state === 'levels') { for (const s of stars) ART.twinkle(((s.x + tt * 6) % 330 + 330) % 330 - 5, (s.y % 200 + 200) % 200, s.b, tt); }
  if (state === 'menu') { ART.title(['MAGNET BOOTS'], 26, ['#8af0ff'], tt, 3.4); for (let i = 0; i < 9; i++) { tileArt(10 + i, 13, 'M'); } g.save(); g.translate(0, 0); astro({ x: 145 + Math.sin(tt) * 30, y: 126, gx: 0, gy: 1, face: Math.cos(tt) > 0 ? 1 : -1, va: 30, ph: tt * 12, gr: true }); g.restore(); g.save(); g.translate(0, 0); for (let i = 0; i < 9; i++) tileArt(10 + i, 7, 'M'); astro({ x: 175 - Math.sin(tt) * 30, y: 84, gx: 0, gy: -1, face: Math.cos(tt) > 0 ? 1 : -1, va: 30, ph: tt * 12, gr: true }); g.restore(); PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 150, { a: 'c', c: '#fff', sh: K }); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); ART.star(134, 168, 1, .5); PP.text(tot + ' / ' + NL * 3, 144, 165, { c: '#ffd23f', sh: K }); return; }
  if (state === 'levels') { PP.text('STATION DECKS', W / 2, 12, { a: 'c', s: 1.5, c: '#5ae8ff', sh: K }); for (let i = 0; i < NL; i++) { const x = 22 + (i % 4) * 72, y = 34 + Math.floor(i / 4) * 44, n = i + 1, op = n <= S.open, st = S.stars['l' + n] || 0; PP.button(op ? '' : 'LOCKED', x, y, 64, 36, { fill: op ? '#8ad4ff' : '#8ad4ff', disabled: !op }); if (op) { PP.text(String(n), x + 32, y + 5, { a: 'c', s: 1.5, c: K }); for (let k = 0; k < 3; k++) ART.star(x + 20 + k * 12, y + 26, k < st, .45); } } PP.button('BACK', 130, 180, 60, 16); return; }
  // camera
  const ta = Math.PI / 2 - Math.atan2(pl.gy, pl.gx); let da = ta - camA; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; camA += da * .18; camX += (pl.x - camX) * .15; camY += (pl.y - camY) * .15;
  g.save(); g.translate(W / 2, H / 2 + 14); g.rotate(camA); g.translate(-camX, -camY);
  for (const s of stars) ART.twinkle(s.x, s.y, s.b, tt);
  PP.rect(-3, -3, MW * T + 6, MH * T + 6, K); PP.rect(0, 0, MW * T, MH * T, '#2c3270'); for (let y = 0; y < MH; y += 4) for (let x = 0; x < MW; x += 5) { const w = Math.min(50, (MW - x) * T), h = Math.min(40, (MH - y) * T); PP.rect(x * T + 1, y * T + 1, w - 2, h - 2, (x / 5 + y / 4) % 2 ? '#343c80' : '#30367a'); PP.rect(x * T + 1, y * T + 1, w - 2, 1, '#4a549c'); if ((x + y * 3) % 4 === 0 && w > 40 && h > 30) { PP.rect(x * T + 12, y * T + 9, 26, 20, K); PP.rect(x * T + 13, y * T + 10, 24, 18, '#1a1450'); for (let k = 0; k < 5; k++) ART.twinkle(x * T + 15 + (k * 7) % 20, y * T + 12 + (k * 11) % 14, .5, tt + k); PP.rect(x * T + 13, y * T + 10, 24, 1, '#7a88d0'); } else if (w > 40) { PP.rect(x * T + 8, y * T + 22, w - 16, 2, '#4a549c'); PP.rect(x * T + 8, y * T + 26, w - 24, 2, '#262a66'); } }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const c = map[y][x]; if (c !== ' ') tileArt(x, y, c); }
  for (const c of cells) if (!c.got) { const b = Math.sin(tt * 4 + c.x) * 1.2; g.save(); g.translate(c.x, c.y); g.rotate(-camA); ART.glow(0, b, 13, '#ffe27a', .6); ART.put(ceA, 0, b, .27); g.restore(); }
  for (const d of drones) droneS(d);
  if (dead <= 0) astro(pl);
  PP.drawParts();
  g.restore();
  ART.hud(18); PP.text('DECK ' + L + ' ' + LV[L - 1][0], 6, 5, { c: '#5ae8ff' }); PP.text('CELLS ' + got + '/' + cells.length, 150, 5, { c: '#ffd23f' }); PP.text(deaths ? 'X' + deaths : '', 222, 5, { c: '#ff8a8a' }); PP.button('DECKS', 268, 2, 48, 14, { fill: '#c8a4ff' });
  if (Tm < 6 && L <= 3) PP.text(L === 1 ? (PP.isTouch ? 'USE THE BUTTONS TO RUN AND JUMP' : 'ARROWS TO RUN, SPACE OR UP TO JUMP') : L === 2 ? 'WALK INTO GLOWING PANELS TO STICK TO THEM' : 'JUMP UP TO THE MAGNETIC CEILING', W / 2, 24, { a: 'c', c: '#fff', sh: K });
  PP.drawV();
  if (ended && ended.t > .4) { PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)'); ART.panel(36, 26, 248, 150, '#24285c'); PP.rect(37, 27, 246, 24, '#8ae06a'); PP.text('DECK CLEAR!', W / 2, 32, { a: 'c', s: 2, c: K }); for (let k = 0; k < 3; k++) ART.star(W / 2 - 32 + k * 32, 76, k < ended.st && ended.t > .6 + k * .15, 1.1); PP.text('CELLS ' + got + '/' + cells.length + '   FALLS ' + deaths, W / 2, 104, { a: 'c', c: '#fff' }); PP.text('ALL CELLS - 2 STARS', W / 2, 118, { a: 'c', c: '#a8b0e8' }); PP.text('AND NO FALLS - 3 STARS', W / 2, 129, { a: 'c', c: '#a8a8c8' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 150, 80, 20); PP.button('RETRY', 170, 150, 80, 20, { fill: '#8ac8ff' }); }
}
PP.loop(update, render);
