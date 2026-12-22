/* Sand Castle - an original Pixel Pocket game */
const W = 320, H = 200, GW = 160, GH = 100;
PP.screen(W, H, '#8ad8ff');
const g = PP.x, K = '#10202a';
let S = PP.load('sand-castle', { open: 1, stars: {} });
const save = () => PP.save('sand-castle', S);
const E = 0, DRY = 1, WET = 2, WAT = 3, ROCK = 4, FLAG = 5;
// levels: beach surface y at x (via points), sea level, flags, rocks, waves, budgets
const LV = [
  { n: 'FIRST TIDE', pts: [[0, 66], [90, 74], [160, 90]], sea: 84, flags: [70], rocks: [], waves: [3, 5], dry: 112, wet: 83 },
  { n: 'LOW BEACH', pts: [[0, 72], [100, 80], [160, 92]], sea: 86, flags: [56], rocks: [], waves: [2, 3, 5], dry: 112, wet: 100 },
  { n: 'ROCKY POINT', pts: [[0, 66], [80, 76], [160, 92]], sea: 85, flags: [62], rocks: [[96, 74, 6, 6]], waves: [3, 6, 6], dry: 100, wet: 100 },
  { n: 'TWIN TOWERS', pts: [[0, 68], [100, 76], [160, 92]], sea: 85, flags: [40, 82], rocks: [], waves: [2, 4, 6], dry: 125, wet: 116 },
  { n: 'FLAT SANDS', pts: [[0, 78], [120, 82], [160, 92]], sea: 86, flags: [60], rocks: [], waves: [2, 2, 4, 4], dry: 125, wet: 116 },
  { n: 'TIDE POOL', pts: [[0, 64], [60, 72], [70, 80], [96, 80], [104, 74], [160, 92]], sea: 85, flags: [44], rocks: [], waves: [5, 7, 8], dry: 112, wet: 116 },
  { n: 'STORMY DAY', pts: [[0, 66], [90, 76], [160, 92]], sea: 85, flags: [66], rocks: [], waves: [4, 7, 9, 10], dry: 137, wet: 133 },
  { n: 'LIGHTHOUSE', pts: [[0, 62], [70, 72], [160, 92]], sea: 85, flags: [50], rocks: [[84, 66, 8, 12], [120, 80, 5, 6]], waves: [7, 9, 11], dry: 112, wet: 116 },
  { n: 'THREE FLAGS', pts: [[0, 66], [110, 78], [160, 92]], sea: 86, flags: [30, 62, 94], rocks: [], waves: [3, 5, 7], dry: 150, wet: 150 },
  { n: 'NARROW SPIT', pts: [[0, 82], [40, 74], [80, 74], [110, 84], [160, 92]], sea: 86, flags: [60], rocks: [], waves: [2, 4, 6, 7], dry: 125, wet: 133 },
  { n: 'BIG SWELL', pts: [[0, 64], [90, 76], [160, 92]], sea: 85, flags: [58], rocks: [], waves: [8, 11, 13], dry: 150, wet: 150 },
  { n: 'KING TIDE', pts: [[0, 66], [100, 78], [160, 92]], sea: 86, flags: [36, 76], rocks: [[110, 76, 6, 8]], waves: [6, 8, 10, 12, 14], dry: 175, wet: 166 }];
const NL = LV.length;
let state = 'menu', L = 1, G = new Uint8Array(GW * GH), shade = new Uint8Array(GW * GH), soak = new Uint8Array(GW * GH), flags = [], tool = WET, dryL, wetL, phase, waveI, waveT, seaY, tt = 0, ended = null, frame = 0, wet = false, splash = [];
const off = document.createElement('canvas'); off.width = GW; off.height = GH; const ox = off.getContext('2d'); const img = ox.createImageData(GW, GH);
const id = (x, y) => y * GW + x;
function surf(lv, x) { const p = lv.pts; for (let i = 0; i < p.length - 1; i++) if (x >= p[i][0] && x <= p[i + 1][0]) { const t = (x - p[i][0]) / (p[i + 1][0] - p[i][0] || 1); return Math.round(p[i][1] + (p[i + 1][1] - p[i][1]) * t); } return p[p.length - 1][1]; }
function load(n) { L = n; const lv = LV[n - 1]; G.fill(0); soak.fill(0); for (let i = 0; i < G.length; i++) shade[i] = Math.random() * 255;
  for (let x = 0; x < GW; x++) { const s = surf(lv, x); for (let y = s; y < GH; y++) G[id(x, y)] = y < s + 2 ? DRY : WET; }
  lv.rocks.forEach(([rx, ry, rw, rh]) => { for (let y = ry; y < ry + rh; y++) for (let x = rx; x < rx + rw; x++) if (Math.hypot((x - rx - rw / 2) / rw, (y - ry - rh / 2) / rh) < .62) G[id(x, y)] = ROCK; });
  flags = lv.flags.map(fx => { const s = surf(lv, fx); for (let y = s - 9; y < s; y++) G[id(fx, y)] = FLAG; return { x: fx, y: s - 9, base: s, wet: false }; });
  seaY = lv.sea; fillSea(); dryL = lv.dry; wetL = lv.wet; phase = 'build'; waveI = 0; waveT = 0; ended = null; tool = WET; state = 'play'; }
function fillSea() { for (let x = GW - 8; x < GW; x++) for (let y = 0; y < GH; y++) { const i = id(x, y); if (y >= seaY && G[i] === E) G[i] = WAT; else if (y < seaY && G[i] === WAT) G[i] = E; } }
function sim() { frame++; const dir = frame & 1;
  for (let y = GH - 2; y >= 0; y--) for (let k = 0; k < GW; k++) { const x = dir ? k : GW - 1 - k, i = id(x, y), c = G[i]; if (c === E || c === ROCK || c === FLAG) continue; const b = i + GW;
    if (c === DRY) { if (G[b] === E || G[b] === WAT) { G[i] = G[b]; G[b] = DRY; continue; } const s = Math.random() < .5 ? -1 : 1; for (const d of [s, -s]) { const nx = x + d; if (nx < 0 || nx >= GW) continue; const nb = b + d; if ((G[nb] === E || G[nb] === WAT) && G[i + d] !== ROCK && G[i + d] !== FLAG) { G[i] = G[nb]; G[nb] = DRY; break; } }
      // water soaks into dry sand
      if (G[i - GW] === WAT && Math.random() < .02) { G[i - GW] = E; G[i] = WET; } continue; }
    if (c === WET) { if (G[b] === E || G[b] === WAT) { G[i] = G[b]; G[b] = WET; continue; }
      // erosion by water: wet sand next to water slowly loosens
      let touch = 0; if (x > 0 && G[i - 1] === WAT) touch++; if (x < GW - 1 && G[i + 1] === WAT) touch++; if (y > 0 && G[i - GW] === WAT) touch++; if (touch && phase === 'waves' && Math.random() < .012 * touch) { soak[i]++; if (soak[i] > 1) G[i] = DRY; } continue; }
    if (c === WAT) { if (G[b] === E) { G[b] = WAT; G[i] = E; continue; } const s = Math.random() < .5 ? -1 : 1; let moved = false; for (const d of [s, -s]) { const nx = x + d; if (nx < 0 || nx >= GW) continue; if (G[b + d] === E) { G[b + d] = WAT; G[i] = E; moved = true; break; } } if (moved) continue; for (const d of [s, -s]) { const nx = x + d; if (nx < 0 || nx >= GW) continue; if (G[i + d] === E) { let k = 1; while (k < 5 && x + d * (k + 1) >= 0 && x + d * (k + 1) < GW && G[i + d * (k + 1)] === E) k++; G[i + d * k] = WAT; G[i] = E; moved = true; break; } if (G[i + d] === DRY && Math.random() < .08) { G[i + d] = WAT; G[i] = DRY; moved = true; break; } } } }
  // the sea at the right edge
  if (phase === 'waves') { const w = waveLift(waveI); const t = waveT; let lift = 0; if (t < 2.6) lift = w * Math.sin(t / 2.6 * Math.PI / 2); else if (t < 3.6) lift = w; else if (t < 6.4) lift = w * Math.cos((t - 3.6) / 2.8 * Math.PI / 2); seaY = LV[L - 1].sea - Math.round(lift); }
  
  fillSea(); for (let y = 0; y < GH; y++) { const i = id(GW - 9, y); if (y < seaY && G[i] === WAT && phase === 'waves' && waveT > 3.6 && Math.random() < .5) G[i] = E; }
  // flag check
  for (const f of flags) { if (f.wet) continue; for (let y = f.y; y < f.base + 1; y++) for (const dx of [-1, 1]) { const xx = f.x + dx; if (xx >= 0 && xx < GW && G[id(xx, y)] === WAT) { f.wet = true; } } if (f.wet) { PP.sfx('lose'); for (let k = 0; k < 10; k++) splash.push({ x: f.x * 2, y: f.y * 2, vx: (Math.random() - .5) * 60, vy: -Math.random() * 60, t: .8 }); } } }
function waveLift(k) { const lv = LV[L - 1]; return lv.sea - (Math.min(...flags.map(f => f.base)) - lv.waves[k]); }
function pour(px, py) { const gx = Math.floor(px / 2), gy = Math.floor(py / 2); let n = 0; for (let k = 0; k < 10; k++) { const x = gx + Math.round((Math.random() - .5) * 5), y = gy + Math.round((Math.random() - .5) * 5); if (x < 0 || x >= GW - 10 || y < 0 || y >= GH) continue; const i = id(x, y); if (G[i] !== E) continue; if (tool === DRY && dryL > 0) { G[i] = DRY; dryL--; n++; } else if (tool === WET && wetL > 0) { G[i] = WET; wetL--; n++; } } if (n && frame % 6 === 0) PP.tone({ n: 1, f: 3000, e: 1500, d: .04, v: .03 }); }
const MUS_G = PP.genSong('sand-castle', true);
function update(dt) { PP.playSong(MUS_G); tt += dt; splash.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 160 * dt; s.t -= dt; }); splash = splash.filter(s => s.t > 0);
  if (state === 'menu') { if (PP.tapped(110, 130, 100, 22) || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'levels'; } return; }
  if (state === 'levels') { for (let i = 0; i < NL; i++) { const x = 16 + (i % 4) * 74, y = 34 + Math.floor(i / 4) * 44, n = i + 1; if (PP.tapped(x, y, 66, 38) && n <= S.open) { PP.sfx('click'); load(n); } } if (PP.tapped(130, 178, 60, 16) || PP.hit('Escape')) state = 'menu'; return; }
  if (ended) { ended.t += dt; sim(); if (ended.t > 1) { if (ended.win && L < NL && (PP.tapped(60, 150, 64, 20) || PP.hit(' ', 'Enter'))) { PP.sfx('click'); load(L + 1); } else if (PP.tapped(128, 150, 64, 20) || PP.hit('r')) { PP.sfx('click'); load(L); } else if (PP.tapped(196, 150, 64, 20) || PP.hit('Escape')) { PP.sfx('click'); state = 'levels'; } } return; }
  if (PP.tapped(276, 4, 40, 14) || PP.hit('Escape')) { state = 'levels'; return; }
  if (PP.tapped(232, 4, 40, 14) || PP.hit('r')) { load(L); return; }
  if (PP.tapped(4, 4, 56, 14) || PP.hit('1')) { tool = WET; PP.sfx('tick'); return; }
  if (PP.tapped(64, 4, 56, 14) || PP.hit('2')) { tool = DRY; PP.sfx('tick'); return; }
  if (phase === 'build' && (PP.tapped(124, 4, 104, 14) || PP.hit(' ', 'Enter'))) { phase = 'waves'; waveI = 0; waveT = 0; PP.tone({ f: 200, e: 120, d: .8, w: 'sine', v: .12 }); return; }
  if (PP.ptr.down && PP.ptr.y > 22) pour(PP.ptr.x, PP.ptr.y);
  if (phase === 'waves') { waveT += dt; if (Math.abs(waveT - 1.4) < dt) PP.tone({ n: 1, f: 600, e: 200, d: 1.2, v: .08 }); if (waveT > 8.4) { waveI++; waveT = 0; if (waveI >= LV[L - 1].waves.length) phase = 'settle'; } }
  if (phase === 'settle') { waveT += dt; if (waveT > 2.5) finish(); }
  sim(); if (flags.some(f => f.wet)) { ended = { win: false, t: 0 }; }
}
function finish() { const lv = LV[L - 1], left = (dryL + wetL) / (lv.dry + lv.wet), st = left >= .55 ? 3 : left >= .3 ? 2 : 1; ended = { win: true, st, t: 0, left: Math.round(left * 100) }; S.stars['l' + L] = Math.max(S.stars['l' + L] || 0, st); S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); PP.sfx('win'); }
function paint() { const d = img.data; for (let i = 0; i < G.length; i++) { const c = G[i], s = shade[i] / 255, o = i * 4; let r = 0, gg = 0, b = 0, a = 255;
    if (c === E) a = 0; else if (c === DRY) { r = 232 + s * 16; gg = 200 + s * 18; b = 120 + s * 20; } else if (c === WET) { r = 158 + s * 14; gg = 120 + s * 12; b = 72 + s * 10; if (soak[i]) { r -= 20; gg -= 16; } } else if (c === WAT) { const top = i >= GW && G[i - GW] === E; r = top ? 220 : 58 + s * 10; gg = top ? 240 : 138 + s * 12; b = top ? 255 : 232; a = top ? 255 : 220; } else if (c === ROCK) { r = 120 + s * 30; gg = 120 + s * 30; b = 130 + s * 30; } else if (c === FLAG) { r = 240; gg = 240; b = 240; }
    d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = a; } ox.putImageData(img, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(off, 0, 0, W, H); }
function sky() { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6ac8ff'); gr.addColorStop(1, '#d8f4ff'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#fff8c0'; g.beginPath(); g.arc(270, 40, 14, 0, 7); g.fill(); for (let i = 0; i < 3; i++) { const x = (i * 130 + tt * 4) % 380 - 40, y = 30 + i * 16; g.fillStyle = '#ffffffd0'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.arc(x + 10, y - 3, 10, 0, 7); g.arc(x + 20, y, 8, 0, 7); g.fill(); } }
function render() { sky();
  if (state === 'menu') { g.fillStyle = '#e8c878'; g.fillRect(0, 150, W, 50); g.fillStyle = '#3a8ae8'; g.fillRect(250, 160 + Math.sin(tt * 2) * 3, 70, 40); const cx = 160; g.fillStyle = '#c8a058'; g.fillRect(cx - 40, 118, 80, 34); g.fillRect(cx - 48, 100, 18, 52); g.fillRect(cx + 30, 100, 18, 52); g.fillRect(cx - 12, 92, 24, 30); for (const x of [cx - 48, cx - 42, cx - 36, cx + 30, cx + 36, cx + 42, cx - 12, cx - 6, cx]) g.fillRect(x, (x > cx - 14 && x < cx + 14) ? 88 : 96, 5, 5); g.fillStyle = '#8a6a3a'; g.fillRect(cx - 6, 136, 12, 16); PP.rect(cx, 74, 1, 18, '#fff'); g.fillStyle = '#ff5a5a'; g.beginPath(); g.moveTo(cx + 1, 74); g.lineTo(cx + 12, 78); g.lineTo(cx + 1, 82); g.fill(); PP.text('SAND', W / 2, 14, { a: 'c', s: 3, c: '#fff', sh: K }); PP.text('CASTLE', W / 2, 40, { a: 'c', s: 2, c: '#ffd27a', sh: K }); PP.button('PLAY', 110, 130 + 34, 100, 22); return; }
  if (state === 'levels') { g.fillStyle = '#0006'; g.fillRect(0, 0, W, H); PP.text('CHOOSE A BEACH', W / 2, 10, { a: 'c', s: 1.5, c: '#fff', sh: K }); for (let i = 0; i < NL; i++) { const x = 16 + (i % 4) * 74, y = 34 + Math.floor(i / 4) * 44, n = i + 1, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 66, 38, op ? '#c8a058' : '#5a5a6a', op ? '#fff3c0' : '#7a7a8a'); PP.text(op ? n + '. ' + LV[i].n.split(' ')[0] : '-', x + 33, y + 6, { a: 'c', c: '#fff', sh: K }); PP.text(op ? LV[i].waves.length + ' WAVES' : '', x + 33, y + 16, { a: 'c', c: '#fff3c0' }); for (let k = 0; k < 3; k++) PP.text('★', x + 23 + k * 8, y + 27, { c: k < st ? '#ffd23f' : '#5a4a3a' }); } PP.button('BACK', 130, 178, 60, 16); return; }
  paint();
  flags.forEach(f => { const x = f.x * 2 + 1, y = f.y * 2; g.fillStyle = f.wet ? '#8a8a9a' : '#ff5a5a'; const wv = Math.sin(tt * 6 + f.x) * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 11, y + 3 + wv); g.lineTo(x, y + 7); g.fill(); });
  splash.forEach(s => PP.rect(s.x, s.y, 2, 2, '#c8f0ff'));
  // UI
  PP.rect(0, 0, W, 22, '#0006');
  PP.button('WET ' + wetL, 4, 4, 56, 14, { fill: tool === WET ? '#b08a52' : '#6a5a3a', hover: '#c09a62' }); PP.button('DRY ' + dryL, 64, 4, 56, 14, { fill: tool === DRY ? '#f0d890' : '#8a7a5a', hover: '#f8e0a0' });
  if (phase === 'build') PP.button('BRING THE TIDE', 124, 4, 104, 14, { fill: '#6ac8ff', hover: '#8ad8ff' }); else PP.text(phase === 'waves' ? 'WAVE ' + (waveI + 1) + ' OF ' + LV[L - 1].waves.length : 'CALM AGAIN...', 176, 7, { a: 'c', c: '#fff', sh: K });
  PP.button('RESET', 232, 4, 40, 14, { fill: '#c8b898', hover: '#e0d0b0' }); PP.button('MENU', 276, 4, 40, 14, { fill: '#8a7aa8', hover: '#aa9ac8' });
  if (phase === 'build') { PP.text(L + '. ' + LV[L - 1].n, 6, 28, { c: '#fff', sh: K }); PP.text(LV[L - 1].waves.length + ' WAVES ARE COMING', 6, 38, { c: '#fff', sh: K }); if (L <= 2) { PP.text('HOLD TO POUR SAND. WET SAND STACKS INTO WALLS,', W / 2, 54, { a: 'c', c: '#fff', sh: K }); PP.text('DRY SAND SLIDES. KEEP THE RED FLAG DRY!', W / 2, 64, { a: 'c', c: '#fff', sh: K }); } const lift = Math.max(...LV[L - 1].waves.map((_, k) => waveLift(k))); g.strokeStyle = '#ffffffaa'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(W - 40, (LV[L - 1].sea - lift) * 2); g.lineTo(W, (LV[L - 1].sea - lift) * 2); g.stroke(); g.setLineDash([]); PP.text('HIGH TIDE', W - 22, (LV[L - 1].sea - lift) * 2 - 9, { a: 'c', c: '#fff', sh: K }); }
  if (PP.ptr.y > 22 && !PP.ptr.touch) { g.strokeStyle = tool === WET ? '#8a6a3a' : '#fff3c0'; g.strokeRect(Math.floor(PP.ptr.x) - 5.5, Math.floor(PP.ptr.y) - 5.5, 11, 11); }
  if (ended && ended.t > .6) { g.fillStyle = '#000b'; g.fillRect(50, 70, 220, 106); if (ended.win) { PP.text('CASTLE SAVED!', W / 2, 80, { a: 'c', s: 2, c: '#ffd23f', sh: K }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 20 + k * 20, 102, { a: 'c', s: 2, c: k < ended.st ? '#ffd23f' : '#444' }); PP.text(ended.left + '% OF YOUR SAND LEFT', W / 2, 126, { a: 'c', c: '#fff' }); PP.text('30% FOR 2 STARS, 55% FOR 3', W / 2, 136, { a: 'c', c: '#c8c8d8' }); } else { PP.text('SPLASH!', W / 2, 80, { a: 'c', s: 2, c: '#6ac8ff', sh: K }); PP.text('THE WAVES REACHED YOUR FLAG', W / 2, 110, { a: 'c', c: '#fff' }); }
    if (ended.win && L < NL) PP.button('NEXT', 60, 150, 64, 20); PP.button('RETRY', 128, 150, 64, 20, { fill: '#9ab8ff', hover: '#bacfff' }); PP.button('BEACHES', 196, 150, 64, 20, { fill: '#8a7aa8', hover: '#aa9ac8' }); }
}
PP.loop(update, render);
