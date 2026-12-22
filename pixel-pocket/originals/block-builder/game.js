/* Block Builder - an original Pixel Pocket building sandbox */
const W = 320, H = 200;
PP.screen(W, H, '#8ad0ff');
const g = PP.x;
const K = '#1e1e2e', T = 8, GW = 96, GH = 21, OY = 14;
const B = ['', 'grass', 'dirt', 'stone', 'brick', 'plank', 'log', 'glass', 'roof', 'door', 'window', 'lamp', 'flower', 'leaves', 'water', 'sand', 'fence', 'white', 'blue'];
const LABEL = { grass: 'GRASS', dirt: 'DIRT', stone: 'STONE', brick: 'BRICK', plank: 'PLANK', log: 'LOG', glass: 'GLASS', roof: 'ROOF', door: 'DOOR', window: 'WINDOW', lamp: 'LAMP', flower: 'FLOWER', leaves: 'LEAVES', water: 'WATER', sand: 'SAND', fence: 'FENCE', white: 'PLASTER', blue: 'TILE', tree: 'TREE', erase: 'ERASE' };
const SOLIDISH = new Set(['grass', 'dirt', 'stone', 'brick', 'plank', 'log', 'glass', 'roof', 'door', 'window', 'leaves', 'sand', 'white', 'blue']);
const PAL = ['brick', 'plank', 'white', 'stone', 'glass', 'window', 'door', 'roof', 'blue', 'log', 'lamp', 'fence', 'flower', 'tree', 'leaves', 'grass', 'dirt', 'sand', 'water', 'erase'];
let world, cam = 0, tool = 'brick', night = false, villagers = [], houses = 0, dirty = true, saveT = 0, palScroll = 0, msg = '', msgT = 0, dragging = false, lastCell = null, nightK = 0;
function blank() { world = []; for (let y = 0; y < GH; y++) { world.push([]); for (let x = 0; x < GW; x++) world[y].push(y >= 17 ? (y === 17 ? 'grass' : y < 20 ? 'dirt' : 'stone') : ''); }
  /* starter scenery */ for (const tx of [6, 30, 70, 88]) plantTree(tx, 16); for (let x = 50; x < 58; x++) { world[17][x] = 'water'; world[18][x] = 'water'; } world[17][49] = 'sand'; world[17][58] = 'sand'; }
function plantTree(x, y) { if (x < 1 || x > GW - 2) return; for (let i = 0; i < 3; i++) if (y - i >= 0) world[y - i][x] = 'log'; for (let dy = -5; dy <= -3; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && !world[yy][xx]) world[yy][xx] = 'leaves'; } if (!world[y - 6]?.[x] && y - 6 >= 0) world[y - 6][x] = 'leaves'; }
const saved = PP.load('block-builder', null); if (saved && saved.w && saved.w.length === GH) world = saved.w; else blank();
function persist() { PP.save('block-builder', { w: world }); }
function findHouses() { const seen = new Set(), rooms = [];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { if (world[y][x] !== 'door' || (y > 0 && world[y - 1][x] === 'door')) continue;
    for (const dx of [-1, 1]) { const sx = x + dx, sy = y; if (sx < 0 || sx >= GW || world[sy][sx] || seen.has(sx + ',' + sy)) continue; const q = [[sx, sy]], reg = new Set([sx + ',' + sy]); let leak = false;
      while (q.length && reg.size < 200) { const [cx, cy] = q.pop(); for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + ax, ny = cy + ay; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) { leak = true; continue; } const b = world[ny][nx]; if (SOLIDISH.has(b) || b === 'water') continue; const k = nx + ',' + ny; if (!reg.has(k)) { reg.add(k); q.push([nx, ny]); } } }
      reg.forEach(k => seen.add(k)); if (!leak && reg.size >= 4 && reg.size < 200) { const cells = [...reg].map(k => k.split(',').map(Number)); const floorY = Math.max(...cells.map(c => c[1])); const xs = cells.filter(c => c[1] === floorY).map(c => c[0]); rooms.push({ cells, floorY, x0: Math.min(...xs), x1: Math.max(...xs), size: reg.size, lit: [...reg].some(k => { const [a, b2] = k.split(',').map(Number); return world[b2][a] === 'lamp'; }) }); } } }
  return rooms; }
function refresh() { const rooms = findHouses(); roomList = rooms; const before = houses; houses = rooms.length; while (villagers.length < rooms.length) villagers.push({ x: 0, dir: 1, room: null, col: PP.pick(['#ff5a6a', '#4a9ae0', '#5ad06a', '#b06ae0', '#ff9a3a']), hair: PP.pick(['#3a2a1a', '#e0c060', '#c04a2a', '#2a2a3a']), bob: 0, new: 1 }); villagers.length = rooms.length;
  villagers.forEach((v, i) => { const r = rooms[i]; if (!v.room || v.room.floorY !== r.floorY || v.room.x0 !== r.x0) { v.x = (r.x0 + r.x1) / 2 * T + 4; } v.room = r; });
  if (houses > before && before >= 0 && !firstRefresh) { msg = 'A VILLAGER MOVED IN!'; msgT = 2; PP.sfx('win'); PP.burst(160, 80, 20, ['#ffd23f', '#ff8a9a', '#fff'], 80, .7, 40); } firstRefresh = false; }
let firstRefresh = true, roomList = [];
function place(cx, cy) { if (cx < 0 || cy < 0 || cx >= GW || cy >= GH) return; const k = cx + ',' + cy + tool; if (lastCell === k) return; lastCell = k;
  if (tool === 'erase') { if (!world[cy][cx]) return; if (world[cy][cx] === 'door') { if (world[cy - 1]?.[cx] === 'door') world[cy - 1][cx] = ''; if (world[cy + 1]?.[cx] === 'door') world[cy + 1][cx] = ''; } world[cy][cx] = ''; PP.sfx('tick'); PP.burst(cx * T + 4 - cam, cy * T + 4 + OY, 4, ['#c8b090', '#8a7a6a'], 40, .3, 120); }
  else if (tool === 'tree') { plantTree(cx, cy); PP.sfx('pop'); }
  else if (tool === 'door') { if (cy < 1) return; world[cy][cx] = 'door'; world[cy - 1][cx] = 'door'; PP.sfx('hit'); }
  else { if (world[cy][cx] === tool) return; world[cy][cx] = tool; PP.sfx('pop'); }
  dirty = true; saveT = 1; }
const MUS_G = PP.genSong('block-builder', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; nightK += ((night ? 1 : 0) - nightK) * Math.min(1, dt * 3);
  if (dirty) { refresh(); dirty = false; } if (saveT > 0) { saveT -= dt; if (saveT <= 0) persist(); }
  /* toolbar */ const PW = 15, visible = 17; for (let i = 0; i < visible; i++) { const pi = i + palScroll; if (pi >= PAL.length) break; if (PP.tapped(18 + i * 17, 184, 16, 16)) { tool = PAL[pi]; PP.sfx('click'); return; } }
  if (PP.tapped(2, 184, 14, 16)) { palScroll = Math.max(0, palScroll - 4); return; } if (PP.tapped(W - 16, 184, 14, 16)) { palScroll = Math.min(PAL.length - visible, palScroll + 4); return; }
  if (PP.tapped(W - 46, 1, 44, 12)) { night = !night; PP.sfx('click'); return; }
  if (PP.tapped(W - 94, 1, 44, 12)) { if (confirmClear) { blank(); dirty = true; persist(); confirmClear = 0; msg = 'FRESH LAND!'; msgT = 1.2; } else { confirmClear = 2; msg = 'TAP CLEAR AGAIN TO RESET'; msgT = 2; } return; } if (confirmClear > 0) confirmClear -= dt;
  /* scroll */ let sc = 0; if (PP.down('ArrowLeft', 'KeyA') || (PP.ptr.down && PP.inRect(PP.ptr, 0, OY, 14, 168))) sc -= 1; if (PP.down('ArrowRight', 'KeyD') || (PP.ptr.down && PP.inRect(PP.ptr, W - 14, OY, 14, 168))) sc += 1; cam = PP.clamp(cam + sc * 160 * dt, 0, GW * T - W);
  /* place */ const p = PP.ptr; if (p.down && p.y > OY && p.y < 182 && p.x > 14 && p.x < W - 14) { const cx = Math.floor((p.x + cam) / T), cy = Math.floor((p.y - OY) / T); place(cx, cy); } if (!p.down) lastCell = null;
  for (let i = 1; i <= 9; i++) if (PP.hit('Digit' + i)) tool = PAL[i - 1]; if (PP.hit('KeyE')) tool = 'erase'; if (PP.hit('KeyN')) night = !night;
  villagers.forEach(v => { if (!v.room) return; v.bob += dt * 6; v.x += v.dir * 14 * dt; const minX = v.room.x0 * T + 3, maxX = (v.room.x1 + 1) * T - 3; if (v.x < minX) { v.x = minX; v.dir = 1; } if (v.x > maxX) { v.x = maxX; v.dir = -1; } if (Math.random() < dt * .3) v.dir *= -1; });
}
let confirmClear = 0;
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; r = Math.round(r * k); gg = Math.round(gg * k); b = Math.round(b * k); return `rgb(${r},${gg},${b})`; }
function drawBlock(b, px, py, x, y, icon) { const R = (a, c, w, h, col) => { g.fillStyle = col; g.fillRect(px + a, py + c, w, h); }; const nk = icon ? 1 : 1 - nightK * .55; const C = (h) => nk === 1 ? h : shade(h, nk);
  const above = icon ? '' : (y > 0 ? world[y - 1][x] : '');
  switch (b) {
    case 'grass': R(0, 0, 8, 8, C('#8a5a3a')); R(0, 0, 8, 3, C('#5ab04a')); R(1, 3, 2, 1, C('#5ab04a')); R(5, 3, 1, 1, C('#5ab04a')); R(0, 0, 8, 1, C('#8ad06a')); break;
    case 'dirt': R(0, 0, 8, 8, C('#8a5a3a')); R(2, 2, 1, 1, C('#6a4a2a')); R(5, 5, 2, 1, C('#6a4a2a')); break;
    case 'stone': R(0, 0, 8, 8, C('#8a8a9a')); R(0, 0, 8, 1, C('#a8a8b8')); R(1, 4, 3, 1, C('#6a6a7a')); R(5, 2, 2, 1, C('#6a6a7a')); break;
    case 'brick': R(0, 0, 8, 8, C('#c05a3a')); R(0, 3, 8, 1, C('#e0c0a0')); R(0, 7, 8, 1, C('#e0c0a0')); R(3, 0, 1, 3, C('#e0c0a0')); R(6, 4, 1, 3, C('#e0c0a0')); R(0, 0, 3, 1, C('#e07a5a')); break;
    case 'plank': R(0, 0, 8, 8, C('#c8965a')); R(0, 3, 8, 1, C('#8a6a3a')); R(0, 7, 8, 1, C('#8a6a3a')); R(2, 1, 1, 1, C('#8a6a3a')); R(6, 5, 1, 1, C('#8a6a3a')); break;
    case 'log': R(0, 0, 8, 8, C('#7a4a2a')); R(2, 0, 1, 8, C('#5a3a1a')); R(5, 0, 1, 8, C('#9a6a3a')); break;
    case 'glass': R(0, 0, 8, 8, nightK > .5 ? '#ffe080' : '#b0e0ff'); R(0, 0, 8, 1, '#ffffff88'); R(0, 0, 1, 8, '#ffffff88'); R(5, 2, 1, 1, '#fff'); R(0, 7, 8, 1, C('#7aa0c0')); R(7, 0, 1, 8, C('#7aa0c0')); break;
    case 'window': R(0, 0, 8, 8, C('#8a5a3a')); R(1, 1, 6, 6, nightK > .5 ? '#ffd060' : '#b0e0ff'); R(3, 1, 2, 6, C('#8a5a3a')); R(1, 3, 6, 1, C('#8a5a3a')); break;
    case 'roof': { const edgeL = !icon && x > 0 && !world[y][x - 1] && !above, edgeR = !icon && x < GW - 1 && !world[y][x + 1] && !above; R(0, 0, 8, 8, C('#d04a4a')); R(0, 3, 8, 1, C('#a03a3a')); R(0, 7, 8, 1, C('#a03a3a')); R(0, 0, 8, 1, C('#ff7a6a')); if (edgeL) { g.clearRect && 0; R(0, 0, 4, 4, '#00000000'); g.fillStyle = skyAt(py); g.beginPath(); g.moveTo(px, py); g.lineTo(px + 8, py); g.lineTo(px, py + 8); g.fill(); } if (edgeR) { g.fillStyle = skyAt(py); g.beginPath(); g.moveTo(px, py); g.lineTo(px + 8, py); g.lineTo(px + 8, py + 8); g.fill(); } break; }
    case 'door': { const top = icon || world[y - 1]?.[x] !== 'door'; R(0, 0, 8, 8, C('#8a5a3a')); R(1, top ? 1 : 0, 6, top ? 7 : 8, C('#b07a4a')); if (top) R(2, 2, 4, 3, C('#8a5a3a')); else R(5, 2, 1, 1, '#ffd23f'); break; }
    case 'lamp': R(3, 3, 2, 5, C('#3a3a4a')); R(2, 0, 4, 3, nightK > .3 ? '#ffe060' : C('#d0d0c0')); R(2, 0, 4, 1, C('#3a3a4a')); break;
    case 'flower': R(3, 4, 1, 4, C('#3a8a3a')); R(4, 6, 2, 1, C('#3a8a3a')); const fc = ['#ff5a8a', '#ffd23f', '#b06ae0', '#fff'][(x * 7 + y) % 4]; R(2, 1, 3, 3, C(fc)); R(3, 2, 1, 1, C('#ffd23f')); break;
    case 'leaves': R(0, 0, 8, 8, C('#3a9a3a')); R(1, 1, 2, 2, C('#5ac05a')); R(5, 4, 2, 2, C('#5ac05a')); R(3, 6, 1, 1, C('#2a7a2a')); break;
    case 'water': R(0, 0, 8, 8, C('#3a8ad0')); if (!above || icon) { R(0, 0, 8, 2, C('#7ac0f0')); R(Math.floor(PP.time * 4 + x * 3) % 8, 0, 2, 1, '#fff'); } break;
    case 'sand': R(0, 0, 8, 8, C('#e8d08a')); R(2, 2, 1, 1, C('#c8b06a')); R(5, 5, 1, 1, C('#c8b06a')); break;
    case 'fence': R(1, 2, 2, 6, C('#e8e0d0')); R(5, 2, 2, 6, C('#e8e0d0')); R(0, 4, 8, 1, C('#c8c0b0')); R(0, 6, 8, 1, C('#c8c0b0')); break;
    case 'white': R(0, 0, 8, 8, C('#f0e8d8')); R(0, 7, 8, 1, C('#d8d0c0')); R(3, 3, 1, 1, C('#e0d8c8')); break;
    case 'blue': R(0, 0, 8, 8, C('#4a8ac8')); R(0, 0, 4, 4, C('#6aa8e0')); R(4, 4, 4, 4, C('#6aa8e0')); break;
    case 'tree': R(3, 4, 2, 4, '#7a4a2a'); R(1, 0, 6, 5, '#3a9a3a'); R(2, 1, 2, 1, '#5ac05a'); break;
    case 'erase': R(1, 1, 6, 6, '#ff8f8f'); R(2, 3, 4, 2, '#fff'); break; } }
function skyAt(py) { const t = PP.clamp(py / H, 0, 1); const day = [138 - 40 * t, 208 - 20 * t, 255 - 10 * t], nt = [26 + 20 * t, 30 + 30 * t, 70 + 40 * t]; const c = day.map((d, i) => Math.round(d + (nt[i] - d) * nightK)); return `rgb(${c[0]},${c[1]},${c[2]})`; }
function draw() {
  for (let y = 0; y < H; y += 4) { g.fillStyle = skyAt(y); g.fillRect(0, y, W, 4); }
  if (nightK > .05) { g.globalAlpha = nightK; g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect((i * 83 - cam * .1 + 1000) % W, (i * 37) % 100 + OY, 1, 1); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(260, 40, 10, 0, 7); g.fill(); g.globalAlpha = 1; }
  g.globalAlpha = 1 - nightK; g.fillStyle = '#ffe680'; g.beginPath(); g.arc(260, 40, 12, 0, 7); g.fill(); g.globalAlpha = 1;
  g.fillStyle = shade('#7ab0d8', 1 - nightK * .6); for (let i = 0; i < 12; i++) { const bx = i * 40 - (cam * .3) % 40, h = 20 + (i * 17) % 30; g.beginPath(); g.moveTo(bx - 20, 160); g.lineTo(bx + 10, 160 - h - 30); g.lineTo(bx + 40, 160); g.fill(); }
  const c0 = Math.floor(cam / T), c1 = Math.min(GW - 1, c0 + W / T + 1);
  for (const r of roomList) { for (const [x, y] of r.cells) { const px = x * T - Math.round(cam), py = y * T + OY; if (px < -8 || px > W) continue; g.fillStyle = nightK > .5 ? (r.lit ? '#d8b070' : '#5a4a5a') : '#efe0c0'; g.fillRect(px, py, T, T); g.fillStyle = nightK > .5 ? (r.lit ? '#c8a060' : '#4a3a4a') : '#e4d0a8'; if ((x + y) % 2) g.fillRect(px + 3, py, 2, T); } }
  for (let y = 0; y < GH; y++) for (let x = c0; x <= c1; x++) { const b = world[y][x]; if (b) drawBlock(b, x * T - Math.round(cam), y * T + OY, x, y); }
  /* glow */ if (nightK > .3) { g.globalCompositeOperation = 'lighter'; for (let y = 0; y < GH; y++) for (let x = c0; x <= c1; x++) { const b = world[y][x]; if (b === 'lamp' || b === 'window' || b === 'glass') { g.fillStyle = `rgba(255,200,80,${(b === 'lamp' ? .25 : .1) * nightK})`; g.beginPath(); g.arc(x * T - cam + 4, y * T + OY + 3, b === 'lamp' ? 16 : 9, 0, 7); g.fill(); } } g.globalCompositeOperation = 'source-over'; }
  /* villagers */ villagers.forEach(v => { if (!v.room) return; const px = Math.round(v.x - cam), py = (v.room.floorY + 1) * T + OY, b = Math.abs(Math.sin(v.bob)) > .5 ? 1 : 0; g.fillStyle = K; g.fillRect(px - 3, py - 12 - b, 6, 12); g.fillStyle = '#f4c8a0'; g.fillRect(px - 2, py - 11 - b, 4, 4); g.fillStyle = v.hair; g.fillRect(px - 2, py - 12 - b, 4, 2); g.fillStyle = v.col; g.fillRect(px - 2, py - 7 - b, 4, 4); g.fillStyle = '#3a3a5a'; g.fillRect(px - 2, py - 3, 1, 3); g.fillRect(px + 1, py - 3, 1, 3); g.fillStyle = K; g.fillRect(px + (v.dir > 0 ? 0 : -1), py - 10 - b, 1, 1); });
  /* preview */ const p = PP.ptr; if (!PP.isTouch && p.y > OY && p.y < 182 && p.x > 14 && p.x < W - 14) { const cx = Math.floor((p.x + cam) / T), cy = Math.floor((p.y - OY) / T); g.strokeStyle = '#ffffffcc'; g.strokeRect(cx * T - cam + .5, cy * T + OY + .5, T - 1, (tool === 'door' ? -T : 0) + T - 1); if (tool === 'door') g.strokeRect(cx * T - cam + .5, (cy - 1) * T + OY + .5, T - 1, 2 * T - 1); }
  PP.drawParts();
  /* scroll arrows */ g.fillStyle = '#00000033'; g.fillRect(0, OY, 14, 168); g.fillRect(W - 14, OY, 14, 168); PP.text('<', 7, 96, { a: 'c', c: '#fff' }); PP.text('>', W - 7, 96, { a: 'c', c: '#fff' });
  /* top bar */ g.fillStyle = '#1e1e2ecc'; g.fillRect(0, 0, W, OY); PP.text('BLOCK BUILDER', 4, 4, { c: '#ffd23f' }); PP.text('HOUSES ' + houses + '  VILLAGERS ' + villagers.length, 90, 4, { c: '#fff' }); PP.button('CLEAR', W - 94, 1, 44, 12); PP.button(night ? 'DAY' : 'NIGHT', W - 46, 1, 44, 12);
  /* palette */ g.fillStyle = '#1e1e2e'; g.fillRect(0, 182, W, 18); PP.text('<', 9, 189, { a: 'c', c: palScroll > 0 ? '#fff' : '#555' }); PP.text('>', W - 9, 189, { a: 'c', c: palScroll < PAL.length - 17 ? '#fff' : '#555' });
  for (let i = 0; i < 17; i++) { const pi = i + palScroll; if (pi >= PAL.length) break; const x = 18 + i * 17, b = PAL[pi]; PP.box(x, 184, 16, 16, tool === b ? '#ffd23f' : '#3a3a4a', '#000'); g.save(); g.translate(x + 4, 188); drawBlock(b, 0, 0, 0, 0, true); g.restore(); }
  PP.text(LABEL[tool], W / 2, 172, { a: 'c', c: '#fff', sh: K });
  if (houses === 0 && msgT <= 0) PP.text('TIP: BUILD WALLS, A ROOF AND A DOOR TO GET A VILLAGER', W / 2, 20, { a: 'c', c: '#fff', sh: K });
  if (msgT > 0) { const w = PP.tw(msg) + 10; PP.box(W / 2 - w / 2, 18, w, 14, K, '#ffd23f'); PP.text(msg, W / 2, 22, { a: 'c', c: '#ffd23f' }); }
}
PP.loop(update, draw);
