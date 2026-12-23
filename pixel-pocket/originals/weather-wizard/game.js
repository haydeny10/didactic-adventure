/* Weather Wizard - an original Pixel Pocket game */
const W = 320, H = 180;
const g = ART.start(W, H, '#3a58b8'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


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
  ART.pace(); skyB();
  const { wa, su } = counts();
  // garden border
  const gw = cols * T, gh = rows * T; PP.rect(GX - 5, GY - 5, gw + 10, gh + 13, K); PP.rect(GX - 4, GY - 4, gw + 8, gh + 11, '#a8602c'); PP.rect(GX - 4, GY - 4, gw + 8, 1.4, '#ffc88a'); PP.rect(GX - 4, GY + gh + 3, gw + 8, 4, '#7a3e24'); PP.rect(GX - 1, GY - 1, gw + 2, gh + 2, K);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const t = y * cols + x, px = GX + x * T, py = GY + y * T; g.drawImage(lawnA((x + y) % 2, (x * 7 + y * 5) % 4), px, py, T, T);
    if (rocks.has(t)) { ART.shade(px + T / 2, py + T * .84, T * .38, T * .1, .3); g.drawImage(rockA(), px + T * .06, py + T * .06, T * .88, T * .88); continue; }
    if (wa[t]) { PP.rect(px, py, T, T, `rgba(40,120,255,${.14 + wa[t] * .11})`); ART.puff(px + T * .3, py + T * .84, 2, 'rgba(200,240,255,.7)'); ART.puff(px + T * .72, py + T * .9, 1.5, 'rgba(200,240,255,.7)'); }
    if (su[t]) { PP.rect(px, py, T, T, `rgba(255,214,60,${.14 + su[t] * .12})`); ART.glow(px + T / 2, py + T / 2, T * .6, '#fff0a0', .35); }
  }
  // hover footprint
  if (hover && !ended) { const k = sel >= 0 && !placed[sel] ? sel : placed.findIndex(q => !q); const onPl = placed.findIndex(q => q && q.x === hover.x && q.y === hover.y);
    if (k >= 0 && onPl < 0) { const sp = SP[spells[k]]; g.globalAlpha = .35 + Math.sin(PP.time * 6) * .1; for (const [dx, dy] of sp.cells) { const x = hover.x + dx, y = hover.y + dy; if (x < 0 || y < 0 || x >= cols || y >= rows) continue; PP.rect(GX + x * T + 1, GY + y * T + 1, T - 2, T - 2, sp.c); PP.rect(GX + x * T + 1, GY + y * T + 1, T - 2, 1, '#ffffff'); } g.globalAlpha = 1; } }
  // plants
  for (const p of plants) drawPlant(p, wa[p.t], su[p.t]);
  // spell markers
  placed.forEach((p, k) => { if (!p) return; const sp = SP[spells[k]], cx = GX + p.x * T + T / 2, cy = GY + p.y * T + T / 2;
    g.strokeStyle = sp.c; g.lineWidth = 1.4; for (const [dx, dy] of sp.cells) { const x = p.x + dx, y = p.y + dy; if (x < 0 || y < 0 || x >= cols || y >= rows) continue; g.strokeRect(GX + x * T + 1.5, GY + y * T + 1.5, T - 3, T - 3); }
    spellIcon(spells[k], cx, cy - T * .3 + Math.sin(PP.time * 3 + k) * .8, Math.min(1, p.t * 4), p.hint, T / 150); });
  // rain/sun particles
  placed.forEach((p, k) => { if (!p) return; const sp = SP[spells[k]]; if (Math.random() < .3) { const [dx, dy] = PP.pick(sp.cells); const x = p.x + dx, y = p.y + dy; if (x < 0 || y < 0 || x >= cols || y >= rows) return; PP.parts.push({ x: GX + x * T + Math.random() * T, y: GY + y * T + 2, vx: 0, vy: sp.w ? 40 : 10, t: .25, c: sp.w ? '#9ad8ff' : '#fff0a0', g: 0 }); } });
  PP.drawParts();
  tray();
  // hud
  PP.rect(0, 0, W, 13, K); PP.rect(0, 0, W, 12, '#24285c'); PP.rect(0, 0, W, 1.2, '#7a8ad8');
  PP.text('GARDEN ' + (L + 1), 4, 3, { c: '#ffd23f' });
  const happy = plants.filter(p => wa[p.t] === p.w && su[p.t] === p.s).length;
  PP.text('HAPPY ' + happy + '/' + plants.length, 74, 3, { c: happy === plants.length ? '#7aff8a' : '#fff' });
  if (!ended && PP.button('HINT', 214, 0, 40, 12, { fill: '#c8a4ff' })) hint();
  if (!ended && PP.button('CLEAR', 256, 0, 44, 12, { fill: '#ff9a7a' })) { placed = spells.map(() => null); sel = 0; PP.sfx('click'); }
  if (!ended && PP.button('II', W - 18, 0, 18, 12, { fill: '#c4cce8' })) state = 'menu';
  if (ended && endT > .9) endPanel();
}
/* a wizard facing right, 120x192, feet at the bottom */
const wizA = (q0, look) => art('wz' + q0 + look, 126, 192, c => { const q = q0.length === 4 ? '#ffffff' : q0, l = ART.mix(q, '#ffffff', .5), d = ART.mix(q, '#201050', .35), X = 56, sk = ['#f8d0a8', '#7ae06a', '#fff8ec', '#8ad8ff'][look || 0]; line(c, 104, 74, 104, 186, K, 10); line(c, 104, 76, 104, 184, '#d8904a', 5); el(c, 104, 64, 15, 15, K); el(c, 104, 64, 11, 11, look === 2 ? '#c88aff' : '#ffe95a'); el(c, 100, 60, 4, 3, '#ffffff'); tri(c, [[X - 14, 84], [X + 14, 84], [X + 42, 190], [X - 42, 190]], K); tri(c, [[X - 11, 88], [X + 11, 88], [X + 36, 186], [X - 36, 186]], q); tri(c, [[X - 11, 88], [X - 3, 88], [X - 14, 186], [X - 36, 186]], l); tri(c, [[X + 6, 92], [X + 11, 92], [X + 36, 186], [X + 20, 186]], d); Q(c, X - 36, 176, 72, 10, '#ffd23f'); for (const [x, y] of [[X - 6, 150], [X + 14, 134], [X + 4, 166]]) { Q(c, x - 4, y, 9, 2, '#ffe95a'); Q(c, x - 1, y - 4, 2, 9, '#ffe95a'); } line(c, X + 8, 108, 98, 118, K, 19); line(c, X + 8, 108, 97, 118, l, 12); el(c, 103, 119, 8, 8, K); el(c, 103, 119, 5, 5, sk);
  el(c, X, 82, 27, 24, K); el(c, X, 82, 24, 21, sk); if (!look) { el(c, X + 2, 108, 23, 28, K); el(c, X + 2, 107, 20, 25, '#ffffff'); el(c, X + 3, 92, 21, 8, '#ffffff'); el(c, X - 6, 110, 3, 14, '#d8d0f0'); el(c, X + 9, 114, 3, 12, '#d8d0f0'); } else if (look === 1) { line(c, X - 5, 96, X + 14, 95, K, 3); tri(c, [[X + 1, 96], [X + 7, 96], [X + 4, 102]], '#ffffff'); tri(c, [[X - 24, 78], [X - 42, 66], [X - 24, 90]], K); tri(c, [[X - 24, 80], [X - 36, 71], [X - 24, 87]], sk); } else if (look === 2) { for (let k = 0; k < 4; k++) Q(c, X - 6 + k * 7, 93, 4, 9, K); } else { line(c, X - 4, 95, X + 12, 95, K, 3); } for (const x of [X - 4, X + 14]) { el(c, x, 80, look === 2 ? 7 : 5, look === 2 ? 8 : 6, K); el(c, x, 80, look === 2 ? 3 : 1, look === 2 ? 3 : 2, look === 2 ? '#ff5a5a' : '#ffffff'); } if (look !== 2) el(c, X + 9, 88, 6, 4, '#ffa890');
  el(c, X, 62, 41, 10, K); el(c, X, 61, 37, 7, q); el(c, X - 8, 58, 22, 3, l); tri(c, [[X - 27, 61], [X + 27, 61], [X + 16, 0]], K); tri(c, [[X - 22, 57], [X + 22, 57], [X + 14, 8]], q); tri(c, [[X - 22, 57], [X - 10, 57], [X + 12, 12]], l); Q(c, X - 24, 49, 48, 9, '#ffd23f'); tri(c, [...Array(10)].map((_, i) => { const a = -1.57 + i * .628, r = i % 2 ? 4 : 9; return [X + 5 + Math.cos(a) * r, 36 + Math.sin(a) * r]; }), '#ffe95a'); });
const skyB = () => still('wws', c => { ART.sky(c, 0, 0, 960, 540, '#3a4ac8', '#8ac8ff', 12); for (let k = 0; k < 40; k++) Q(c, (k * 137) % 960, (k * 61) % 200, 3, 3, 'rgba(255,255,255,.7)'); el(c, 250, 560, 330, 110, '#5a9ae8'); el(c, 760, 560, 380, 130, '#5a9ae8'); el(c, 500, 590, 420, 100, '#4ab870'); el(c, 100, 590, 300, 90, '#3aa860'); el(c, 900, 590, 260, 90, '#3aa860'); });
const lawnA = (o, v) => art('ln' + o + v, 96, 96, c => { const q = o ? '#7ade5a' : '#6ed050', Z = ART.rnd(v * 7 + o * 3 + 2); Q(c, 0, 0, 96, 96, q); for (let k = 0; k < 6; k++) { const x = 8 + Z() * 80, y = 14 + Z() * 76; line(c, x, y, x - 4, y - 11, '#3aa84a', 3); line(c, x + 4, y, x + 7, y - 10, '#b0f88a', 3); } Q(c, 0, 0, 96, 2, 'rgba(255,255,255,.35)'); Q(c, 0, 0, 2, 96, 'rgba(255,255,255,.2)'); });
const rockA = () => art('wrk', 90, 90, c => { tri(c, [[6, 66], [16, 34], [40, 16], [68, 22], [84, 54], [82, 74], [64, 82], [18, 80]], K); tri(c, [[12, 64], [21, 37], [42, 22], [64, 27], [78, 55], [76, 70], [62, 76], [20, 74]], '#a0a8cc'); tri(c, [[12, 64], [21, 37], [42, 22], [64, 27], [46, 42], [28, 62]], '#e4eaff'); tri(c, [[78, 55], [76, 70], [62, 76], [30, 75], [54, 64]], '#7078a4'); });
const FC = ['#ff5a8a', '#b07aff', '#ffffff', '#ff9a3a'];
const plA = (k, st) => art('pl' + k + st, 96, 96, c => { const X = 48; if (k === 9) { const q = st === 'wilt' ? '#a8b05a' : '#4ac05a', cac = (z, w) => { c.lineCap = 'round'; line(c, X, 78, X, 30, z, 24 + w); line(c, X, 58, X - 22, 56, z, 12 + w); line(c, X - 22, 56, X - 22, 40, z, 12 + w); line(c, X, 50, X + 22, 48, z, 12 + w); line(c, X + 22, 48, X + 22, 32, z, 12 + w); c.lineCap = 'butt'; }; cac(K, 8); cac(q, 0); line(c, X - 6, 72, X - 6, 32, ART.mix(q, '#ffffff', .5), 4); for (const [x, y] of [[52, 36], [44, 48], [54, 64]]) Q(c, x, y, 3, 5, '#ffffff'); el(c, X, 16, 9, 7, K); el(c, X, 16, 6, 4.6, '#ff7ab8'); for (const x of [41, 55]) { el(c, x, 46, 3, 4, K); el(c, x - .6, 45, 1, 1, '#fff'); } c.strokeStyle = K; c.lineWidth = 2.6; c.beginPath(); if (st === 'wilt') c.arc(X, 60, 5, 3.4, 6); else c.arc(X, 52, 5, .3, 2.8); c.stroke(); return; }
  const wl = st === 'wilt', gr = wl ? '#a8a04a' : '#3ab04a', pc = FC[k]; c.lineCap = 'round'; for (const [z, w] of [[K, 13], [gr, 6]]) { c.strokeStyle = z; c.lineWidth = w; c.beginPath(); c.moveTo(X, 82); if (wl) c.quadraticCurveTo(X - 6, 34, X + 18, 40); else c.lineTo(X, 40); c.stroke(); } c.lineCap = 'butt'; for (const s of [-1, 1]) { const y = 70 - (s > 0 ? 8 : 0); tri(c, [[X, y + 6], [X + s * 14, y - 10], [X + s * 30, y - 6], [X + s * 18, y + 8]], K); tri(c, [[X + s * 3, y + 3], [X + s * 15, y - 6], [X + s * 25, y - 4], [X + s * 16, y + 4]], ART.mix(gr, '#ffffff', .25)); }
  if (st === 'bud') { el(c, X, 32, 15, 19, K); el(c, X, 32, 11, 15, pc); el(c, X - 4, 27, 3, 6, '#ffffff'); tri(c, [[X - 14, 34], [X - 6, 40], [X, 32], [X + 6, 40], [X + 14, 34], [X + 8, 52], [X - 8, 52]], K); tri(c, [[X - 10, 40], [X - 5, 44], [X, 38], [X + 5, 44], [X + 10, 40], [X + 6, 48], [X - 6, 48]], '#5ad06a'); }
  if (st === 'bloom') { for (const [o, z] of [[4, K], [0, pc]]) for (let i = 0; i < 6; i++) { const a = i * 1.047 + .2; el(c, X + Math.cos(a) * 17, 30 + Math.sin(a) * 17, 12 + o, 12 + o, z); } for (let i = 0; i < 6; i++) { const a = i * 1.047 + .2; el(c, X + Math.cos(a) * 19 - 2, 30 + Math.sin(a) * 19 - 3, 5, 4, ART.mix(pc, '#ffffff', .55)); } el(c, X, 30, 15, 15, K); el(c, X, 30, 12, 12, '#ffd23f'); for (const x of [43, 53]) el(c, x, 28, 2, 3, K); c.strokeStyle = K; c.lineWidth = 2.4; c.beginPath(); c.arc(X, 31, 5, .3, 2.8); c.stroke(); }
  if (wl) { el(c, X + 24, 48, 15, 14, K); el(c, X + 24, 48, 11, 10, '#a87850'); el(c, X + 20, 46, 2, 2, K); el(c, X + 28, 46, 2, 2, K); c.strokeStyle = K; c.lineWidth = 2; c.beginPath(); c.arc(X + 24, 55, 3.4, 3.5, 5.9); c.stroke(); tri(c, [[X - 18, 82], [X - 6, 78], [X - 10, 88]], '#c89060'); } });
function drawPlant(p, w, s) {
  const x = GX + (p.t % cols) * T, y = GY + Math.floor(p.t / cols) * T, ok = w === p.w && s === p.s, over = w > p.w || s > p.s;
  const cx = x + T / 2, st = over ? 'wilt' : ok ? 'bloom' : 'bud', b = Math.sin(PP.time * (ended ? 6 : 2) + p.t * 2); ART.shade(cx, y + T * .76, T * .26, T * .06, .3); ART.put(plA(p.kind, st), cx, y + T * .4 - (ended ? Math.abs(b) * 1.6 : 0), T * .86 / 96, { rot: b * (ended ? .1 : .04) });
  // needs pips
  const tot = p.w + p.s; if (!tot) return;
  let k = 0; const ex = (w > p.w || s > p.s) ? 1 : 0, px0 = Math.round(cx - ((tot + ex) * 6 - 1) / 2), py = y + T - 6;
  PP.rect(px0 - 2, py - 2, (tot + ex) * 6 + 3, 8, K); PP.rect(px0 - 1.2, py - 1.2, (tot + ex) * 6 + 1.4, 6.4, '#24285c');
  for (let i = 0; i < p.w; i++, k++) { const c = i < w ? '#5ac8ff' : '#4a5aa0'; ART.puff(px0 + k * 6 + 2.5, py + 2.6, 2, c); g.fillStyle = c; g.beginPath(); g.moveTo(px0 + k * 6 + 2.5, py - 1); g.lineTo(px0 + k * 6 + 4.3, py + 2); g.lineTo(px0 + k * 6 + .7, py + 2); g.fill(); if (i < w) PP.rect(px0 + k * 6 + 1.6, py + 2, .8, 1.2, '#ffffff'); }
  for (let i = 0; i < p.s; i++, k++) { const c = i < s ? '#ffd23f' : '#6a6480'; ART.puff(px0 + k * 6 + 2.5, py + 2, 2.6, c); if (i < s) ART.puff(px0 + k * 6 + 2, py + 1.4, 1, '#fffbd0'); }
  if (ex) { PP.rect(px0 + k * 6, py - .4, 5, 5, '#ff4a4a'); PP.rect(px0 + k * 6 + 2, py, 1, 2.6, '#fff'); PP.rect(px0 + k * 6 + 2, py + 3.2, 1, 1, '#fff'); }
}
const spA = t => art('sp' + t, 72, 66, c => { const sp = SP[t], cl = (q, l) => { for (const [o, z] of [[4, K], [0, q]]) { el(c, 22, 30, 14 + o, 12 + o, z); el(c, 50, 30, 14 + o, 12 + o, z); el(c, 36, 20, 17 + o, 15 + o, z); Q(c, 20, 26 - o, 32, 16 + o * 2, z); } el(c, 30, 14, 9, 6, l); el(c, 18, 26, 6, 4, l); }, dr = (x, y) => { tri(c, [[x, y - 9], [x + 7, y + 3], [x - 7, y + 3]], K); el(c, x, y + 4, 7, 6, K); tri(c, [[x, y - 4], [x + 4, y + 3], [x - 4, y + 3]], '#5ac8ff'); el(c, x, y + 4, 4, 4, '#5ac8ff'); };
  if (sp.w && !sp.s) { cl(t === 'storm' ? '#9aa4d8' : t === 'burst' ? '#c8f0ff' : '#ffffff', '#ffffff'); if (t === 'storm') { tri(c, [[40, 36], [24, 54], [34, 54], [28, 66], [50, 48], [39, 48], [47, 36]], K); tri(c, [[40, 39], [30, 51], [39, 51], [34, 60], [46, 50], [36, 50], [44, 39]], '#ffe95a'); } else { dr(20, 52); dr(52, 52); if (t === 'rain') dr(36, 57); } }
  else if (sp.s && !sp.w) { const n = t === 'shine' ? 12 : 8; for (const [o, z] of [[3, K], [0, '#ff9a2a']]) for (let i = 0; i < n; i++) { const a = i * 6.283 / n; tri(c, [[36 + Math.cos(a - .2) * 15, 33 + Math.sin(a - .2) * 15], [36 + Math.cos(a) * (29 + o), 33 + Math.sin(a) * (29 + o)], [36 + Math.cos(a + .2) * 15, 33 + Math.sin(a + .2) * 15]], z); } el(c, 36, 33, 19, 19, K); el(c, 36, 33, 15, 15, '#ffd23f'); el(c, 31, 27, 6, 5, '#fffbd0'); for (const x of [30, 42]) el(c, x, 34, 2, 3, K); c.strokeStyle = K; c.lineWidth = 2; c.beginPath(); c.arc(36, 37, 4, .3, 2.8); c.stroke(); }
  else { [[34, K, 8], [31, '#ff5a6a', 6], [26, '#ffb03a', 6], [21, '#ffe95a', 6], [16, '#5ad06a', 6], [11, '#5aa8ff', 6], [6, K, 5]].forEach(([r, q, w]) => { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(36, 44, r, 3.14, 6.283); c.stroke(); }); for (const x of [10, 62]) { for (const [o, z] of [[3, K], [0, '#ffffff']]) { el(c, x - 5, 48, 7 + o, 6 + o, z); el(c, x + 5, 48, 7 + o, 6 + o, z); el(c, x, 43, 7 + o, 7 + o, z); } } } });
function spellIcon(t, x, y, a, hintMark, k = .2) { ART.put(spA(t), x, y, k, { a }); if (hintMark) { ART.glow(x + 6, y - 6, 7, '#d8a8ff', .9); ART.star(x + 6, y - 6, 1, .4); } }
function tray() {
  ART.panel(2, 14, 92, 164, '#24285c'); const by = Math.sin(PP.time * 2) * 1; ART.shade(18, 55, 9, 1.8, .4); ART.put(wizA('#8a5af0', 0), 19, 36 + by * .4, .2, { sy: 1 + by * .015 }); ART.glow(28.6, 29.6, 8, '#8af0ff', .6 + Math.sin(PP.time * 5) * .2);
  PP.text('SPELLS', 64, 28, { a: 'c', c: '#ffe95a' }); PP.rect(42, 38, 46, 1, '#5a64b8');
  const n = spells.length, rowH = Math.min(15, Math.floor(108 / n));
  spells.forEach((t, k) => { const y = 60 + k * rowH, on = sel === k && !placed[k], used = !!placed[k];
    if (PP.button('', 6, y, 84, rowH - 2, { fill: on ? '#ffd23f' : used ? '#3a4080' : '#6a80d8' })) { if (placed[k]) { placed[k] = null; } sel = k; PP.sfx('click'); }
    g.globalAlpha = used ? .4 : 1; spellIcon(t, 16, y + rowH / 2 - 1, 1, 0, Math.min(.19, (rowH - 1) / 66)); PP.text(SP[t].n, 26, y + rowH / 2 - 4, { c: on ? K : '#ffffff' }); g.globalAlpha = 1;
    // mini shape
    const sp = SP[t]; for (const [dx, dy] of sp.cells) PP.rect(83 + dx * 2, y + rowH / 2 - 1 + dy * 2, 2, 2, used ? '#5a64a0' : on ? K : sp.c); });
  const tip = L === 0 ? ['TAP THE GARDEN', 'TO CAST RAIN', 'MAKE EVERY', 'PLANT BLOOM'] : L === 1 ? ['BLUE DOTS UNDER', 'A PLANT = RAIN', 'IT NEEDS', 'NOT TOO MUCH!'] : L === 2 ? ['GOLD DOTS =', 'SUNSHINE', 'CACTI WANT', 'NO WEATHER'] : ['TAP A SPELL ON', 'THE MAP TO', 'PICK IT UP'];
  if (60 + n * rowH < 130) tip.forEach((t, i) => PP.text(t, 48, 136 + i * 9, { a: 'c', c: L < 3 ? '#e0e8ff' : '#a8b4e8' }));
}
function endPanel() {
  const st = hints === 0 ? 3 : hints === 1 ? 2 : 1;
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(80, 38, 160, 102, '#24285c'); PP.rect(81, 39, 158, 21, '#8ae06a'); PP.text('IN BLOOM!', 160, 42.6, { a: 'c', s: 2, c: K });
  for (let i = 0; i < 3; i++) ART.star(136 + i * 24, 73, i < st, 1);
  PP.text(hints ? hints + (hints > 1 ? ' HINTS USED' : ' HINT USED') : 'NO HINTS NEEDED', 160, 87, { a: 'c', c: '#fff' });
  const nx = L + 1 < NL;
  if (nx && PP.button('NEXT', 92, 100, 66, 16, { fill: '#8ae06a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 100, nx ? 66 : 136, 16, { fill: '#ffc27a' })) start(L);
  if (PP.button('GARDENS', 110, 120, 100, 14, { fill: '#c8a4ff' })) state = 'menu';
}
let page = 0;
function menu() {
  ART.pace(); skyB(); ART.put(wizA('#8a5af0', 0), 13, 20, .2, {}); spellIcon('beam', 305, 16, 1, 0, .28); ART.title(['WEATHER WIZARD'], 5, ['#ffe95a'], PP.time, 2.5);
  PP.text('RAIN AND SUN IN JUST THE RIGHT AMOUNTS', 160, 31, { a: 'c', c: '#ffffff', sh: K });
  for (let k = 0; k < 15; k++) { const i = page * 15 + k; if (i >= NL) break; const c = k % 5, r = Math.floor(k / 5), x = 22 + c * 56, y = 44 + r * 38, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 52, 34, { fill: '#fff4dc', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 26, y + 5, { a: 'c', s: 1.5, c: K }); for (let j = 0; j < 3; j++) ART.star(x + 15 + j * 11, y + 25, j < st, .5); }
    else PP.button('LOCKED', x, y, 52, 34, { disabled: true }); }
  if (page > 0 && PP.button('<', 4, 80, 14, 30, { fill: '#8ad4ff' })) page--;
  if (page < 1 && PP.button('>', W - 18, 80, 14, 30, { fill: '#8ad4ff' })) page++;
  PP.text('PAGE ' + (page + 1) + '/2', 160, 166, { a: 'c', c: '#ffffff', sh: K });
}
