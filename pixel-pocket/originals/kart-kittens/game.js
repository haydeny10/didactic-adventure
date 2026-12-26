/* Kart Kittens - an original Pixel Pocket kart racer */
const W = 320, H = 200;
const g = ART.start(W, H, '#2f6b2a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, 960, 600, f), 0, 0, W, H);
const pal = { k: '#1a1410', w: '#fff', o: '#ff9a3c', O: '#c46a1c', g: '#9e9e9e', G: '#616161', b: '#2b2b2b', y: '#ffd23f', p: '#ff9eb5', s: '#f2e6d0', S: '#c9b48a', c: '#7fe3ff', B: '#3a2a20', r: '#e0503a', e: '#5fd35f', u: '#3f7ad9', v: '#c98cff' };
/* top-down kart pointing right, cat head on top */
const kartRows = (body, fur, fur2) => [
  '..kk....kk..',
  '.kbbk..kbbk.',
  'kBBBBBBBBBBk',
  'kBBFFkFFBBBk',
  'kBBFFFFfFFBk',
  'kBBFFFFFFFBk',
  'kBBFFfFFFFBk',
  'kBBFFkFFBBBk',
  'kBBBBBBBBBBk',
  '.kbbk..kbbk.',
  '..kk....kk..'].map(r => r.replace(/B/g, body).replace(/F/g, fur).replace(/f/g, fur2));
const CATS = [
  { n: 'GINGER', img: PP.sprite(kartRows('r', 'o', 'O'), pal, 1), col: '#ff9a3c' },
  { n: 'SMOKEY', img: PP.sprite(kartRows('u', 'g', 'G'), pal, 1), col: '#9e9e9e' },
  { n: 'SNOWY', img: PP.sprite(kartRows('e', 's', 'S'), pal, 1), col: '#f2e6d0' },
  { n: 'MIDNIGHT', img: PP.sprite(kartRows('v', 'B', 'k'), pal, 1), col: '#c98cff' },
];
const BOX = PP.sprite(['.yyyyyy.', 'yykkkkyy', 'yykyykyy', 'yyyykkyy', 'yyykkyyy', 'yyyyyyyy', 'yyykkyyy', '.yyyyyy.'], pal, 1);
const YARN = PP.sprite(['..pppp..', '.pwppwp.', 'ppwppwpp', 'pwppwppp', 'ppppwppp', 'ppwppwpp', '.pppppp.', '..pppp.p'], pal, 1);
const FISH = PP.sprite(['....ccc.c', '..ccccccc', 'ckccccc.c', '..ccccccc', '....ccc.c'], pal, 2);
const TRACKS = [
  { n: 'MEADOW LOOP', grass: '#4f9a3f', grass2: '#468a38', road: '#7a7a82', curb: '#e0503a', deco: 'flowers', pts: [[60, 60], [160, 36], [262, 54], [292, 110], [250, 160], [180, 140], [130, 176], [52, 168], [30, 112]] },
  { n: 'SUNNY BEACH', grass: '#e8d39a', grass2: '#ddc68a', road: '#8a8079', curb: '#3f7ad9', deco: 'beach', pts: [[40, 50], [120, 40], [150, 90], [200, 40], [284, 52], [290, 150], [220, 176], [170, 130], [110, 176], [36, 160]] },
  { n: 'SNOWY PEAKS', grass: '#e9f1f7', grass2: '#dce8f0', road: '#6f7c8a', curb: '#c98cff', deco: 'snow', pts: [[50, 40], [270, 40], [292, 90], [200, 100], [180, 130], [280, 150], [260, 180], [60, 180], [30, 140], [110, 110], [30, 80]] },
];
const RW = 26;
/* ---------- track build ---------- */
let path = [], trackImg, mask, maskData, boxes = [], traps = [], T;
function catmull(pts, n) {
  const out = [], L = pts.length;
  for (let i = 0; i < L; i++) { const p0 = pts[(i - 1 + L) % L], p1 = pts[i], p2 = pts[(i + 1) % L], p3 = pts[(i + 2) % L];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
  return out;
}
function strokePath(c, w, col, dash) { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.beginPath(); path.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.stroke(); c.setLineDash([]); }
function buildTrack(t) {
  T = t; path = catmull(t.pts, 24);
  trackImg = document.createElement('canvas'); trackImg.width = W; trackImg.height = H; const c = trackImg.getContext('2d');
  c.fillStyle = t.grass; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 400; i++) { c.fillStyle = t.grass2; c.fillRect(PP.ri(0, W), PP.ri(0, H), 2, 1); }
  if (t.deco === 'beach') { c.fillStyle = '#3f9ad9'; c.fillRect(0, H - 14, W, 14); c.fillStyle = '#7fd0ff'; for (let x = 0; x < W; x += 8) c.fillRect(x + (x % 16 ? 2 : 0), H - 14, 4, 1); }
  strokePath(c, RW + 6, t.curb); strokePath(c, RW + 6, '#fff', [6, 6]); strokePath(c, RW, t.road); strokePath(c, 1, '#ffffff55', [4, 6]);
  /* start line */
  const a = path[0], b = path[1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate(a[0], a[1]); c.rotate(ang); for (let i = -RW / 2; i < RW / 2; i += 3) for (let j = 0; j < 2; j++) { c.fillStyle = ((i / 3 | 0) + j) % 2 ? '#fff' : '#111'; c.fillRect(j * 3 - 3, i, 3, 3); } c.restore();
  mask = document.createElement('canvas'); mask.width = W; mask.height = H; const m = mask.getContext('2d'); strokePath(m, RW + 4, '#000'); maskData = m.getImageData(0, 0, W, H).data;
  /* decorations off-road */
  for (let i = 0; i < 70; i++) { const x = PP.ri(4, W - 8), y = PP.ri(16, H - 8); if (onRoad(x, y, 10)) continue;
    if (t.deco === 'flowers') { c.fillStyle = PP.pick(['#ffd23f', '#fff', '#ff9eb5', '#c98cff']); c.fillRect(x, y, 2, 2); c.fillStyle = '#2f6b2a'; c.fillRect(x, y + 2, 1, 2); if (i % 7 === 0) { c.fillStyle = '#2e7a33'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.fillStyle = '#3f9a40'; c.beginPath(); c.arc(x - 1, y - 2, 4, 0, 7); c.fill(); } }
    if (t.deco === 'beach') { if (i % 5 === 0 && y < H - 22) { c.fillStyle = '#8a5a2e'; c.fillRect(x, y, 2, 8); c.fillStyle = '#3f9a40'; c.fillRect(x - 4, y - 2, 10, 2); c.fillRect(x - 2, y - 4, 6, 2); } else { c.fillStyle = '#f7e7b8'; c.fillRect(x, y, 2, 1); } }
    if (t.deco === 'snow') { if (i % 4 === 0) { c.fillStyle = '#2e6b4a'; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x - 5, y + 3); c.lineTo(x + 5, y + 3); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 1, y - 9, 2, 2); c.fillStyle = '#6b4a2e'; c.fillRect(x - 1, y + 3, 2, 2); } else { c.fillStyle = '#fff'; c.fillRect(x, y, 1, 1); } }
  }
  boxes = []; [.18, .43, .68, .9].forEach(f => { const i = Math.floor(path.length * f), p = path[i], q = path[(i + 1) % path.length], a = Math.atan2(q[1] - p[1], q[0] - p[0]); [-1, 0, 1].forEach(o => boxes.push({ x: p[0] - Math.sin(a) * o * 8, y: p[1] + Math.cos(a) * o * 8, t: 0 })); });
  traps = [];
}
const onRoad = (x, y, r = 0) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return false; return maskData[(y * W + x) * 4 + 3] > 100; };
/* the painted tracks: same road, much more to look at */
function paintKart(c) { const t = T, sn = t.deco === 'snow', be = t.deco === 'beach', r = ART.rnd(trackI * 57 + 23), G = sn ? ['#eef6ff', '#ffffff', '#d8e6f8'] : be ? ['#f8dc98', '#ffe8b4', '#f0cc84'] : ['#5cb452', '#68c25a', '#52a84c'];
  Q(c, 0, 0, 960, 600, G[0]); for (let k = 0; k < 44; k++) el(c, r() * 960, r() * 600, 36 + r() * 90, 18 + r() * 44, G[1 + k % 2]); for (let k = 0; k < 700; k++) { const x = r() * 960, y = r() * 600; if (sn) Q(c, x, y, 2, 2, k % 3 ? '#ffffff' : '#c4d8f0'); else if (be) Q(c, x, y, 3, 2, k % 2 ? '#fff4d0' : '#dcb46c'); else line(c, x, y, x + 1, y - 4, k % 2 ? '#84dc6c' : '#449644'); }
  if (be) { for (let x = 0; x < 960; x++) { const q = Math.sin(x * .025) * 5 + Math.sin(x * .06) * 2; Q(c, x, 550 + q, 1, 60, '#fff8dc'); Q(c, x, 554 + q, 1, 50, '#5ad0e8'); Q(c, x, 562 + q, 1, 50, '#3aa8e0'); } for (let k = 0; k < 40; k++) Q(c, r() * 960, 566 + r() * 30, 14 + r() * 16, 2, '#a8ecff'); }
  c.save(); c.scale(3, 3); c.save(); c.translate(1, 2.4); strokePath(c, RW + 9, sn ? 'rgba(90,120,180,.3)' : 'rgba(30,40,50,.28)'); c.restore(); strokePath(c, RW + 8.4, K); strokePath(c, RW + 6.8, t.curb); c.lineCap = 'butt'; { const cap = c.lineCap; c.lineJoin = 'round'; c.lineWidth = RW + 6.8; c.strokeStyle = '#ffffff'; c.setLineDash([6, 6]); c.beginPath(); path.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.stroke(); c.setLineDash([]); } const RC = sn ? ['#6a7698', '#7480a6'] : be ? ['#8c7c80', '#988890'] : ['#666a8c', '#70759a']; strokePath(c, RW + 1, K); strokePath(c, RW, RC[0]); strokePath(c, RW - 5, RC[1]);
  for (let k = 0; k < 1200; k++) { const p = path[Math.floor(r() * path.length)], a = r() * 6.28, q = r() * RW * .47; c.fillStyle = k % 2 ? 'rgba(255,255,255,.14)' : 'rgba(20,20,50,.16)'; c.fillRect(p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q, .8, .8); }
  c.lineCap = 'butt'; c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,255,255,.75)'; c.setLineDash([5, 6]); c.beginPath(); path.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.stroke(); c.setLineDash([]);
  const a = path[0], b = path[1]; c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#ffffff' : K; c.fillRect(j * 3.25 - 3.25, -RW / 2 + i * 3.25, 3.3, 3.3); } c.restore(); c.restore();
  /* trees, flowers and shells, back to front */ const D = []; for (let k = 0; k < 900 && D.length < 80; k++) { const x = 6 + r() * 308, y = 26 + r() * 170, big = D.length < 22, m = big ? 13 : 5; if (be && y > (big ? 178 : 180)) continue; let ok = true; for (let q = 0; q < 6.2 && ok; q += .52) if (onRoad(x + Math.cos(q) * m, y - (big ? 6 : 0) + Math.sin(q) * m, 0)) ok = false; if (!ok || onRoad(x, y) || onRoad(x, y - 6) || D.some(d => Math.hypot(d[0] - x, d[1] - y) < (big ? 11 : 6))) continue; D.push([x, y, big, r()]); }
  D.sort((p, q) => p[1] - q[1]).forEach(([x, y, big, v]) => { x *= 3; y *= 3; if (big) { const n = sn ? (v < .75 ? 'pine' : 'rock') : be ? (v < .7 ? 'palm' : v < .85 ? 'rock' : 'bush') : v < .55 ? 'tree' : v < .85 ? 'bush' : 'rock', s = ART.deco(n), z = n === 'bush' || n === 'rock' ? 1.2 : 1.25; el(c, x + 4, y, s.width * z * .36, 6, sn ? 'rgba(90,120,180,.35)' : 'rgba(30,40,50,.28)'); c.imageSmoothingEnabled = false; c.drawImage(s, x - s.width * z / 2, y - s.height * z + 3, s.width * z, s.height * z); }
    else if (sn) { oe(c, x, y, 7, 5, '#ffffff', '#a8bce0'); el(c, x - 2, y - 2, 3, 1, '#e8f2ff'); } else if (be) { if (v < .5) { tri(c, [[x, y - 7], [x + 6, y + 5], [x - 6, y + 5]], K); tri(c, [[x, y - 5], [x + 4, y + 4], [x - 4, y + 4]], v < .25 ? '#ff9a8a' : '#ffffff'); } else { oe(c, x, y, 5, 4, '#c8bcc0', '#7a6a78'); } } else { const f = ['#ffd23f', '#ffffff', '#ff8ab4', '#c89aff'][Math.floor(v * 4)]; line(c, x, y + 1, x, y + 8, '#2f7a3a', 2); [[0, -4], [4, 0], [0, 4], [-4, 0]].forEach(p => el(c, x + p[0], y + p[1], 3, 3, f)); el(c, x, y, 2, 2, '#ff9a3c'); } }); }
/* karts from above with a kitten at the wheel, nose right */
const FUR = [['#ff9a3c', '#c8641c', '#ffe0b0'], ['#a4acc4', '#6a7494', '#e8ecf8'], ['#fff4e0', '#e0c89a', '#ffffff'], ['#4a4064', '#2c2444', '#8a7cb0']], BODY = ['#f0483e', '#3f8af0', '#4ac85a', '#b070f0'];
const kartA = i => art('kk' + i, 72, 54, c => { const f = BODY[i], d = ART.mix(f, '#201040', .35), l = ART.mix(f, '#ffffff', .5), [F1, F2, F3] = FUR[i]; [[10, 1], [47, 3], [10, 41], [47, 39]].forEach(([x, y]) => { Q(c, x, y, 16, 12, K); Q(c, x + 2, y + 2, 12, 8, '#4a4668'); Q(c, x + 4, y + 2, 2, 8, '#8a86a8'); Q(c, x + 9, y + 2, 2, 8, '#8a86a8'); });
  Q(c, 2, 12, 9, 30, K); Q(c, 4, 14, 6, 26, d); Q(c, 4, 14, 6, 5, l); tri(c, [[8, 9], [46, 9], [68, 18], [70, 27], [68, 36], [46, 45], [8, 45]], K); tri(c, [[10, 11], [45, 11], [66, 20], [67, 27], [66, 34], [45, 43], [10, 43]], f); tri(c, [[10, 11], [45, 11], [66, 20], [45, 15], [10, 15]], l); tri(c, [[10, 43], [45, 43], [66, 34], [45, 39], [10, 39]], d); tri(c, [[52, 23], [66, 27], [52, 31]], '#ffffff'); [19, 35].forEach(y => { el(c, 62, y, 3, 2, K); el(c, 62, y, 2, 1, '#fff8c0'); }); Q(c, 14, 16, 32, 22, K); Q(c, 16, 18, 28, 18, '#5a3a4a'); line(c, 45, 20, 45, 34, K, 4); line(c, 46, 21, 46, 33, '#c8d0ec', 2);
  /* tail, paws, head */ line(c, 13, 27, 4, 33, K, 6); line(c, 13, 27, 5, 32, F1, 3); [[43, 20], [43, 34]].forEach(p => oe(c, p[0], p[1], 3, 2, F3)); oe(c, 24, 27, 9, 10, F1); tri(c, [[24, 18], [33, 9], [38, 18]], K); tri(c, [[24, 36], [33, 45], [38, 36]], K); tri(c, [[27, 18], [33, 12], [36, 18]], F1); tri(c, [[27, 36], [33, 42], [36, 36]], F1); tri(c, [[30, 18], [33, 14], [34, 18]], '#ff9ab4'); tri(c, [[30, 36], [33, 40], [34, 36]], '#ff9ab4'); oe(c, 32, 27, 11, 11, F1); [[24, 23], [22, 27], [24, 31]].forEach(p => Q(c, p[0], p[1] - 1, 7, 2, F2)); el(c, 40, 27, 4, 6, F3); el(c, 43, 27, 1, 2, '#ff6a8a'); [22, 32].forEach(y => { el(c, 36, y, 3, 2, i === 3 ? '#ffe66a' : '#ffffff'); el(c, 37, y, 1, 2, K); }); });
const boxA = art('kkbox', 33, 33, c => { Q(c, 0, 2, 33, 29, K); Q(c, 2, 0, 29, 33, K); Q(c, 2, 2, 29, 29, '#ffc22b'); Q(c, 2, 2, 29, 5, '#fff0a0'); Q(c, 2, 26, 29, 5, '#e08a1a'); [[4, 4], [26, 4], [4, 26], [26, 26]].forEach(p => Q(c, p[0], p[1], 3, 3, K)); [['#ffffff', 0]].forEach(() => { line(c, 11, 12, 13, 9, K, 5); line(c, 13, 9, 20, 9, K, 5); line(c, 20, 9, 21, 14, K, 5); line(c, 21, 14, 16, 17, K, 5); line(c, 16, 17, 16, 19, K, 5); Q(c, 14, 22, 5, 5, K); line(c, 11, 12, 13, 9, '#fff', 2); line(c, 13, 9, 20, 9, '#fff', 2); line(c, 20, 9, 21, 14, '#fff', 2); line(c, 21, 14, 16, 17, '#fff', 2); line(c, 16, 17, 16, 19, '#fff', 2); Q(c, 15, 23, 3, 3, '#fff'); }); });
const yarnA = art('kkyarn', 36, 33, c => { line(c, 24, 26, 34, 30, K, 4); line(c, 24, 26, 34, 30, '#ff8ab4', 2); oe(c, 15, 16, 13, 13, '#ff8ab4'); el(c, 11, 10, 6, 5, '#ffc4d8'); [[4, 12, 22, 26], [8, 7, 26, 20], [3, 19, 14, 28]].forEach(p => line(c, ...p, '#d8507c', 2)); [[6, 24, 22, 6], [12, 28, 27, 13]].forEach(p => line(c, ...p, '#ffe0ec', 1)); });
const fishA = art('kkfish', 48, 27, c => { tri(c, [[14, 13], [0, 1], [0, 26]], K); tri(c, [[14, 13], [2, 5], [2, 22]], '#3aa0f0'); oe(c, 27, 13, 17, 10, '#5ac8ff'); el(c, 27, 17, 14, 5, '#c8f4ff'); el(c, 24, 8, 9, 3, '#a8ecff'); line(c, 32, 6, 32, 20, '#2a7ac8', 1); el(c, 37, 11, 3, 3, '#ffffff'); el(c, 38, 11, 1, 2, K); });
/* ---------- karts ---------- */
let karts = [], state = 'menu', players = 1, trackI = 0, cd = 0, raceT = 0, finishOrder = [], LAPS = 3, menuSel = 0, best = PP.load('kart-kittens', { laps: {} });
function nearest(k) { let bi = k.idx, bd = 1e9; for (let d = -6; d < 14; d++) { const i = (k.idx + d + path.length) % path.length, p = path[i], dd = (p[0] - k.x) ** 2 + (p[1] - k.y) ** 2; if (dd < bd) { bd = dd; bi = i; } } return bi; }
function startRace() {
  buildTrack(TRACKS[trackI]); karts = []; finishOrder = [];
  const p0 = path[0], p1 = path[3], a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  for (let i = 0; i < 4; i++) { const back = 12 + Math.floor(i / 2) * 14, side = (i % 2 ? 1 : -1) * 6;
    karts.push({ cat: CATS[i], human: i < players ? i + 1 : 0, x: p0[0] - Math.cos(a) * back - Math.sin(a) * side, y: p0[1] - Math.sin(a) * back + Math.cos(a) * side, a, v: 0, idx: path.length - 3, lap: 0, half: false, item: null, boost: 0, spin: 0, done: false, lapT: 0, best: 0, skill: [1, 1, .93, .97][i] * (i >= players ? 1 : 1), wob: PP.rnd(0, 6) }); }
  state = 'count'; cd = 3.5; raceT = 0; PP.sfx('click');
}
const KEYS = [null, { L: ['ArrowLeft', 'KeyA'], R: ['ArrowRight', 'KeyD'], U: ['ArrowUp', 'KeyW'], D: ['ArrowDown', 'KeyS'], I: ['Space', 'ShiftLeft', 'ShiftRight', 'Enter', 'KeyQ'] }];
function ctl(k) {
  if (!k.human) return null;
  let map = KEYS[1];
  if (players === 2) map = k.human === 1 ? { L: ['KeyA'], R: ['KeyD'], U: ['KeyW'], D: ['KeyS'], I: ['KeyQ', 'ShiftLeft', 'Space'] } : { L: ['ArrowLeft'], R: ['ArrowRight'], U: ['ArrowUp'], D: ['ArrowDown'], I: ['Enter', 'ShiftRight', 'Slash', 'Period'] };
  const t = PP.isTouch, pre = 'P' + k.human;
  return { l: PP.down(...map.L) || PP.down(pre + 'L'), r: PP.down(...map.R) || PP.down(pre + 'R'), u: PP.down(...map.U) || t, d: PP.down(...map.D), i: PP.hit(...map.I) || PP.hit(pre + 'I') };
}
function useItem(k) {
  if (!k.item) return; if (k.item === 'fish') { k.boost = 1.6; PP.sfx('power'); } else { traps.push({ x: k.x - Math.cos(k.a) * 10, y: k.y - Math.sin(k.a) * 10, t: 0 }); PP.sfx('pop'); } k.item = null;
}
function updKart(k, dt) {
  let c = ctl(k), steer = 0, gas = 1;
  if (!c) { /* AI */
    const look = path[(k.idx + 7) % path.length], ta = Math.atan2(look[1] - k.y, look[0] - k.x); let d = ta - k.a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    steer = PP.clamp(d * 3, -1, 1); gas = Math.abs(d) > .9 ? .5 : 1;
    if (k.item === 'fish' && Math.abs(d) < .2) useItem(k); if (k.item === 'yarn' && Math.random() < dt * .5) useItem(k);
  } else { steer = (c.r ? 1 : 0) - (c.l ? 1 : 0); gas = c.u ? 1 : 0; if (c.d) gas = -.6; if (c.i) useItem(k); }
  if (k.done && !k.human) gas = .4; if (k.done && k.human) { gas = .3; steer = 0; const look = path[(k.idx + 7) % path.length], ta = Math.atan2(look[1] - k.y, look[0] - k.x); let d = ta - k.a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; steer = PP.clamp(d * 3, -1, 1); }
  if (k.spin > 0) { k.spin -= dt; k.a += dt * 14; k.v *= Math.pow(.2, dt); }
  else { const road = onRoad(k.x, k.y), top = (road ? 78 : 36) * (k.boost > 0 ? 1.45 : 1) * (k.human ? 1 : k.skill * (road ? 1 : .9)) * (k.human || players === 2 ? 1 : 1);
    k.v += (gas > 0 ? 110 * gas : gas < 0 ? 160 * gas : -40) * dt; if (k.v > top) k.v = Math.max(top, k.v - 120 * dt); if (k.v < -25) k.v = -25;
    k.a += steer * dt * 3.2 * PP.clamp(Math.abs(k.v) / 40, 0, 1) * Math.sign(k.v || 1); }
  if (k.boost > 0) k.boost -= dt;
  const nx = k.x + Math.cos(k.a) * k.v * dt, ny = k.y + Math.sin(k.a) * k.v * dt;
  if (nx < 4 || nx > W - 4) k.v *= -.3; else k.x = nx; if (ny < 18 || ny > H - 4) k.v *= -.3; else k.y = ny;
  const ni = nearest(k); if (ni < k.idx - path.length / 2 && k.half) { k.lap++; k.half = false; if (k.lap > 0) { if (!k.best || k.lapT < k.best) k.best = k.lapT; } k.lapT = 0; if (k.lap >= LAPS && !k.done) { k.done = true; finishOrder.push(k); if (k.human) PP.sfx(finishOrder.length === 1 ? 'win' : 'coin'); } else if (k.human && k.lap > 0) { PP.sfx('tick'); PP.floatText(k.lap === LAPS - 1 ? 'FINAL LAP!' : 'LAP ' + (k.lap + 1), W / 2, 60, '#ffd23f'); } }
  if (ni > path.length * .4 && ni < path.length * .6) k.half = true;
  k.idx = ni; k.lapT += dt;
  /* boxes */
  for (const b of boxes) if (b.t <= 0 && Math.hypot(b.x - k.x, b.y - k.y) < 7) { b.t = 4; if (!k.item) { k.item = Math.random() < .6 ? 'fish' : 'yarn'; if (k.human) PP.sfx('coin'); if (PP.isTouch && k.human) setTimeout(() => useItem(k), 300); } }
  for (const t of traps) if (!t.dead && t.t > .4 && Math.hypot(t.x - k.x, t.y - k.y) < 6) { t.dead = 1; k.spin = .9; PP.sfx('hit'); PP.burst(k.x, k.y, 10, ['#ff9eb5', '#fff'], 40, .5, 0); }
}
const prog = k => k.lap * path.length + k.idx + (k.done ? 1e6 * (10 - finishOrder.indexOf(k)) : 0);
const MUS_G = PP.genSong('kart-kittens', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') return menu();
  if (state === 'results') { if (PP.hit(...PP.K.A, 'Enter') || PP.ptr.hit) { state = 'menu'; PP.sfx('click'); } return; }
  PP.vbuttons(players === 1 ? [{ k: 'P1L', x: 4, y: 156, w: 40, h: 40, label: '←' }, { k: 'P1R', x: 48, y: 156, w: 40, h: 40, label: '→' }, { k: 'ArrowDown', x: 232, y: 156, w: 40, h: 40, label: 'BRAKE' }, { k: 'P1I', x: 276, y: 156, w: 40, h: 40, label: 'ITEM' }]
    : [{ k: 'P1L', x: 4, y: 156, w: 36, h: 40, label: '←' }, { k: 'P1R', x: 44, y: 156, w: 36, h: 40, label: '→' }, { k: 'P2L', x: 240, y: 156, w: 36, h: 40, label: '←' }, { k: 'P2R', x: 280, y: 156, w: 36, h: 40, label: '→' }]);
  if (state === 'count') { const before = Math.ceil(cd); cd -= dt; if (Math.ceil(cd) !== before && cd > 0) PP.sfx('tick'); if (cd <= 0) { state = 'race'; PP.sfx('power'); } return; }
  raceT += dt;
  for (const b of boxes) b.t -= dt; for (const t of traps) t.t += dt; traps = traps.filter(t => !t.dead && t.t < 25);
  karts.forEach(k => updKart(k, dt));
  for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++) { const a = karts[i], b = karts[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 9 && d > 0) { const p = (9 - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p; a.v *= .97; b.v *= .97; if (Math.random() < .1 && (a.human || b.human)) PP.sfx('tick'); } }
  const humans = karts.filter(k => k.human);
  if (humans.every(k => k.done) && (finishOrder.length >= 4 || raceT > 0 && humans.every(k => k.done) && (karts.filter(k => k.done).length === 4 || (endWait += dt) > 4))) {
    karts.filter(k => !k.done).sort((a, b) => prog(b) - prog(a)).forEach(k => { k.done = true; finishOrder.push(k); });
    const bk = T.n; humans.forEach(h => { if (h.best && (!best.laps[bk] || h.best < best.laps[bk])) best.laps[bk] = h.best; }); PP.save('kart-kittens', best);
    state = 'results'; endWait = 0;
  }
}
let endWait = 0;
function menu() {
  PP.vbuttons([]);
  if (PP.hit(...PP.K.U)) menuSel = (menuSel + 2) % 3; if (PP.hit(...PP.K.D)) menuSel = (menuSel + 1) % 3;
  if (PP.hit(...PP.K.L)) { if (menuSel === 0) players = 1; if (menuSel === 1) trackI = (trackI + 2) % 3; PP.sfx('click'); }
  if (PP.hit(...PP.K.R)) { if (menuSel === 0) players = 2; if (menuSel === 1) trackI = (trackI + 1) % 3; PP.sfx('click'); }
  if (PP.hit('Enter', 'Space') && menuSel === 2) startRace();
  if (PP.hit('Enter', 'Space') && menuSel < 2) menuSel = 2;
}
function drawKart(k) { const i = CATS.indexOf(k.cat), ca = Math.cos(k.a), sa = Math.sin(k.a); g.save(); g.translate(k.x + 1.2, k.y + 2.4); g.rotate(k.a); g.fillStyle = 'rgba(16,14,40,.32)'; g.beginPath(); g.ellipse(0, 0, 9.4, 6.8, 0, 0, 7); g.fill(); g.restore();
  if (k.boost > 0) { ART.glow(k.x - ca * 11, k.y - sa * 11, 11, '#ffb02a', .85); g.save(); g.translate(k.x, k.y); g.rotate(k.a); const h = 5 + Math.random() * 7; [-3, 3].forEach(y => { tri(g, [[-9, y - 1.8], [-9, y + 1.8], [-9 - h, y]], '#ff8a2a'); tri(g, [[-9, y - .9], [-9, y + .9], [-9 - h * .6, y]], '#fff4a0'); }); g.restore(); }
  else if (state === 'race' && k.v > 10 && !onRoad(k.x, k.y)) for (let q = 0; q < 2; q++) { g.fillStyle = trackI === 2 ? 'rgba(255,255,255,.7)' : trackI ? 'rgba(248,224,164,.75)' : 'rgba(150,120,80,.5)'; g.beginPath(); g.arc(k.x - ca * 9 + PP.rnd(-3, 3), k.y - sa * 9 + PP.rnd(-3, 3), PP.rnd(1, 2.6), 0, 7); g.fill(); }
  ART.put(kartA(i), k.x, k.y, .27, { rot: k.a }); if (k.spin > 0) for (let q = 0; q < 3; q++) ART.star(k.x + Math.cos(PP.time * 7 + q * 2.1) * 9, k.y - 9 + Math.sin(PP.time * 7 + q * 2.1) * 3, true, .24);
  if (k.human) { const y = k.y - 15 + Math.sin(PP.time * 6), c = players === 2 ? BODY[i] : '#ffd23f'; if (players === 2) PP.text('P' + k.human, k.x, y - 8, { a: 'c', c: '#fff', sh: K }); tri(g, [[k.x - 5, y], [k.x + 5, y], [k.x, y + 6.4]], K); tri(g, [[k.x - 3.2, y + 1], [k.x + 3.2, y + 1], [k.x, y + 5]], c); } }
function draw() {
  ART.pace(); if (state === 'menu') return drawMenu();
  still('kkt' + trackI, paintKart);
  for (const b of boxes) if (b.t <= 0) { ART.shade(b.x, b.y + 4.4, 4.6, 1.8, .3); ART.put(boxA, b.x, b.y - 1 + Math.sin(PP.time * 4 + b.x), .27, { rot: Math.sin(PP.time * 3 + b.y) * .12 }); }
  for (const t of traps) { ART.shade(t.x, t.y + 3.4, 4.6, 1.8, .3); ART.put(yarnA, t.x, t.y, .28); }
  karts.slice().sort((a, b) => a.y - b.y).forEach(drawKart);
  LIVE.theme = ['grass', 'sea', 'snow'][trackI]; LIVE.bg = ['#3f8a34', '#2f8ac8', '#8ab0e0'][trackI]; for (const b of boxes) if (b.t <= 0) LIVE.glow(b.x, b.y, 11, '#ffe27a', .3 + .12 * Math.sin(PP.time * 4 + b.x)); LIVE.air('clouds'); LIVE.air(['leaves', 'dust', 'snow'][trackI]);
  PP.drawParts();
  /* hud */
  ART.hud(14);
  const order = karts.slice().sort((a, b) => prog(b) - prog(a));
  karts.filter(k => k.human).forEach((k, i) => { const x = i ? W - 4 : 4, a = i ? 'r' : 'l', place = order.indexOf(k) + 1;
    PP.text((players === 2 ? 'P' + k.human + ' ' : '') + ['1ST', '2ND', '3RD', '4TH'][place - 1] + '  LAP ' + Math.min(LAPS, k.lap + 1) + '/' + LAPS, x, 4, { a, c: k.cat.col });
    if (k.item) { const ix = i ? W - 130 : 120; PP.box(ix, 1, 24, 13, '#fff8e4', K); ART.put(k.item === 'fish' ? fishA : yarnA, ix + 12, 7.5, .33); } });
  if (players === 1) PP.text(PP.fmtTime ? PP.fmtTime(raceT) : raceT.toFixed(1), W - 4, 4, { a: 'r', c: '#fff' });
  if (state === 'count') { const n = Math.ceil(cd); PP.text(n > 3 ? 'READY' : n > 0 ? '' + n : 'GO!', W / 2, 80, { a: 'c', c: '#ffd23f', s: 4, sh: K }); if (cd > 3) PP.text(T.n, W / 2, 116, { a: 'c', c: '#fff', s: 2, sh: K }); }
  if (state === 'race' && raceT < 1) PP.text('GO!', W / 2, 80, { a: 'c', c: '#5fd35f', s: 4, sh: K });
  if (state === 'race' && raceT < 6 && !PP.isTouch) PP.text(players === 2 ? 'P1 WASD + Q ITEM    P2 ARROWS + ENTER ITEM' : 'ARROWS TO DRIVE  SPACE TO USE ITEM', W / 2, H - 12, { a: 'c', c: '#fff', sh: K });
  if (state === 'results') drawResults();
  PP.drawV();
}
function drawResults() {
  PP.rect(0, 0, W, H, 'rgba(30,24,70,.5)'); ART.panel(56, 14, 208, 172); PP.rect(58, 16, 204, 30, '#ffd23f');
  PP.text('RESULTS', W / 2, 21, { a: 'c', c: K, s: 3 });
  finishOrder.forEach((k, i) => { const y = 60 + i * 22; PP.box(70, y - 4, 180, 18, i === 0 ? '#ffe88a' : '#f0e4cc', K); PP.text(['1ST', '2ND', '3RD', '4TH'][i], 78, y + 1, { c: K }); ART.put(kartA(CATS.indexOf(k.cat)), 114, y + 5, .3); PP.text(k.cat.n + (k.human ? (players === 2 ? ' (P' + k.human + ')' : ' (YOU)') : ''), 130, y + 1, { c: K }); });
  const bl = best.laps[T.n]; if (bl) PP.text('BEST LAP ' + bl.toFixed(2), W / 2, 152, { a: 'c', c: '#2f5ad0' });
  if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE TO CONTINUE', W / 2, 170, { a: 'c', c: '#6a5a7a' });
}
let menuTrack = -1;
function drawMenu() {
  if (menuTrack !== trackI) { buildTrack(TRACKS[trackI]); menuTrack = trackI; }
  still('kkt' + trackI, paintKart); PP.rect(0, 0, W, H, 'rgba(30,24,70,.35)');
  ART.title(['KART KITTENS'], 14, ['#ffb04c'], PP.time, 4);
  CATS.forEach((c, i) => { ART.shade(88 + i * 48, 78, 13, 4, .3); ART.put(kartA(i), 88 + i * 48, 66 + Math.sin(PP.time * 3 + i) * 1.5, .56, { rot: -Math.PI / 2 + Math.sin(PP.time * 4 + i) * .18 }); });
  const row = (i, label, val, y) => { const on = menuSel === i; PP.box(60, y, 200, 20, on ? '#ffd23f' : '#fff8e4', K); PP.text(label, 70, y + 6, { c: K }); if (val) { PP.text('← ' + val + ' →', 250, y + 6, { a: 'r', c: on ? '#5a3000' : '#2f5ad0' }); }
    if (PP.tapped(60, y, 200, 20)) { if (i === 2) startRace(); else { menuSel = i; if (i === 0) players = 3 - players; else trackI = (trackI + 1) % 3; PP.sfx('click'); } } };
  row(0, 'RACERS', players === 1 ? '1 PLAYER' : '2 PLAYERS', 92); row(1, 'TRACK', TRACKS[trackI].n, 116); row(2, 'START RACE!', '', 140);
  const bl = best.laps[TRACKS[trackI].n]; if (bl) PP.text('BEST LAP ' + bl.toFixed(2), W / 2, 168, { a: 'c', c: '#ffe88a', sh: K });
  PP.text(PP.isTouch ? 'TAP A ROW TO CHANGE IT' : 'ARROWS TO CHOOSE, SPACE TO START', W / 2, 184, { a: 'c', c: '#fff', sh: K });
}
PP.loop(update, draw);
