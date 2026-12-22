/* Weather Wizard - an original Pixel Pocket game */
const W = 320, H = 180;
PP.screen(W, H, '#2a3a5a');
const g = PP.x, K = '#000';
let S = PP.load('weather-wizard', { open: 1, stars: {} });
const save = () => PP.save('weather-wizard', S);
const SP = {
  rain: { n: 'RAIN', w: 1, s: 0, cells: [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]], c: '#5aa8ff' },
  beam: { n: 'SUNBEAM', w: 0, s: 1, cells: [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]], c: '#ffd23f' },
  shine: { n: 'SUNSHINE', w: 0, s: 1, cells: [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]], c: '#ffb02a' },
  burst: { n: 'SHOWER', w: 1, s: 0, cells: [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]], c: '#7ad0ff' },
  storm: { n: 'SQUALL', w: 1, s: 0, cells: [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]], c: '#8a9ad8' },
  rainbow: { n: 'RAINBOW', w: 1, s: 1, cells: [[0, 0], [1, 0], [0, 1], [1, 1]], c: '#ff7ab0' },
};
const NL = 30;
function lvInfo(i) {
  const cols = Math.min(8, 4 + Math.floor(i / 4)), rows = Math.min(6, 4 + Math.floor(i / 7));
  const types = ['rain']; if (i >= 2) types.push('beam'); if (i >= 7) types.push('shine'); if (i >= 11) types.push('burst'); if (i >= 16) types.push('storm'); if (i >= 22) types.push('rainbow');
  const n = Math.min(8, 1 + Math.floor((i + 1) / 3));
  return { cols, rows, types, n, seed: 1000 + i * 7919 + (i === 27 ? 13 : 0) };
}
let state = 'menu', L = 0, lv, cols, rows, T, GX, GY, plants, rocks, spells, placed, sel = -1, hints = 0, ended = 0, endT = 0, msgT = 0, rnd = Math.random, sol, BOT = null, hover = null, pulse = 0;
function shuf(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function rng(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function gen(i) {
  lv = lvInfo(i); cols = lv.cols; rows = lv.rows; rnd = rng(lv.seed);
  for (let attempt = 0; attempt < 400; attempt++) {
    const list = []; for (let k = 0; k < lv.n; k++) list.push(k < lv.types.length && lv.n >= lv.types.length ? lv.types[k] : lv.types[Math.floor(rnd() * lv.types.length)]);
    const pos = list.map(() => [Math.floor(rnd() * cols), Math.floor(rnd() * rows)]);
    if (new Set(pos.map(p => p + '')).size < pos.length) continue;
    const wa = new Array(cols * rows).fill(0), su = new Array(cols * rows).fill(0), who = new Array(cols * rows).fill(0).map(() => []);
    list.forEach((t, k) => { for (const [dx, dy] of SP[t].cells) { const x = pos[k][0] + dx, y = pos[k][1] + dy; if (x < 0 || y < 0 || x >= cols || y >= rows) continue; wa[y * cols + x] += SP[t].w; su[y * cols + x] += SP[t].s; who[y * cols + x].push(k); } });
    if (wa.some(v => v > 3) || su.some(v => v > 3)) continue;
    const sol0 = list.map((t, k) => ({ t, x: pos[k][0], y: pos[k][1] }));
    const posSet = new Set(pos.map(p => p[1] * cols + p[0]));
    const free = []; for (let t = 0; t < wa.length; t++) if (wa[t] + su[t] === 0) free.push(t);
    shuf(free);
    const rk = free.splice(0, Math.floor(rnd() * Math.min(4, cols * rows / 8)));
    const cand = []; for (let t = 0; t < wa.length; t++) if (!rk.includes(t)) cand.push(t);
    shuf(cand);
    const pls = [];
    const addP = t => pls.push({ t, w: wa[t], s: su[t], kind: wa[t] + su[t] ? Math.floor(rnd() * 4) : 9 });
    // witness for each spell
    for (let k = 0; k < list.length; k++) { const c = cand.filter(t => who[t].includes(k) && !pls.some(p => p.t === t)); if (c.length) addP(c[Math.floor(rnd() * c.length)]); }
    let ok = false, guard = 0;
    rocks = new Set(rk);
    while (guard++ < 60) {
      const n = countSols(list, pls, 2);
      if (n === 1) { ok = true; break; }
      const rest = cand.filter(t => !pls.some(p => p.t === t)); if (!rest.length) break;
      // prefer affected tiles, sometimes a dry tile
      const diff = rest.filter(t => ALT.some(([aw, as]) => aw[t] !== wa[t] || as[t] !== su[t]));
      const af = rest.filter(t => wa[t] + su[t] > 0), dr = rest.filter(t => wa[t] + su[t] === 0);
      const pickFrom = diff.length ? diff : dr.length && (rnd() < .3 || !af.length) ? dr : af;
      addP(pickFrom[Math.floor(rnd() * pickFrom.length)]);
    }
    if (!ok) continue;
    plants = pls;

    sol = sol0;
    spells = list.slice().sort((a, b) => Object.keys(SP).indexOf(a) - Object.keys(SP).indexOf(b));
    return true;
  }
  return false;
}
let ALT = [];
function countSols(list, pls, lim) {
  ALT = [];
  const N = cols * rows, wa = new Array(N).fill(0), su = new Array(N).fill(0), need = new Array(N).fill(null);
  for (const p of pls) need[p.t] = p;
  const left = {}; for (const t of list) left[t] = (left[t] || 0) + 1;
  const seen = new Set(), occ = new Set(); let cnt = 0, nodes = 0;
  const foot = (t, x, y) => { const r = []; for (const [dx, dy] of SP[t].cells) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < cols && Y < rows) r.push(Y * cols + X); } return r; };
  const fits = (t, f) => f.every(k => !need[k] || (wa[k] + SP[t].w <= need[k].w && su[k] + SP[t].s <= need[k].s));
  const cur = [];
  function rec() {
    if (cnt >= lim || ++nodes > 60000) return;
    let best = null;
    for (const p of pls) if (wa[p.t] < p.w || su[p.t] < p.s) { best = p; break; }
    if (!best) { // place remaining spells harmlessly
      const rem = Object.keys(left).filter(t => left[t] > 0);
      if (rem.length) { for (const t of rem) { let any = false; for (let q = 0; q < N && !any; q++) if (!rocks.has(q) && !occ.has(q) && foot(t, q % cols, (q / cols) | 0).every(k => !need[k])) any = true; if (!any) return; } cnt = lim; return; }
      const key = cur.slice().sort().join(';'); if (!seen.has(key)) { seen.add(key); cnt++; ALT.push([wa.slice(), su.slice()]); } return;
    }
    const wantW = wa[best.t] < best.w, wantS = su[best.t] < best.s;
    const bx = best.t % cols, by = (best.t / cols) | 0;
    for (const t in left) { if (!left[t]) continue; const sp = SP[t]; if (!((wantW && sp.w) || (wantS && sp.s))) continue;
      for (const [dx, dy] of sp.cells) { const x = bx - dx, y = by - dy; if (x < 0 || y < 0 || x >= cols || y >= rows) continue; const q = y * cols + x; if (rocks.has(q) || occ.has(q)) continue;
        const f = foot(t, x, y); if (!fits(t, f)) continue;
        for (const k of f) { wa[k] += sp.w; su[k] += sp.s; } left[t]--; occ.add(q); cur.push(t + q);
        rec();
        cur.pop(); occ.delete(q); left[t]++; for (const k of f) { wa[k] -= sp.w; su[k] -= sp.s; }
        if (cnt >= lim) return; } }
  }
  rec();
  return nodes > 60000 ? lim : cnt;
}
function start(i) {
  L = i; gen(i); placed = spells.map(() => null); sel = 0; hints = 0; ended = 0; endT = 0; msgT = 2;
  T = Math.min(34, Math.floor(212 / cols), Math.floor(156 / rows)); GX = 100 + Math.floor((216 - cols * T) / 2); GY = 18 + Math.floor((158 - rows * T) / 2);
  PP.parts.length = 0; state = 'play'; PP.sfx('click');
}
function counts() {
  const wa = new Array(cols * rows).fill(0), su = new Array(cols * rows).fill(0);
  placed.forEach((p, k) => { if (!p) return; const sp = SP[spells[k]]; for (const [dx, dy] of sp.cells) { const x = p.x + dx, y = p.y + dy; if (x < 0 || y < 0 || x >= cols || y >= rows) continue; wa[y * cols + x] += sp.w; su[y * cols + x] += sp.s; } });
  return { wa, su };
}
function solved() { const { wa, su } = counts(); return plants.every(p => wa[p.t] === p.w && su[p.t] === p.s); }
function place(k, x, y) {
  if (rocks.has(y * cols + x)) { PP.sfx('tick'); PP.floatText('ROCK!', GX + x * T + T / 2, GY + y * T, '#ccc'); return; }
  if (placed.some((p, j) => p && j !== k && p.x === x && p.y === y)) { PP.sfx('tick'); return; }
  placed[k] = { x, y, t: 0 }; PP.sfx(SP[spells[k]].w ? 'pop' : 'power');
  const nx = placed.findIndex(p => !p); sel = nx;
  if (solved()) win();
}
function win() {
  ended = 'win'; PP.sfx('win'); const st = hints === 0 ? 3 : hints === 1 ? 2 : 1;
  S.stars[L] = Math.max(S.stars[L] || 0, st); if (L + 2 > S.open) S.open = Math.min(NL, L + 2); save();
  for (const p of plants) PP.burst(GX + (p.t % cols) * T + T / 2, GY + Math.floor(p.t / cols) * T + T / 2, 6, ['#ff7ab0', '#ffd23f', '#fff', '#7aff8a'], 40, .7, 20);
}
function hint() {
  if (ended) return;
  // find a solution spell not matched by placement
  for (const s of sol) {
    const ok = placed.some((p, k) => p && spells[k] === s.t && p.x === s.x && p.y === s.y); if (ok) continue;
    let k = spells.findIndex((t, j) => t === s.t && !placed[j]);
    if (k < 0) k = spells.findIndex((t, j) => t === s.t && !sol.some(o => o.t === t && placed[j] && placed[j].x === o.x && placed[j].y === o.y));
    if (k < 0) continue;
    const blk = placed.findIndex(p => p && p.x === s.x && p.y === s.y); if (blk >= 0) placed[blk] = null;
    hints++; placed[k] = null; place(k, s.x, s.y); placed[k] && (placed[k].hint = 1); PP.sfx('power'); return;
  }
}
PP.loop(update, render);
const MUS_G = PP.genSong('weather-wizard', true);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  if (msgT > 0) msgT -= dt; pulse += dt;
  if (ended) { endT += dt; return; }
  for (const p of placed) if (p) p.t += dt;
  const p = PP.ptr; hover = null;
  const gx = Math.floor((p.x - GX) / T), gy = Math.floor((p.y - GY) / T);
  if (gx >= 0 && gy >= 0 && gx < cols && gy < rows) hover = { x: gx, y: gy };
  if (BOT) return;
  if (p.hit && hover) {
    const k = placed.findIndex(q => q && q.x === hover.x && q.y === hover.y);
    if (k >= 0) { placed[k] = null; sel = k; PP.sfx('click'); }
    else if (sel >= 0 && !placed[sel]) place(sel, hover.x, hover.y);
    else { const nx = placed.findIndex(q => !q); if (nx >= 0) { sel = nx; place(sel, hover.x, hover.y); } }
  }
}
// ---------- render ----------
function render() {
  if (state === 'menu') return menu();
  g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) PP.rect((i * 97) % W, (i * 53) % H, 1, 1, Math.sin(PP.time + i) > .5 ? '#8a9ac8' : '#4a5a8a');
  const { wa, su } = counts();
  // garden border
  PP.box(GX - 4, GY - 4, cols * T + 8, rows * T + 8, '#5a3a2a', '#3a2418', '#7a5a3a');
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const t = y * cols + x, px = GX + x * T, py = GY + y * T;
    PP.rect(px, py, T, T, (x + y) % 2 ? '#5aa84a' : '#62b452');
    if (wa[t] && !rocks.has(t)) { PP.rect(px, py, T, T, `rgba(40,110,220,${.12 + wa[t] * .1})`); }
    if (su[t] && !rocks.has(t)) { PP.rect(px, py, T, T, `rgba(255,210,60,${.1 + su[t] * .1})`); }
    if (rocks.has(t)) { PP.rect(px + 3, py + T * .4, T - 6, T * .5, '#7a7a84'); PP.rect(px + 5, py + T * .3, T - 10, T * .3, '#9a9aa4'); PP.rect(px + 6, py + T * .35, 3, 2, '#c8c8d0'); }
  }
  // hover footprint
  if (hover && !ended) { const k = sel >= 0 && !placed[sel] ? sel : placed.findIndex(q => !q); const onPl = placed.findIndex(q => q && q.x === hover.x && q.y === hover.y);
    if (k >= 0 && onPl < 0) { const sp = SP[spells[k]]; g.globalAlpha = .35 + Math.sin(PP.time * 6) * .1; for (const [dx, dy] of sp.cells) { const x = hover.x + dx, y = hover.y + dy; if (x < 0 || y < 0 || x >= cols || y >= rows) continue; PP.rect(GX + x * T + 1, GY + y * T + 1, T - 2, T - 2, sp.c); } g.globalAlpha = 1; } }
  // plants
  for (const p of plants) drawPlant(p, wa[p.t], su[p.t]);
  // spell markers
  placed.forEach((p, k) => { if (!p) return; const sp = SP[spells[k]], cx = GX + p.x * T + T / 2, cy = GY + p.y * T + T / 2;
    g.strokeStyle = sp.c; g.lineWidth = 1; for (const [dx, dy] of sp.cells) { const x = p.x + dx, y = p.y + dy; if (x < 0 || y < 0 || x >= cols || y >= rows) continue; g.strokeRect(GX + x * T + 1.5, GY + y * T + 1.5, T - 3, T - 3); }
    spellIcon(spells[k], cx, cy - T * .2, Math.min(1, p.t * 4), p.hint); });
  // rain/sun particles
  placed.forEach((p, k) => { if (!p) return; const sp = SP[spells[k]]; if (Math.random() < .3) { const [dx, dy] = PP.pick(sp.cells); const x = p.x + dx, y = p.y + dy; if (x < 0 || y < 0 || x >= cols || y >= rows) return; PP.parts.push({ x: GX + x * T + Math.random() * T, y: GY + y * T + 2, vx: 0, vy: sp.w ? 40 : 10, t: .25, c: sp.w ? '#9ad8ff' : '#fff0a0', g: 0 }); } });
  PP.drawParts();
  tray();
  // hud
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.4)');
  PP.text('GARDEN ' + (L + 1), 4, 3, { c: '#ffd23f' });
  const happy = plants.filter(p => wa[p.t] === p.w && su[p.t] === p.s).length;
  PP.text('HAPPY ' + happy + '/' + plants.length, 74, 3, { c: happy === plants.length ? '#7aff8a' : '#fff' });
  if (!ended && PP.button('HINT', 214, 0, 40, 12, { fill: '#5a3a7a' })) hint();
  if (!ended && PP.button('CLEAR', 256, 0, 44, 12, { fill: '#7a4a3a' })) { placed = spells.map(() => null); sel = 0; PP.sfx('click'); }
  if (!ended && PP.button('II', W - 18, 0, 18, 12, { fill: '#445' })) state = 'menu';
  if (ended && endT > .9) endPanel();
}
function drawPlant(p, w, s) {
  const x = GX + (p.t % cols) * T, y = GY + Math.floor(p.t / cols) * T, ok = w === p.w && s === p.s, over = w > p.w || s > p.s;
  const cx = x + T / 2, b = ended ? Math.sin(PP.time * 4 + p.t) : 0, sc = T >= 30 ? 1.5 : 1;
  g.save(); g.translate(cx, y + T * .1); g.scale(sc, sc); g.translate(-cx, -(y + T * .1));
  if (p.kind === 9) { // cactus: wants nothing
    PP.rect(cx - 2, y + 4, 4, 11, over ? '#6a8a4a' : '#3a8a4a'); PP.rect(cx - 6, y + 7, 3, 5, '#3a8a4a'); PP.rect(cx + 3, y + 5, 3, 5, '#3a8a4a'); PP.rect(cx - 1, y + 5, 1, 1, '#c8f0a8');
    if (over) PP.rect(cx - 3, y + 2, 6, 2, '#ff5a4a');
  } else {
    const st = over ? 'wilt' : ok ? 'bloom' : 'bud';
    PP.rect(cx - 1, y + 7, 2, 8, st === 'wilt' ? '#8a8a3a' : '#2a7a2a');
    PP.rect(cx - 4, y + 11, 3, 2, '#3a9a3a'); PP.rect(cx + 1, y + 9, 3, 2, '#3a9a3a');
    const pc = ['#ff6a8a', '#b07aff', '#ffffff', '#ff8a3a'][p.kind];
    if (st === 'bloom') { const r = 3 + b * .5; PP.rect(cx - r, y + 3, r * 2, 5, pc); PP.rect(cx - 2, y + 1, 4, 9, pc); PP.rect(cx - 1, y + 4, 2, 2, '#ffd23f'); }
    else if (st === 'bud') { PP.rect(cx - 2, y + 4, 4, 4, '#4aa84a'); PP.rect(cx - 1, y + 3, 2, 2, pc); }
    else { PP.rect(cx - 1, y + 5, 4, 3, '#a8784a'); PP.rect(cx + 2, y + 7, 2, 2, '#8a6a3a'); }
  }
  g.restore();
  // needs pips
  const tot = p.w + p.s; if (!tot) return;
  let k = 0; const ex = (w > p.w || s > p.s) ? 1 : 0, px0 = Math.round(cx - ((tot + ex) * 6 - 1) / 2), py = y + T - 6;
  PP.rect(px0 - 1, py - 1, (tot + ex) * 6 + 1, 6, 'rgba(0,0,0,.45)');
  for (let i = 0; i < p.w; i++, k++) { const c = i < w ? '#5ab8ff' : '#3a6088'; PP.rect(px0 + k * 6 + 1, py, 3, 4, c); PP.rect(px0 + k * 6 + 2, py - 1, 1, 1, c); if (i < w) PP.rect(px0 + k * 6 + 1, py + 1, 1, 1, '#c8ecff'); }
  for (let i = 0; i < p.s; i++, k++) { const c = i < s ? '#ffd23f' : '#806a30'; PP.rect(px0 + k * 6, py, 5, 4, c); if (i < s) PP.rect(px0 + k * 6 + 2, py + 1, 1, 2, '#fff8c0'); }
  if (ex) { PP.rect(px0 + k * 6, py, 5, 4, '#ff4a4a'); PP.rect(px0 + k * 6 + 2, py, 1, 3, '#fff'); }
}
function spellIcon(t, x, y, a, hintMark) {
  g.globalAlpha = a; const sp = SP[t];
  if (sp.w && !sp.s) { PP.rect(x - 5, y - 2, 10, 4, '#e8eef8'); PP.rect(x - 3, y - 4, 6, 3, '#f4f8ff'); PP.rect(x - 4, y + 2, 1, 2, sp.c); PP.rect(x, y + 3, 1, 2, sp.c); PP.rect(x + 3, y + 2, 1, 2, sp.c); if (t === 'storm') PP.rect(x - 5, y - 2, 10, 2, '#9aa8c8'); if (t === 'burst') PP.rect(x - 1, y - 1, 2, 2, '#7ad0ff'); }
  else if (sp.s && !sp.w) { PP.rect(x - 3, y - 3, 6, 6, sp.c); PP.rect(x - 1, y - 5, 2, 2, sp.c); PP.rect(x - 1, y + 3, 2, 2, sp.c); PP.rect(x - 5, y - 1, 2, 2, sp.c); PP.rect(x + 3, y - 1, 2, 2, sp.c); PP.rect(x - 1, y - 1, 2, 2, '#fff8c0'); }
  else { const cs = ['#ff5a5a', '#ffb02a', '#ffd23f', '#5ac85a', '#5aa8ff']; cs.forEach((c, i) => PP.rect(x - 5 + i, y - 3 + i, 10 - i * 2, 1, c)); }
  if (hintMark) PP.rect(x + 4, y - 5, 2, 2, '#c8a8ff');
  g.globalAlpha = 1;
}
function tray() {
  PP.box(2, 14, 92, 164, '#1a2640', '#4a5a8a');
  // wizard
  const wx = 18, wy = 44, bob = Math.sin(PP.time * 2) * 1;
  PP.rect(wx - 6, wy - 16 + bob, 12, 3, '#5a3a9a'); PP.rect(wx - 4, wy - 22 + bob, 8, 6, '#5a3a9a'); PP.rect(wx - 2, wy - 26 + bob, 4, 4, '#5a3a9a'); PP.rect(wx - 1, wy - 20 + bob, 2, 2, '#ffd23f');
  PP.rect(wx - 3, wy - 13 + bob, 6, 5, '#f0c090'); PP.rect(wx - 3, wy - 9 + bob, 6, 4, '#e8e8f0'); PP.rect(wx - 5, wy - 5 + bob, 10, 12, '#5a3a9a'); PP.rect(wx - 2, wy - 11 + bob, 1, 1, '#000'); PP.rect(wx + 1, wy - 11 + bob, 1, 1, '#000');
  PP.rect(wx + 7, wy - 16, 1, 22, '#8a5a3a'); PP.rect(wx + 6, wy - 19, 3, 3, Math.sin(PP.time * 5) > 0 ? '#7ad0ff' : '#c8a8ff');
  PP.text('SPELLS', 60, 18, { a: 'c', c: '#c8a8ff' });
  const n = spells.length, rowH = Math.min(15, Math.floor(108 / n));
  spells.forEach((t, k) => { const y = 60 + k * rowH, on = sel === k && !placed[k], used = !!placed[k];
    if (PP.button('', 6, y, 84, rowH - 2, { fill: on ? '#3a4a8a' : used ? '#1a2030' : '#26304a' })) { if (placed[k]) { placed[k] = null; } sel = k; PP.sfx('click'); }
    g.globalAlpha = used ? .4 : 1; spellIcon(t, 16, y + rowH / 2 - 1, 1); PP.text(SP[t].n, 26, y + rowH / 2 - 4, { c: on ? '#fff' : '#a8b8d8' }); g.globalAlpha = 1;
    // mini shape
    const sp = SP[t]; for (const [dx, dy] of sp.cells) PP.rect(83 + dx * 2, y + rowH / 2 - 1 + dy * 2, 2, 2, used ? '#3a4a6a' : sp.c); });
  const tip = L === 0 ? ['TAP THE GARDEN', 'TO CAST RAIN', 'MAKE EVERY', 'PLANT BLOOM'] : L === 1 ? ['BLUE DOTS UNDER', 'A PLANT = RAIN', 'IT NEEDS', 'NOT TOO MUCH!'] : L === 2 ? ['GOLD DOTS =', 'SUNSHINE', 'CACTI WANT', 'NO WEATHER'] : ['TAP A SPELL ON', 'THE MAP TO', 'PICK IT UP'];
  if (60 + n * rowH < 130) tip.forEach((t, i) => PP.text(t, 48, 136 + i * 9, { a: 'c', c: L < 3 ? '#c8d8ff' : '#6a7aa0' }));
}
function endPanel() {
  const st = hints === 0 ? 3 : hints === 1 ? 2 : 1;
  PP.box(80, 40, 160, 100, '#1a2640', '#c8a8ff');
  PP.text('IN BLOOM!', 160, 47, { a: 'c', s: 2, c: '#ffd23f', sh: K });
  for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 66, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a6a' });
  PP.text(hints ? hints + (hints > 1 ? ' HINTS USED' : ' HINT USED') : 'NO HINTS NEEDED', 160, 86, { a: 'c', c: '#fff' });
  const nx = L + 1 < NL;
  if (nx && PP.button('NEXT', 92, 100, 66, 16, { fill: '#3a8a4a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 100, nx ? 66 : 136, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button('GARDENS', 110, 120, 100, 14, { fill: '#5a3a7a' })) state = 'menu';
}
let page = 0;
function menu() {
  g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) PP.rect((i * 97) % W, (i * 53) % H, 1, 1, Math.sin(PP.time + i) > .5 ? '#c8d8ff' : '#4a5a8a');
  PP.text('WEATHER WIZARD', 160, 6, { a: 'c', s: 3, c: '#c8a8ff', sh: '#2a1a4a' });
  PP.text('RAIN AND SUN IN JUST THE RIGHT AMOUNTS', 160, 30, { a: 'c', c: '#a8b8e0' });
  for (let k = 0; k < 15; k++) { const i = page * 15 + k; if (i >= NL) break; const c = k % 5, r = Math.floor(k / 5), x = 22 + c * 56, y = 44 + r * 38, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 52, 34, { fill: op ? '#3a4a7a' : '#232b44', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 26, y + 5, { a: 'c', s: 1.5, c: '#fff' }); for (let j = 0; j < 3; j++) PP.text('★', x + 16 + j * 10, y + 22, { a: 'c', c: j < st ? '#ffd23f' : '#1a2440' }); }
    else PP.text('LOCKED', x + 26, y + 13, { a: 'c', c: '#4a5470' }); }
  if (page > 0 && PP.button('<', 4, 80, 14, 30, { fill: '#3a4a7a' })) page--;
  if (page < 1 && PP.button('>', W - 18, 80, 14, 30, { fill: '#3a4a7a' })) page++;
  PP.text('PAGE ' + (page + 1) + '/2', 160, 164, { a: 'c', c: '#6a7aa0' });
}
