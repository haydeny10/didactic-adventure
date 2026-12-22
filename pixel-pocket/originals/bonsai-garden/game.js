/* Bonsai Garden - an original Pixel Pocket game */
const W = 320, H = 200, BX = 160, BY = 150;
PP.screen(W, H, '#e8dcc0');
const g = PP.x, K = '#2a1a10';
let S = PP.load('bonsai-garden', { open: 1, stars: {}, best: {} });
const save = () => PP.save('bonsai-garden', S);
// styles: target silhouette as a function (x,y) -> inside?
const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const TREES = [
  { n: 'JUNIPER', st: 'UPRIGHT', pot: ['#8a4a3a', '#6a3a2a'], leaf: [['#4a8a4a', '#2a6a3a'], ['#5aa04a', '#3a7a3a'], ['#6a8a3a', '#4a6a2a'], ['#3a6a4a', '#2a4a3a']], tw: 0, spread: .45, sh: [ell(160, 82, 42, 50)] },
  { n: 'MAPLE', st: 'BROOM', pot: ['#3a5a8a', '#2a4a6a'], leaf: [['#7ac84a', '#5aa83a'], ['#5ab84a', '#3a983a'], ['#e85a2a', '#c83a1a'], ['#a86a4a', '#8a4a3a']], tw: 0, spread: .6, sh: [ell(160, 82, 62, 36)] },
  { n: 'BLACK PINE', st: 'SLANTING', pot: ['#5a5a6a', '#3a3a4a'], leaf: [['#2a6a4a', '#1a4a3a'], ['#3a7a4a', '#2a5a3a'], ['#3a6a4a', '#2a4a3a'], ['#2a5a4a', '#1a3a3a']], tw: .35, spread: .45, sh: [ell(196, 72, 36, 24), ell(176, 104, 30, 16)] },
  { n: 'CHERRY', st: 'WINDSWEPT', pot: ['#e8e0d0', '#b8b0a0'], leaf: [['#ffb8d8', '#ff8ab8'], ['#6ab84a', '#4a983a'], ['#c8a84a', '#a8883a'], ['#9a7a6a', '#7a5a4a']], tw: .6, spread: .35, sh: [ell(180, 100, 38, 22), ell(214, 108, 20, 11)] },
  { n: 'WISTERIA', st: 'CASCADE', pot: ['#4a7a6a', '#2a5a4a'], leaf: [['#b88ae8', '#9a6ad8'], ['#6ab84a', '#4a983a'], ['#c8b84a', '#a8983a'], ['#8a7a8a', '#6a5a6a']], tw: .9, spread: .4, droop: 1, sh: [ell(186, 112, 30, 22), ell(214, 140, 22, 18), ell(222, 162, 12, 10)] }];
const NT = TREES.length, SEAS = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];
let state = 'menu', T = 0, tree = null, day = 0, dayT = 0, water = .7, tool = 'cut', drag = null, tt = 0, fast = false, harm = 0, hgrid = null, msg = '', msgT = 0, petals = [], shown = null, nid = 0;
const DAY = 2.4;
function node(a, maxLen, depth) { return { id: nid++, a, len: 1, maxLen, depth, kids: [], leaf: 0, wire: 0 }; }
function newTree(t) { T = t; const tr = TREES[t]; tree = node(-Math.PI / 2 + tr.tw * .5, 16, 0); day = 0; dayT = 0; water = .7; shown = null; harm = 0; tool = 'cut'; state = 'play'; grow(6); msg = 'SHAPE IT INTO ' + tr.st + ' STYLE'; msgT = 3; }
function each(n, f, px = BX, py = BY, pa = 0) { const a = pa + n.a, ex = px + Math.cos(a) * n.len, ey = py + Math.sin(a) * n.len; f(n, px, py, ex, ey, a); n.kids.forEach(k => each(k, f, ex, ey, a)); }
function count(n) { return 1 + n.kids.reduce((s, k) => s + count(k), 0); }
function grow(days = 1) { const tr = TREES[T]; for (let d = 0; d < days; d++) { const healthy = water > .15 && water < 1.25, rate = !healthy ? 0 : water > 1 ? .4 : 1; const tot = count(tree);
  each(tree, (n, px, py, ex, ey, a) => { n.wire = Math.max(0, n.wire - 1);
    if (n.len < n.maxLen) n.len = Math.min(n.maxLen, n.len + (3 + Math.random() * 2) * rate);
    else if (n.kids.length < 2 && n.depth < 8 && rate && tot < 220 && (!n.kids.length || Math.random() < .12) && Math.random() < .55 * rate) { const k = Math.random() < .6 ? 2 : 1, ml = n.maxLen * (.72 + Math.random() * .12);
      const kk = n.kids.length ? 1 : k; for (let i = 0; i < kk; i++) { let da = (k === 1 ? (Math.random() - .5) * .5 : (i ? 1 : -1) * tr.spread * (.7 + Math.random() * .6)); const abs = a + da; let up = (-Math.PI / 2 + tr.tw) - abs; if (tr.droop && n.depth >= 1) up = (Math.PI * .2) - abs; da += up * (tr.droop ? .35 : .18); n.kids.push(node(da, Math.max(5, ml), n.depth + 1)); } }
    if (!n.kids.length || n.depth >= 2) n.leaf = Math.min(1, n.leaf + .25 * rate); else n.leaf = Math.max(0, n.leaf - .2); if (!n.kids.length && n.depth >= 7 && n.len >= n.maxLen && rate) n.maxLen += .6; });
  water -= .09; } calcHarm(); }
function season() { return Math.floor(day / 10) % 4; }
// harmony: foliage vs silhouette on a 4px grid
function calcHarm() { const tr = TREES[T], gw = 80, gh = 50; let inT = 0, inF = 0, out = 0; const fol = new Uint8Array(gw * gh);
  each(tree, (n, px, py, ex, ey) => { if (n.leaf < .2) return; const r = (n.kids.length ? 3 : 2.5) + n.leaf * (n.kids.length ? 3 : 4.5); for (let y = Math.floor((ey - r) / 4); y <= (ey + r) / 4; y++) for (let x = Math.floor((ex - r) / 4); x <= (ex + r) / 4; x++) if (x >= 0 && y >= 0 && x < gw && y < gh && Math.hypot(x * 4 + 2 - ex, y * 4 + 2 - ey) <= r) fol[y * gw + x] = 1; });
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const px = x * 4 + 2, py = y * 4 + 2, t = tr.sh.some(f => f(px, py)); if (t) inT++; if (fol[y * gw + x]) { if (t) inF++; else out++; } }
  hgrid = fol; harm = Math.max(0, Math.min(100, Math.round((inF / inT) * 100 - (out / inT) * 70))); }
function hitBranch(x, y) { let best = null, bd = 5; each(tree, (n, px, py, ex, ey) => { if (n === tree) return; const vx = ex - px, vy = ey - py, l2 = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((x - px) * vx + (y - py) * vy) / l2)), d = Math.hypot(px + vx * t - x, py + vy * t - y); const dl = Math.hypot(ex - x, ey - y) < 7 ? 0 : d; if (Math.min(d, dl) < bd) { bd = Math.min(d, dl); best = { n, px, py }; } }); return best; }
function parentOf(t, n) { if (t.kids.includes(n)) return t; for (const k of t.kids) { const p = parentOf(k, n); if (p) return p; } return null; }
const MUS_G = PP.genSong('bonsai-garden', true);
function update(dt) { PP.playSong(MUS_G); tt += dt; msgT = Math.max(0, msgT - dt); petals.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); petals = petals.filter(p => p.t > 0);
  if (state === 'menu') { for (let i = 0; i < NT; i++) { const x = 14 + i * 60, y = 70; if (PP.tapped(x, y, 54, 90) && i < S.open) { PP.sfx('click'); newTree(i); } } return; }
  if (state === 'help') { if (PP.ptr.hit || PP.hit(' ', 'Escape')) state = 'play'; return; }
  if (shown) { shown.t += dt; if (shown.t > 1 && (PP.tapped(110, 166, 100, 20) || PP.hit(' ', 'Enter'))) { PP.sfx('click'); state = 'menu'; shown = null; } return; }
  dayT += dt * (fast ? 4 : 1); while (dayT >= DAY) { dayT -= DAY; day++; grow(1); if (season() === 0 && T === 3 && Math.random() < .5) for (let i = 0; i < 4; i++) petals.push({ x: 140 + Math.random() * 120, y: 40 + Math.random() * 60, vx: 10 + Math.random() * 10, vy: 8 + Math.random() * 6, t: 4 }); }
  if (PP.tapped(276, 4, 40, 14) || PP.hit('Escape')) { state = 'menu'; return; }
  if (PP.tapped(232, 4, 40, 14)) { state = 'help'; return; }
  if (PP.tapped(4, 60, 52, 18) || PP.hit('1')) { tool = 'cut'; PP.sfx('tick'); return; }
  if (PP.tapped(4, 82, 52, 18) || PP.hit('2')) { tool = 'wire'; PP.sfx('tick'); return; }
  if (PP.tapped(4, 104, 52, 18) || PP.hit('3')) { water = Math.min(1.6, water + .45); PP.tone({ f: 600, e: 300, d: .3, w: 'sine', v: .08 }); for (let i = 0; i < 14; i++) petals.push({ x: BX - 20 + Math.random() * 40, y: BY - 6, vx: 0, vy: 30, t: .3, w: 1 }); if (water > 1.25) { msg = 'TOO MUCH WATER!'; msgT = 1.5; } return; }
  if (PP.tapped(4, 126, 52, 18) || PP.hit('f')) { fast = !fast; PP.sfx('tick'); return; }
  if (harm >= 60 && PP.tapped(250, 170, 66, 22)) { const st = harm >= 84 ? 3 : harm >= 72 ? 2 : 1; shown = { st, t: 0, h: harm }; const k = 't' + T; S.stars[k] = Math.max(S.stars[k] || 0, st); S.best[k] = Math.max(S.best[k] || 0, harm); S.open = Math.max(S.open, Math.min(NT, T + 2)); save(); PP.sfx('win'); return; }
  if (PP.ptr.hit && PP.ptr.x > 60 && PP.ptr.x < 246) { const h = hitBranch(PP.ptr.x, PP.ptr.y); if (h) { if (tool === 'cut') { const p = parentOf(tree, h.n); if (p) { p.kids.splice(p.kids.indexOf(h.n), 1); PP.tone({ f: 1400, e: 900, d: .05, w: 'square', v: .06 }); PP.burst(PP.ptr.x, PP.ptr.y, 8, TREES[T].leaf[season()], 40, .6, 120); calcHarm(); } } else { drag = h; h.a0 = h.n.a; } } }
  if (drag && PP.ptr.down && tool === 'wire') { const n = drag.n, p = parentOf(tree, n); let pa = 0; each(tree, (m, px, py, ex, ey, a) => { if (m === p) pa = a; }); const want = Math.atan2(PP.ptr.y - drag.py, PP.ptr.x - drag.px) - pa; let d = want - drag.a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; n.a = drag.a0 + PP.clamp(d, -1.1, 1.1); n.wire = 12; }
  if (drag && PP.ptr.up) { drag = null; calcHarm(); PP.tone({ f: 500, d: .05, w: 'triangle', v: .05 }); }
}
function room() { const se = season(); g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, W, H); g.fillStyle = '#d8c8a8'; for (let x = 60; x < 260; x += 40) g.fillRect(x, 0, 2, 150); for (let y = 30; y < 150; y += 40) g.fillRect(60, y, 200, 2);
  // window
  const sky = ['#bfe8ff', '#8ad0ff', '#ffd8a8', '#c8d0e0'][se]; g.fillStyle = sky; g.fillRect(268, 26, 46, 60); g.fillStyle = '#6a4a2a'; g.fillRect(266, 24, 50, 2); g.fillRect(266, 86, 50, 2); g.fillRect(266, 24, 2, 64); g.fillRect(314, 24, 2, 64); g.fillRect(290, 24, 2, 64);
  if (se === 3) for (let i = 0; i < 12; i++) PP.rect(268 + (i * 17 + tt * 8) % 46, 26 + (i * 23 + tt * 14) % 58, 1, 1, '#fff');
  if (se === 2) for (let i = 0; i < 4; i++) PP.rect(268 + (i * 13 + tt * 6) % 46, 26 + (i * 29 + tt * 10) % 58, 2, 2, '#e85a2a');
  g.fillStyle = '#8a5a3a'; g.fillRect(0, 168, W, 32); g.fillStyle = '#6a4a2a'; g.fillRect(0, 168, W, 3); g.fillStyle = '#7a4a2a'; for (let x = 0; x < W; x += 24) g.fillRect(x, 171, 1, 29); }
function pot() { const p = TREES[T].pot; g.fillStyle = '#00000033'; g.fillRect(BX - 40, 166, 84, 4); g.fillStyle = p[1]; g.fillRect(BX - 38, BY + 2, 76, 14); g.fillStyle = p[0]; g.fillRect(BX - 40, BY - 2, 80, 6); g.fillRect(BX - 36, BY + 4, 72, 10); PP.rect(BX - 32, 164, 8, 4, p[1]); PP.rect(BX + 24, 164, 8, 4, p[1]); g.fillStyle = water < .15 ? '#a88a5a' : water > 1.25 ? '#3a2a1a' : '#5a3a2a'; g.fillRect(BX - 36, BY - 2, 72, 3); g.fillStyle = '#6a8a5a'; for (let i = 0; i < 7; i++) g.fillRect(BX - 30 + i * 9, BY - 3, 4, 2); }
function drawTree(n) { const tr = TREES[T], se = season(), lc = water < .15 ? ['#a8984a', '#887a3a'] : tr.leaf[se];
  each(n, (m, px, py, ex, ey) => { const th = Math.max(1, Math.min(9, Math.sqrt(count(m)) * 1.1)); g.strokeStyle = '#5a3a2a'; g.lineWidth = th; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); if (th > 3) { g.strokeStyle = '#7a5a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(px - th * .25, py); g.lineTo(ex - th * .25, ey); g.stroke(); } if (m.wire) { g.strokeStyle = '#d8884a'; g.lineWidth = 1; g.setLineDash([1, 2]); g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); g.setLineDash([]); } });
  each(n, (m, px, py, ex, ey) => { if (m.leaf < .15) return; const r = (m.kids.length ? 3 : 2.5) + m.leaf * (m.kids.length ? 3 : 4.5); const h = m.id * 7; g.fillStyle = lc[1]; g.beginPath(); g.arc(ex + 1, ey + 1, r, 0, 7); g.fill(); g.fillStyle = lc[0]; g.beginPath(); g.arc(ex - (h % 3) * .5, ey - 1, r * .8, 0, 7); g.fill(); g.fillStyle = '#ffffff30'; g.fillRect(ex - r * .5, ey - r * .6, 2, 1); if (T === 4 && se < 2) { g.fillStyle = lc[0]; g.fillRect(ex - 1, ey, 2, r + 3); g.fillRect(ex + 2, ey, 1, r + 1); } }); }
function render() { if (state === 'menu') { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, W, H); PP.text('BONSAI', W / 2, 12, { a: 'c', s: 3, c: '#3a6a3a', sh: '#c8b898' }); PP.text('GARDEN', W / 2, 38, { a: 'c', s: 2, c: '#8a4a3a', sh: '#c8b898' }); TREES.forEach((t, i) => { const x = 14 + i * 60, y = 70, op = i < S.open, st = S.stars['t' + i] || 0; PP.box(x, y, 54, 90, op ? '#f4ecd8' : '#d8ccb0', op ? '#8a5a3a' : '#b8a888'); if (op) { g.fillStyle = t.pot[0]; g.fillRect(x + 12, y + 50, 30, 6); g.fillStyle = '#5a3a2a'; g.fillRect(x + 26, y + 34, 3, 16); g.fillStyle = t.leaf[0][0]; g.beginPath(); g.arc(x + 27 + t.tw * 10, y + 30, 13, 0, 7); g.fill(); g.fillStyle = t.leaf[0][1]; g.beginPath(); g.arc(x + 31 + t.tw * 10, y + 33, 7, 0, 7); g.fill(); } else PP.text('?', x + 27, y + 30, { a: 'c', s: 2, c: '#b8a888' }); PP.text(op ? t.n.split(' ').pop() : 'LOCKED', x + 27, y + 62, { a: 'c', c: '#3a2a1a' }); PP.text(op ? t.st : '', x + 27, y + 71, { a: 'c', c: '#8a6a4a' }); for (let k = 0; k < 3; k++) PP.text('★', x + 16 + k * 8, y + 80, { c: k < st ? '#e8a83a' : '#c8b898' }); }); PP.text('SHOW A TREE TO UNLOCK THE NEXT', W / 2, 176, { a: 'c', c: '#6a5a4a' }); return; }
  room();
  // target silhouette
  const tr = TREES[T]; g.fillStyle = '#ffffff40'; for (let y = 0; y < 50; y++) for (let x = 15; x < 65; x++) { const px = x * 4 + 2, py = y * 4 + 2; if (tr.sh.some(f => f(px, py)) && !(hgrid && hgrid[y * 80 + x])) g.fillRect(x * 4, y * 4, 3, 3); }
  pot(); drawTree(tree);
  petals.forEach(p => PP.rect(p.x, p.y, p.w ? 1 : 2, p.w ? 3 : 2, p.w ? '#6ac8ff' : '#ffb8d8'));
  PP.drawParts();
  // ui
  PP.rect(0, 0, W, 18, '#3a2a1acc'); PP.text(tr.n + ' - ' + tr.st, 6, 5, { c: '#ffd27a' }); PP.text('DAY ' + day + '  ' + SEAS[season()], 130, 5, { c: '#e8dcc0' }); PP.button('HELP', 232, 4, 40, 14, { fill: '#9ab8ff', hover: '#bacfff' }); PP.button('MENU', 276, 4, 40, 14, { fill: '#8a7aa8', hover: '#aa9ac8' });
  PP.box(4, 24, 52, 30, '#f4ecd8', '#8a5a3a'); PP.text('WATER', 30, 28, { a: 'c', c: '#3a2a1a' }); PP.rect(10, 40, 40, 6, '#c8b898'); PP.rect(10, 40, 40 * Math.min(1, water / 1.6), 6, water < .15 ? '#e8a83a' : water > 1.25 ? '#3a4a8a' : '#4a9ae8'); PP.rect(10 + 40 * .15 / 1.6, 38, 1, 10, '#3a2a1a'); PP.rect(10 + 40 * 1.25 / 1.6, 38, 1, 10, '#3a2a1a');
  PP.button('SNIP', 4, 60, 52, 18, { fill: tool === 'cut' ? '#ffd23f' : '#c8b898', hover: '#ffe07a' }); PP.button('WIRE', 4, 82, 52, 18, { fill: tool === 'wire' ? '#ffd23f' : '#c8b898', hover: '#ffe07a' }); PP.button('WATER', 4, 104, 52, 18, { fill: '#9ad0ff', hover: '#bae0ff' }); PP.button(fast ? 'FAST >>' : 'SPEED >', 4, 126, 52, 18, { fill: fast ? '#7ae07a' : '#c8b898', hover: '#9af09a' });
  PP.box(250, 96, 66, 70, '#f4ecd8', '#8a5a3a'); PP.text('HARMONY', 283, 100, { a: 'c', c: '#3a2a1a' }); PP.text(harm + '%', 283, 112, { a: 'c', s: 2, c: harm >= 60 ? '#3a8a3a' : '#8a5a3a' }); PP.rect(256, 134, 54, 6, '#c8b898'); PP.rect(256, 134, 54 * harm / 100, 6, harm >= 84 ? '#e8a83a' : harm >= 60 ? '#5ab84a' : '#c88a5a'); for (const m of [60, 72, 84]) PP.rect(256 + 54 * m / 100, 132, 1, 10, '#3a2a1a'); PP.text('FILL THE', 283, 146, { a: 'c', c: '#8a6a4a' }); PP.text('PALE SHAPE', 283, 155, { a: 'c', c: '#8a6a4a' });
  if (harm >= 60) PP.button('SHOW TREE', 250, 170, 66, 22, { fill: '#7ae07a', hover: '#9af09a' });
  if (msgT > 0) PP.text(msg, BX, 24, { a: 'c', c: '#3a2a1a' });
  if (state === 'help') { g.fillStyle = '#000c'; g.fillRect(0, 0, W, H); PP.text('HOW TO GROW A BONSAI', W / 2, 10, { a: 'c', s: 1.5, c: '#ffd27a' }); ['YOUR TREE GROWS A LITTLE EVERY DAY.', 'KEEP THE WATER BETWEEN THE TWO MARKS:', 'TOO DRY AND IT STOPS GROWING, TOO WET AND IT SULKS.', '', 'SNIP: TAP A BRANCH TO CUT IT AND EVERYTHING', 'BEYOND IT. NEW SHOOTS GROW FROM THE CUT.', 'WIRE: DRAG A BRANCH TO BEND IT INTO PLACE.', '', 'FILL THE PALE SHAPE WITH LEAVES AND KEEP', 'LEAVES OUT OF THE EMPTY SPACE AROUND IT.', 'AT 60% HARMONY YOU CAN SHOW YOUR TREE.', '', 'TAP TO CONTINUE'].forEach((l, i) => PP.text(l, W / 2, 32 + i * 12, { a: 'c', c: i === 12 ? '#9ab8ff' : '#fff' })); }
  if (shown && shown.t > .4) { g.fillStyle = '#000b'; g.fillRect(60, 50, 200, 146); PP.text('BEAUTIFUL!', W / 2, 60, { a: 'c', s: 2, c: '#ffd27a' }); PP.text('YOUR ' + tr.n + ' SCORED ' + shown.h + '% HARMONY', W / 2, 84, { a: 'c', c: '#fff' }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 20 + k * 20, 100, { a: 'c', s: 2, c: k < shown.st ? '#e8a83a' : '#555' }); PP.text(T < NT - 1 ? (S.open > T + 1 ? 'A NEW TREE IS READY IN THE GARDEN' : '') : 'YOU HAVE GROWN EVERY TREE!', W / 2, 130, { a: 'c', c: '#c8e8c8' }); PP.text('72% FOR 2 STARS, 84% FOR 3', W / 2, 144, { a: 'c', c: '#c8b898' }); PP.button('GARDEN', 110, 166, 100, 20); }
}
PP.loop(update, render);
