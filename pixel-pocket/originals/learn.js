/* Pixel Pocket learning kit: worlds, stars, challenge levels, daily, endless, mistake tracking and the grown-ups page.
   A game calls EDU.start({ id, title:[a,b], tint:[c,c], worlds:[{ n, scene }], per, rounds, make(lv), update(dt), render(), auto(), skills:[{ n, ids }], how, hero(x,y,t) }).
   make() sets up one question; the game calls EDU.ok(x, y, skill) or EDU.no(x, y, skill, 'what the right answer was').
   auto() answers the current question correctly, so tests can play every level. */
const EDU = (() => {
  const W = 240, H = 320, K = '#1a1a2a', Z = 3, E = { W, H, K };
  let g, C, S, state = 'menu', page = 0, T = 0, msg = '', msgT = 0, fade = 1, bank = null, wait = 0, over = null, scroll = 0, notes = [], songs = {}, seed = 0, tried = new Set(), seeded = false, seen = '';
  E.lv = null; E.done = 0; E.miss = 0; E.streak = 0; E.hearts = 0; E.score = 0; E.tried = tried;
  /* ---------- random numbers (seeded for the daily challenge) ---------- */
  E.r = () => { if (!seeded) return Math.random(); seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  E.ri = (a, b) => a + Math.floor(E.r() * (b - a + 1)); E.pick = a => a[Math.floor(E.r() * a.length)];
  E.shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(E.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* right answer plus believable wrong ones, shuffled */
  E.opts = (right, wrong, n = 4) => E.shuf([right, ...E.shuf([...new Set(wrong)].filter(x => x !== right)).slice(0, n - 1)]);
  /* ---------- pixel art ---------- */
  const arts = {};
  E.art = (key, w, h, f) => { if (!arts[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); arts[key] = c; } return arts[key]; };
  E.put = (a, x, y, k = 1, o = {}) => { g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale((o.flip ? -1 : 1) * k * (o.sx || 1), k * (o.sy || 1)); if (o.a !== undefined) g.globalAlpha = o.a; g.imageSmoothingEnabled = false; g.drawImage(a, -a.width / 2, -a.height / 2); g.restore(); };
  const R = E.R = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const el = E.el = (c, x, y, rx, ry, f) => { c.fillStyle = f; for (let j = Math.ceil(-ry); j <= ry; j++) { const k = rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .3)) ** 2)), a = Math.round(x - k), b = Math.round(x + k); c.fillRect(a, Math.round(y + j), b - a + 1, 1); } };
  const oe = E.oe = (c, x, y, rx, ry, f, o = K) => { el(c, x, y, rx + 1, ry + 1, o); el(c, x, y, rx, ry, f); };
  const tri = E.tri = (c, a, f) => { /* filled polygon on whole pixels */ const ys = a.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys)); c.fillStyle = f; for (let y = y0; y <= y1; y++) { const xs = []; for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length]; if ((p[1] <= y + .5) !== (q[1] <= y + .5)) xs.push(p[0] + (y + .5 - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) c.fillRect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1); } };
  const line = E.line = (c, x0, y0, x1, y1, f, w = 1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); c.fillStyle = f; for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n - w / 2), Math.round(y0 + (y1 - y0) * i / n - w / 2), w, w); };
  /* animal heads: { c body, l light, ears, snout, x extras } in a 48x48 picture */
  const AN = E.AN = {
    cat: { c: '#f49a3c', l: '#ffe0b0', e: 'point', w: 1, x: 'stripes' }, dog: { c: '#c98a4e', l: '#fff0d8', e: 'flop', n: 1 }, bear: { c: '#9a6238', l: '#e0b080', e: 'round', n: 1 }, bunny: { c: '#e8e4f0', l: '#ffffff', e: 'long', t: 1 }, fox: { c: '#ee6a2c', l: '#fff4e4', e: 'point', x: 'cheeks' }, frog: { c: '#5cc84a', l: '#c8f4a0', e: 'eyes' }, panda: { c: '#f4f4f8', l: '#ffffff', e: 'roundk', n: 1, x: 'patch' }, pig: { c: '#ffa0b4', l: '#ffc4d0', e: 'fold', x: 'pig' },
    lion: { c: '#f4b43c', l: '#ffe8b4', e: 'round', n: 1, x: 'mane' }, tiger: { c: '#ff9a2e', l: '#fff4e0', e: 'round', n: 1, x: 'tiger' }, elephant: { c: '#9aa8c0', l: '#c4cee0', e: 'big', x: 'trunk' }, giraffe: { c: '#ffce58', l: '#fff0c0', e: 'horn', n: 1, x: 'spots' }, zebra: { c: '#f8f8fc', l: '#ffffff', e: 'point', n: 2, x: 'zebra' }, monkey: { c: '#8a5634', l: '#f4cc9c', e: 'side', x: 'mask' }, koala: { c: '#a4aebc', l: '#e4e8f0', e: 'bigr', x: 'knose' }, hippo: { c: '#a088b0', l: '#d0b8dc', e: 'round', x: 'hippo' }, penguin: { c: '#2e3650', l: '#ffffff', e: '', x: 'peng' }, owl: { c: '#8a6240', l: '#e8cca0', e: 'tuft', x: 'owl' }, duck: { c: '#ffd83c', l: '#fff4a0', e: '', x: 'duck' }, cow: { c: '#fafafa', l: '#ffc4cc', e: 'side', x: 'cow' }, sheep: { c: '#5a5264', l: '#7a7086', e: 'flat', x: 'wool' }, mouse: { c: '#b0b4c4', l: '#ffd0dc', e: 'bigr', w: 1 }, snake: { c: '#58b84a', l: '#d8f090', e: '', x: 'tongue' }, turtle: { c: '#6ac060', l: '#c0e8a0', e: '', x: 'shell' }, crab: { c: '#f0503c', l: '#ff9a80', e: 'stalk', x: 'claw' }, whale: { c: '#3c84d8', l: '#d0ecff', e: '', x: 'spout' }, horse: { c: '#a86a3c', l: '#dca878', e: 'point', n: 2, x: 'hmane' }, yak: { c: '#6a4a38', l: '#c8a488', e: 'bull', n: 2, x: 'fringe' }, unicorn: { c: '#ffffff', l: '#ffd8ec', e: 'point', n: 2, x: 'uni' }, newt: { c: '#f08a30', l: '#ffd880', e: 'eyes' }, jellyfish: { c: '#e88ae0', l: '#ffd0fa', e: '', x: 'jelly' }, insect: { c: '#48b0a0', l: '#a0f0e0', e: 'ant' }, vulture: { c: '#e8a8a0', l: '#ffd8d0', e: '', x: 'vult' }, robin: { c: '#8a6248', l: '#ff7a4a', e: '', x: 'robin' }, octopus: { c: '#e8589a', l: '#ffb0d4', e: '', x: 'octo' }, quail: { c: '#a88058', l: '#f0dcb8', e: '', x: 'quail' } };
  E.animal = k => E.art('an-' + k, 48, 48, c => { const a = AN[k], b = a.c, l = a.l, D = '#00000030', e = a.e, x = a.x, ear = (f) => { f(1); f(-1); }, X = (s, v) => 24 + s * v;
    if (x === 'mane') for (let i = 0; i < 14; i++) oe(c, 24 + Math.cos(i * .449) * 15, 26 + Math.sin(i * .449) * 14, 5, 5, i % 2 ? '#a8541c' : '#c0661e');
    if (x === 'wool') for (let i = 0; i < 12; i++) oe(c, 24 + Math.cos(i * .524) * 14, 23 + Math.sin(i * .524) * 12, 6, 6, '#fbf8f0', '#b8b0c0');
    if (x === 'wool') el(c, 24, 23, 15, 13, '#fbf8f0');
    if (x === 'shell') { oe(c, 24, 28, 20, 15, '#b0783c'); for (let i = 0; i < 6; i++) el(c, 8 + i * 6.4, 28 + Math.abs(i - 2.5) * 2, 2, 5, '#d8a058'); }
    if (x === 'jelly' || x === 'octo') for (let i = 0; i < 6; i++) { line(c, 12 + i * 5, 32, 10 + i * 5.6 + (i % 2 ? 2 : -1), 45, K, 5); line(c, 12 + i * 5, 32, 10 + i * 5.6 + (i % 2 ? 2 : -1), 44, b, 3); }
    if (x === 'claw') ear(s => { line(c, X(s, 12), 30, X(s, 19), 18, K, 4); oe(c, X(s, 19), 14, 4, 5, b); R(c, X(s, 19) - 1, 8, 2, 5, K); });
    if (e === 'point') ear(s => { tri(c, [[X(s, 17), 4], [X(s, 4), 14], [X(s, 17), 24]], K); tri(c, [[X(s, 15.5), 7], [X(s, 6), 14], [X(s, 15.5), 22]], b); tri(c, [[X(s, 14), 10], [X(s, 9), 14], [X(s, 14), 18]], l); });
    if (e === 'long') ear(s => { oe(c, X(s, 7), 11, 4, 10, b); el(c, X(s, 7), 12, 2, 7, '#ffb4c8'); });
    if (e === 'round' || e === 'roundk') ear(s => { oe(c, X(s, 13), 13, 5, 5, e === 'roundk' ? '#2a2a38' : b); if (e === 'round') el(c, X(s, 13), 13, 2, 2, l); });
    if (e === 'bigr') ear(s => { oe(c, X(s, 16), 14, 7, 7, b); el(c, X(s, 16), 14, 4, 4, l); });
    if (e === 'big') ear(s => { oe(c, X(s, 16), 24, 7, 12, b); el(c, X(s, 17), 25, 4, 8, '#e8b8c4'); });
    if (e === 'side') ear(s => { oe(c, X(s, 18), 23, 5, x === 'cow' ? 3 : 5, x === 'cow' ? '#3a3a44' : b); el(c, X(s, 18), 23, 2, 2, l); });
    if (e === 'flat') ear(s => oe(c, X(s, 16), 25, 5, 2, b));
    if (e === 'horn') ear(s => { R(c, X(s, 6) - 2, 4, 4, 10, K); R(c, X(s, 6) - 1, 6, 2, 9, b); oe(c, X(s, 6), 5, 2, 2, '#8a5a30'); oe(c, X(s, 16), 17, 4, 2, b); });
    if (e === 'bull') ear(s => { line(c, X(s, 10), 16, X(s, 20), 12, K, 5); line(c, X(s, 20), 12, X(s, 21), 5, K, 4); line(c, X(s, 10), 16, X(s, 20), 12, '#f0e4c8', 3); line(c, X(s, 20), 12, X(s, 21), 6, '#f0e4c8', 2); });
    if (e === 'fold') ear(s => { tri(c, [[X(s, 16), 8], [X(s, 4), 13], [X(s, 16), 22]], K); tri(c, [[X(s, 14.5), 10], [X(s, 6), 14], [X(s, 14.5), 20]], '#f07a94'); });
    if (e === 'tuft') ear(s => { tri(c, [[X(s, 15), 5], [X(s, 4), 14], [X(s, 15), 18]], K); tri(c, [[X(s, 14), 8], [X(s, 6), 14], [X(s, 14), 17]], b); });
    if (e === 'eyes') ear(s => oe(c, X(s, 10), 13, 6, 6, b));
    if (e === 'stalk') ear(s => { R(c, X(s, 6) - 1, 10, 3, 10, K); });
    if (e === 'ant') ear(s => { line(c, X(s, 4), 14, X(s, 10), 4, K, 2); oe(c, X(s, 10), 4, 2, 2, '#ffd23f'); });
    if (x === 'uni' || x === 'hmane') { const m = x === 'uni' ? ['#ff8ad0', '#a88aff', '#6ad0ff'] : ['#4a2c1c', '#5c3824', '#4a2c1c']; for (let i = 0; i < 6; i++) oe(c, 8 + (i > 3 ? 1 : 0), 14 + i * 5, 4, 4, m[i % 3]); }
    oe(c, 24, 26, 15, 14, b); el(c, 24, 37, 11, 2, D);
    if (e === 'flop') ear(s => { oe(c, X(s, 15), 24, 4, 9, '#8a5630'); });
    if (x === 'cheeks') { ear(s => el(c, X(s, 9), 31, 5, 6, l)); el(c, 24, 34, 6, 4, l); }
    if (x === 'patch') ear(s => el(c, X(s, 6), 24, 4, 5, '#2a2a38'));
    if (x === 'mask') { ear(s => el(c, X(s, 5), 23, 6, 6, l)); el(c, 24, 32, 9, 6, l); }
    if (x === 'stripes' || x === 'tiger') { const d = x === 'tiger' ? '#4a2a1a' : '#c86a1c'; R(c, 23, 12, 2, 5, d); R(c, 18, 13, 2, 4, d); R(c, 28, 13, 2, 4, d); ear(s => { R(c, X(s, 12) - 2, 27, 5, 2, d); R(c, X(s, 12) - 2, 31, 4, 2, d); }); }
    if (x === 'zebra') { for (let i = 0; i < 4; i++) { R(c, 22 - i, 12 + i * 3, 4 + i * 2, 1, K); ear(s => R(c, X(s, 12) - 3, 20 + i * 4, 6, 2, K)); } }
    if (x === 'spots') [[14, 19], [33, 18], [12, 29], [36, 29], [24, 14]].forEach(p => el(c, p[0], p[1], 2, 2, '#c8803a'));
    if (x === 'cow') { el(c, 15, 20, 5, 6, '#3a3a44'); el(c, 34, 16, 4, 3, '#3a3a44'); }
    if (x === 'peng') { ear(s => el(c, X(s, 5), 25, 6, 7, l)); el(c, 24, 33, 9, 6, l); }
    if (x === 'owl') { ear(s => { oe(c, X(s, 6), 24, 6, 6, l, '#5a3c24'); }); }
    if (x === 'robin') el(c, 24, 33, 11, 6, l); if (x === 'quail') { line(c, 24, 12, 29, 4, K, 2); oe(c, 30, 4, 2, 2, '#5a3c24'); el(c, 24, 34, 9, 5, l); }
    if (x === 'fringe') { for (let i = 0; i < 8; i++) R(c, 13 + i * 3, 12, 2, 6 + (i * 5) % 4, '#4a3226'); }
    if (x === 'uni') { tri(c, [[24, 0], [20, 13], [28, 13]], K); tri(c, [[24, 3], [21.5, 12], [26.5, 12]], '#ffd23f'); }
    if (x === 'vult') { for (let i = 0; i < 9; i++) oe(c, 12 + i * 3, 40, 3, 4, '#f4f0ec', '#a8a0a8'); }
    /* face */
    const ey = e === 'eyes' ? 13 : e === 'stalk' ? 9 : 24, ex = e === 'eyes' ? 10 : 6, white = e === 'eyes' || e === 'stalk' || x === 'owl' || x === 'patch' || x === 'zebra' || x === 'octo';
    ear(s => { if (white) oe(c, X(s, ex), ey, 3, 3, '#fff', x === 'patch' ? '#2a2a38' : K); R(c, X(s, ex) - 1, ey - 2, 3, 4, K); R(c, X(s, ex) - 1 + (s < 0 ? 0 : 1), ey - 2, 1, 1, '#fff'); });
    if (x === 'trunk') { line(c, 24, 28, 24, 38, K, 9); line(c, 24, 38, 31, 43, K, 8); line(c, 24, 28, 24, 38, b, 7); line(c, 24, 38, 31, 42, b, 6); for (let i = 0; i < 3; i++) R(c, 22, 30 + i * 4, 4, 1, '#7886a0'); }
    else if (x === 'pig') { oe(c, 24, 31, 6, 4, '#ff7f9c'); R(c, 21, 30, 2, 3, '#b04060'); R(c, 26, 30, 2, 3, '#b04060'); }
    else if (x === 'hippo') { oe(c, 24, 34, 12, 6, l); R(c, 18, 32, 2, 2, K); R(c, 29, 32, 2, 2, K); R(c, 20, 38, 2, 3, '#fff'); R(c, 27, 38, 2, 3, '#fff'); }
    else if (x === 'knose') { oe(c, 24, 29, 3, 5, '#3a3a48'); R(c, 21, 36, 7, 1, K); }
    else if (x === 'cow') { oe(c, 24, 34, 9, 5, l); R(c, 19, 33, 2, 2, K); R(c, 28, 33, 2, 2, K); }
    else if (['peng', 'owl', 'robin', 'quail'].includes(x)) { tri(c, [[19, 28], [29, 28], [24, 35]], K); tri(c, [[21, 29], [27, 29], [24, 33]], '#ffa028'); }
    else if (x === 'vult') { tri(c, [[20, 28], [28, 28], [26, 39]], K); tri(c, [[21, 29], [27, 29], [25, 37]], '#ffb83c'); }
    else if (x === 'duck') { oe(c, 24, 32, 8, 3, '#ff9628'); R(c, 17, 32, 15, 1, '#b85c10'); }
    else if (a.n === 2) { oe(c, 24, 34, 8, 6, l); R(c, 20, 33, 2, 2, K); R(c, 27, 33, 2, 2, K); R(c, 21, 38, 7, 1, K); }
    else { if (a.n) el(c, 24, 32, 6, 5, l); if (!['spout', 'shell', 'tongue', 'jelly', 'octo', 'claw'].includes(x) && e !== 'eyes' && e !== 'ant') { R(c, 22, 29, 5, 2, '#3a2430'); R(c, 23, 31, 3, 1, '#3a2430'); } R(c, 19, 34, 2, 1, K); R(c, 28, 34, 2, 1, K); R(c, 21, 35, 7, 1, K); if (a.t) R(c, 22, 36, 5, 3, '#fff'); }
    if (x === 'tongue') { [[14, 17], [33, 16], [24, 14], [11, 25], [36, 26]].forEach(p => { el(c, p[0], p[1], 3, 2, '#2c7a34'); el(c, p[0], p[1], 1, 1, '#ffd23f'); }); R(c, 21, 31, 1, 2, K); R(c, 26, 31, 1, 2, K); R(c, 23, 36, 2, 6, '#e83a50'); R(c, 21, 41, 2, 2, '#e83a50'); R(c, 25, 41, 2, 2, '#e83a50'); }
    if (x === 'spout') { el(c, 24, 35, 12, 4, l); R(c, 23, 5, 2, 7, '#8ad8ff'); el(c, 19, 5, 3, 2, '#8ad8ff'); el(c, 29, 5, 3, 2, '#8ad8ff'); R(c, 19, 34, 11, 1, K); }
    if (a.w) ear(s => { R(c, X(s, 14) - 3, 31, 6, 1, K); R(c, X(s, 14) - 3, 34, 6, 1, K); });
    ear(s => { c.globalAlpha = .45; el(c, X(s, 11), 30, 2, 1, '#ff7088'); c.globalAlpha = 1; }); });
  /* ---------- scenery ---------- */
  E.scene = s => { const key = 'sc-' + JSON.stringify(s); return E.art(key, W, H, c => { let q = 7; for (const ch of key) q = (q * 31 + ch.charCodeAt(0)) % 2147483647; const r = () => (q = q * 16807 % 2147483647) / 2147483647, mix = (a, b, t) => { const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), p = f(a), v = f(b); return 'rgb(' + p.map((n, i) => Math.round(n + (v[i] - n) * t)).join() + ')'; };
    const gy = s.gy || 232, B = 14; for (let i = 0; i < B; i++) { const y = i * gy / B; R(c, 0, y, W, gy / B + 2, mix(s.sky[0], s.sky[1], i / (B - 1))); if (i) for (let x = 0; x < W; x += 2) R(c, x + (i % 2), y - 1, 1, 1, mix(s.sky[0], s.sky[1], i / (B - 1))); }
    if (s.stars) for (let i = 0; i < 90; i++) R(c, r() * W, r() * gy, r() < .15 ? 2 : 1, 1, r() < .3 ? '#ffe9a0' : '#ffffffb0');
    if (s.sun) { el(c, 196, 58, 20, 20, s.sun + '40'); el(c, 196, 58, 14, 14, s.sun); if (s.moon) el(c, 190, 53, 11, 11, mix(s.sky[0], s.sky[1], .2)); }
    if (s.cloud) for (let i = 0; i < 5; i++) { const x = r() * W, y = 34 + r() * 90; [[0, 0, 13, 4], [-7, -3, 6, 5], [3, -5, 8, 6]].forEach(p => el(c, x + p[0], y + p[1], p[2], p[3], s.cloud)); }
    const hill = (base, amp, f, p, col, hi) => { for (let x = 0; x < W; x++) { const y = base - (Math.sin(x * f + p) + Math.sin(x * f * 2.3 + p * 2) * .4) * amp; R(c, x, y, 1, H - y, col); if (hi) R(c, x, y, 1, 2, hi); } };
    if (s.peak) for (let i = 0; i < 5; i++) { const x = i * 60 + r() * 20 - 10, h = 50 + r() * 46; tri(c, [[x, gy - h], [x - 46, gy + 4], [x + 46, gy + 4]], s.peak); tri(c, [[x, gy - h], [x + 6, gy + 4], [x + 46, gy + 4]], '#0000001c'); if (s.cap) tri(c, [[x, gy - h], [x - 11, gy - h + 13], [x - 3, gy - h + 10], [x + 3, gy - h + 14], [x + 11, gy - h + 13]], s.cap); }
    if (s.far) hill(gy - 26, 12, .025, r() * 6, s.far); if (s.city) for (let x = -4; x < W;) { const w = 16 + r() * 18, h = 30 + r() * 62; R(c, x, gy - h, w, h, s.city); R(c, x, gy - h, 1, h, '#ffffff18'); for (let y = gy - h + 5; y < gy - 6; y += 8) for (let k = x + 4; k < x + w - 4; k += 6) if (r() < .55) R(c, k, y, 3, 4, s.lit || '#ffe08a'); x += w + 1; }
    if (s.mid) hill(gy - 8, 9, .035, r() * 6, s.mid);
    const deco = { tree: (x, y) => { R(c, x - 2, y - 12, 4, 13, '#6a4226'); oe(c, x, y - 22, 10, 10, s.leaf || '#3c9a48', '#1e4a2a'); el(c, x - 3, y - 25, 5, 4, '#ffffff28'); }, pine: (x, y) => { R(c, x - 2, y - 5, 4, 6, '#5a3a24'); for (let i = 0; i < 3; i++) { tri(c, [[x, y - 34 + i * 8], [x - 8 - i * 2, y - 18 + i * 8], [x + 8 + i * 2, y - 18 + i * 8]], s.leaf || '#2c7a58'); if (s.snow) tri(c, [[x, y - 34 + i * 8], [x - 4, y - 28 + i * 8], [x + 4, y - 28 + i * 8]], '#fff'); } }, palm: (x, y) => { for (let i = 0; i < 26; i++) R(c, x + Math.sin(i * .07) * 6 - 1, y - i, 4, 1, i % 4 ? '#a87444' : '#7a4e2c'); [-1, -.55, .1, .6, 1].forEach(k => { for (let i = 0; i < 15; i++) R(c, x + 5 + k * i, y - 27 + i * i * .06 * (1 + Math.abs(k)) - i * (1 - Math.abs(k)) * .8, 2, 3, i % 3 ? '#3cae58' : '#2a8444'); }); }, cactus: (x, y) => { oe(c, x, y - 12, 4, 12, '#4a9a50'); oe(c, x - 8, y - 14, 2, 5, '#4a9a50'); oe(c, x + 8, y - 17, 2, 5, '#4a9a50'); R(c, x - 7, y - 11, 5, 3, '#4a9a50'); R(c, x + 3, y - 14, 5, 3, '#4a9a50'); }, house: (x, y) => { const col = ['#f4d8a8', '#f0b0a0', '#a8d0e8', '#c8e0a0'][Math.floor(r() * 4)]; R(c, x - 13, y - 21, 26, 22, K); R(c, x - 12, y - 20, 24, 20, col); tri(c, [[x, y - 38], [x - 17, y - 19], [x + 17, y - 19]], K); tri(c, [[x, y - 36], [x - 14, y - 20], [x + 14, y - 20]], '#c8503c'); R(c, x - 3, y - 11, 6, 11, '#7a4a2c'); R(c, x - 10, y - 14, 5, 5, '#fff4b0'); R(c, x + 5, y - 14, 5, 5, '#fff4b0'); }, rock: (x, y) => { oe(c, x, y - 4, 9, 5, s.stone || '#8a90a4'); el(c, x - 3, y - 6, 4, 2, '#ffffff40'); }, flower: (x, y) => { R(c, x, y - 7, 1, 8, '#2a7a38'); el(c, x, y - 8, 2, 2, ['#ff8ac0', '#ffd23f', '#fff', '#a88aff'][Math.floor(r() * 4)]); R(c, x, y - 8, 1, 1, '#e87a20'); }, reed: (x, y) => { R(c, x, y - 16, 1, 17, '#3a7a3c'); R(c, x - 1, y - 20, 3, 7, '#7a4a28'); }, coral: (x, y) => { const col = E0[Math.floor(r() * 4)]; [-7, 0, 7].forEach((d, i) => { line(c, x, y, x + d, y - 14 - i * 3, col, 4); el(c, x + d, y - 15 - i * 3, 3, 3, col); }); }, crystal: (x, y) => { tri(c, [[x, y - 24], [x - 6, y - 12], [x - 3, y], [x + 3, y], [x + 6, y - 12]], '#8ae0ff'); tri(c, [[x, y - 24], [x, y], [x + 3, y], [x + 6, y - 12]], '#4a9ae0'); } }, E0 = ['#ff7a9a', '#ffb03c', '#c87aff', '#ff6a4a'];
    const dl = s.deco || []; if (dl.length) for (let i = 0; i < 9; i++) { const x = i < 5 ? r() * 74 : 166 + r() * 74; deco[dl[i % dl.length]](x, gy - 2 + r() * 5); }
    R(c, 0, gy, W, H - gy, s.gnd); R(c, 0, gy, W, 3, s.edge || '#ffffff40'); for (let i = 0; i < 70; i++) R(c, r() * W, gy + 5 + r() * (H - gy), s.water ? 7 : 3, 1, i % 2 ? '#ffffff30' : '#00000022'); }); };
  /* ---------- drawing on the screen ---------- */
  E.panel = (x, y, w, h, f = '#fff8e4', b = K) => { PP.rect(x + 2, y + 3, w, h, '#00000050'); PP.box(x, y, w, h, f, b, '#ffffff60'); };
  E.para = (s, x, y, w, o = {}) => { const z = o.s || 1, l = PP.wrap(s, w, z); l.forEach((t, i) => PP.text(t, x, y + i * (o.lh || 10 * z), { a: 'c', c: o.c || K, s: z, sh: o.sh })); return l.length * (o.lh || 10 * z); };
  /* biggest text size that fits a width */
  E.fit = (s, w, m = 4) => { let z = m; while (z > 1 && PP.tw(s, z) > w) z -= .5; return z; };
  E.btn = (t, x, y, w, h, o = {}) => PP.button(t, x, y, w, h, { fill: '#ffc22b', ...o });
  /* answer buttons: returns the index tapped, or -1. Wrong ones that were tried go grey. */
  E.choices = (l, y, o = {}) => { const n = o.cols || (l.some(t => String(t).length > 8) ? 1 : 2), gp = 6, X = o.x || 12, w = ((o.w || W - 24) - gp * (n - 1)) / n, h = o.h || (n === 1 ? 24 : 34), cols = ['#ff9ab4', '#8ad4ff', '#ffd75e', '#a4e88a', '#d0b0ff', '#ffb87a']; let hit = -1;
    l.forEach((t, i) => { const x = X + (i % n) * (w + gp), yy = y + Math.floor(i / n) * (h + gp), z = o.s || E.fit(String(t), w - 10, n === 1 ? 1.5 : 3), off = tried.has(i); if (E.btn(String(t), x, yy, w, h, { s: z, fill: cols[i % 6], hover: '#fff', disabled: off || wait > 0, off: off ? '#7a7a8a' : cols[i % 6] }) || (!off && wait <= 0 && PP.hit('Digit' + (i + 1)))) hit = i; });
    return hit; };
  E.mark = i => tried.add(i);
  E.say = (t, s = 3) => { msg = t; msgT = s; };
  E.busy = () => wait > 0 || !!over; E.time = () => T; E.g = () => g; E.state = () => state;
  /* read a word aloud with a voice that is on the device; games must also work without it */
  E.voice = t => { try { if (PP.muted || !window.speechSynthesis) return false; const v = speechSynthesis.getVoices().filter(q => q.localService && /^en/i.test(q.lang)); if (!v.length) return false; const u = new SpeechSynthesisUtterance(String(t).toLowerCase()); u.voice = v.find(q => /AU|GB/.test(q.lang)) || v[0]; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); return true; } catch (e) { return false; } };
  /* ---------- what the player knows ---------- */
  const rec = id => S.sk[id] || (S.sk[id] = [0, 0]); let due = [], recent = [];
  /* pick something to practise: missed ones come back soon, weak ones come up more often */
  E.next = l => { if (l.length < 2) return l[0]; const d = due.find(q => q.at <= E.asked && l.includes(q.id)); let id; if (d) { due.splice(due.indexOf(d), 1); id = d.id; } else { const keep = Math.min(l.length - 1, 4), f = l.filter(q => !recent.slice(-keep).includes(q)), w = f.map(q => { const k = S.sk[q]; return seeded || !k ? 2 : 1 + 4 * k[1] / (k[0] + k[1]); }); let t = E.r() * w.reduce((a, b) => a + b, 0), i = 0; while (i < f.length - 1 && (t -= w[i]) > 0) i++; id = f[i]; } recent.push(id); return id; };
  E.ok = (x, y, id, o = {}) => { if (wait > 0 || over) return; E.done++; E.streak++; E.score += 10 + Math.min(10, E.streak); if (id !== undefined && !E.missed) rec(id)[0]++; PP.sfx(E.streak % 5 === 0 ? 'power' : 'coin'); PP.burst(x, y, 16, ['#ffd23f', '#ffffff', '#7ae08a', '#8ad4ff'], 80, .7); PP.floatText(o.t || (E.streak > 2 ? E.streak + ' IN A ROW!' : E.pickR(['YES!', 'GREAT!', 'NICE!', 'SPOT ON!'])), Math.max(40, Math.min(W - 40, x)), y - 10, '#ffe66a'); wait = o.wait || .9; };
  E.pickR = a => a[Math.floor(Math.random() * a.length)];
  E.no = (x, y, id, tell) => { if (wait > 0 || over) return; E.miss++; E.streak = 0; if (id !== undefined) { if (!E.missed) { rec(id)[1]++; due.push({ id, at: E.asked + 2 }); } } E.missed = true; if (tell && !notes.includes(tell)) notes.push(tell); PP.sfx('lose'); PP.shake(3); PP.floatText('TRY AGAIN', Math.max(34, Math.min(W - 34, x)), y - 8, '#ff9a8a'); if (E.lv.hearts) { E.hearts--; if (E.hearts <= 0) { over = { win: false, t: 0 }; wait = 0; } } };
  /* ---------- levels ---------- */
  const key = (w, i) => w * 100 + i, day = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };
  const open = (w, i) => i === 0 || S.st[key(w, i - 1)] > 0;
  function begin(lv) { seeded = !!lv.daily; if (seeded) { seed = day() * 48271 % 2147483646 + 1; for (let i = 0; i < 5; i++) E.r(); } E.lv = lv; E.done = E.miss = E.streak = E.score = E.asked = 0; E.hearts = lv.hearts || 0; notes = []; due = []; recent = []; over = null; wait = 0; msg = ''; PP.parts.length = 0; state = 'play'; if (C.begin) C.begin(lv); round(); if (C.how && !S.seen[lv.w] && !lv.daily && !lv.endless) { E.say(C.worlds[lv.w].how || C.how, 6); S.seen[lv.w] = 1; } }
  function round() { tried.clear(); E.missed = false; E.asked++; if (E.lv.endless) { E.lv.n = Math.min(1, E.done / 40); E.lv.w = Math.floor(E.done / 6) % C.worlds.length; E.lv.i = Math.min(C.per - 1, Math.floor(E.done / 8)); } else if (E.lv.daily) E.lv.w = (day() + E.done) % C.worlds.length; C.make(E.lv); }
  E.level = (w, i) => { const b = i === C.per - 1; begin({ w, i, boss: b, n: (w + i / C.per) / C.worlds.length, rounds: C.rounds ? C.rounds(w, i, b) : b ? 10 : 7 + Math.min(2, i >> 1), hearts: b ? 4 : 0 }); };
  E.daily = () => begin({ w: day() % C.worlds.length, i: Math.floor(C.per / 2), daily: true, n: .5, rounds: 10, hearts: 0 });
  E.endless = () => begin({ w: 0, i: 0, endless: true, n: 0, rounds: 1e9, hearts: 3 });
  const starsFor = () => E.miss === 0 ? 3 : E.miss <= Math.max(2, E.lv.rounds * .3) ? 2 : 1;
  function finish() { const l = E.lv; over = { win: true, t: 0, st: starsFor() }; if (l.daily) { const d = day(); if (S.day !== d) { S.run = S.day === d - 1 ? (S.run || 0) + 1 : 1; S.day = d; } S.dst = Math.max(S.dayS === d ? S.dst || 0 : 0, over.st); S.dayS = d; } else { const k = key(l.w, l.i); over.first = !S.st[k]; S.st[k] = Math.max(S.st[k] || 0, over.st); } PP.save(C.id, S); PP.sfx('win'); }
  E.save = () => PP.save(C.id, S); E.S = () => S;
  /* ---------- screens ---------- */
  const star = (x, y, on, z = 1) => PP.text('★', x, y, { c: on ? '#ffd23f' : '#00000060', s: z, sh: on ? '#8a5a00' : undefined });
  const total = () => Object.values(S.st).reduce((a, b) => a + b, 0);
  const sky = w => g.drawImage(E.scene(C.worlds[w].scene), 0, 0, W, H);
  function titleArt(y) { C.title.forEach((t, i) => { const z = E.fit(t, 214, 4.5); [...t].forEach((ch, k) => { const x = W / 2 - PP.tw(t, z) / 2 + k * 6 * z, yy = y + Math.sin(T * 2.4 + k * .5 + i) * 2; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 4], [-1, 3], [1, 3]]) PP.text(ch, x + a, yy + b, { s: z, c: K }); PP.text(ch, x, yy, { s: z, c: C.tint[i] || '#fff' }); }); y += 7 * z + 9; }); return y; }
  function menu() { sky(Math.floor(T / 9) % C.worlds.length); const y = titleArt(30); PP.text('★ ' + total() + ' / ' + C.worlds.length * C.per * 3, W / 2, y + 2, { a: 'c', c: '#ffe66a', sh: K }); if (C.hero) C.hero(W / 2, 288, T);
    if (E.btn('PLAY', 50, 128, 140, 30, { s: 2 })) { state = 'map'; fade = 1; }
    const dn = S.dayS === day(); if (E.btn('DAILY\nCHALLENGE', 14, 168, 103, 28, { fill: '#ff9ac8' })) E.daily(); if (dn) star(100, 164, true, 1.5);
    if (E.btn('ENDLESS\nBEST ' + (S.best || 0), 123, 168, 103, 28, { fill: '#ff9e5e' })) E.endless();
    if (E.btn('GROWN-UPS', 14, 204, 103, 22, { fill: '#8ad4ff' })) { state = 'prog'; scroll = 0; } if (E.btn(PP.muted ? 'SOUND OFF' : 'SOUND ON', 123, 204, 103, 22, { fill: '#a4e88a' })) PP.toggleMute();
    if (S.run > 1) PP.text(S.run + ' DAYS IN A ROW!', W / 2, 232, { a: 'c', c: '#fff', sh: K }); }
  const node = i => { const n = C.per, k = n > 1 ? i / (n - 1) : 0; return [W / 2 + Math.sin(i * 1.9 + page) * 72, 252 - k * 152]; };
  function map() { sky(page); const w = C.worlds[page]; PP.rect(0, 0, W, 18, '#1a1a2ac0'); if (E.btn('←', 2, 1, 22, 15, { fill: '#8ad4ff' })) { state = 'menu'; return; } PP.text('★ ' + total(), W - 5, 5, { a: 'r', c: '#ffe66a' }); PP.text('WORLD ' + (page + 1) + ' OF ' + C.worlds.length, W / 2, 5, { a: 'c' });
    E.panel(20, 24, 200, 38, '#fff8e4'); PP.text(w.n, W / 2, 30, { a: 'c', c: K, s: E.fit(w.n, 186, 2) }); PP.text(w.sub || '', W / 2, 49, { a: 'c', c: '#8a5a30' });
    for (let i = 0; i + 1 < C.per; i++) { const a = node(i), b = node(i + 1); for (let k = 1; k < 9; k++) E.el(g, a[0] + (b[0] - a[0]) * k / 9, a[1] + (b[1] - a[1]) * k / 9, 1.6, 1.6, open(page, i + 1) ? '#fff' : '#00000050'); }
    let go = -1; for (let i = 0; i < C.per; i++) { const [x, y] = node(i), o = open(page, i), st = S.st[key(page, i)] || 0, b = i === C.per - 1, q = b ? 17 : 13, nx = o && !st, bob = nx ? Math.sin(T * 5) * 2 : 0; E.oe(g, x, y + 2, q, q, '#00000060', '#00000000'); E.oe(g, x, y + bob, q, q, !o ? '#8a8a9a' : b ? '#ff7a6a' : st ? '#ffd23f' : '#7ae08a'); E.el(g, x - 4, y - 6 + bob, q * .4, q * .22, '#ffffff70'); PP.text(o ? b ? '★' : i + 1 : '-', x + .5, y - (b ? 7 : 6) + bob, { a: 'c', s: 2, c: K }); if (st) for (let k = 0; k < 3; k++) star(x - 10 + k * 7, y + q + 2, k < st); else if (b) PP.text('BIG TEST', x, y + q + 4, { a: 'c', c: '#fff', sh: K }); if (o && PP.tapped(x - q - 3, y - q - 3, q * 2 + 6, q * 2 + 6)) go = i; }
    if (page > 0 && E.btn('←', 8, 286, 40, 26, { s: 2, fill: '#ff9ac8' })) { page--; fade = .7; return; } if (page < C.worlds.length - 1 && E.btn('→', W - 48, 286, 40, 26, { s: 2, fill: '#ff9ac8' })) { page++; fade = .7; return; }
    const nx = [...Array(C.per).keys()].find(i => open(page, i) && !S.st[key(page, i)]); if (E.btn(nx === undefined ? 'PLAY AGAIN' : 'PLAY ' + (nx + 1), 58, 286, 124, 26, { s: 1.5 })) go = nx === undefined ? C.per - 1 : nx; if (go >= 0) { PP.sfx('click'); E.level(page, go); fade = 1; } }
  function prog() { sky(0); PP.rect(0, 0, W, H, '#1a1a2a70'); E.panel(8, 24, 224, 288); PP.rect(0, 0, W, 18, '#1a1a2ac0'); if (E.btn('←', 2, 1, 22, 15, { fill: '#8ad4ff' })) { state = 'menu'; return; } PP.text('FOR GROWN-UPS', W / 2, 5, { a: 'c' }); PP.text('RIGHT FIRST TIME', W / 2, 31, { a: 'c', c: '#8a5a30' });
    const per = 9, L = C.skills, n = Math.ceil(L.length / per); L.slice(scroll * per, scroll * per + per).forEach((s, i) => { const y = 46 + i * 25; let r = 0, w = 0; for (const id in S.sk) if (s.ids.test ? s.ids.test(id) : s.ids.includes(id)) { r += S.sk[id][0]; w += S.sk[id][1]; } const k = r + w ? r / (r + w) : 0, t = r + w < 4 ? 'NOT ENOUGH YET' : k > .9 ? 'STRONG' : k > .7 ? 'GOOD' : 'NEEDS PRACTICE'; PP.text(s.n, 16, y, { c: K }); PP.text(t, 224, y, { a: 'r', c: r + w < 4 ? '#9a8a7a' : k > .9 ? '#1f8a42' : k > .7 ? '#2a6ab8' : '#c8402c' }); PP.box(16, y + 10, 208, 8, '#d8ccb0', K); if (r + w) PP.rect(17, y + 11, 206 * k, 6, k > .9 ? '#46cc5c' : k > .7 ? '#3f94f4' : '#ff7a5a'); if (r + w) PP.text(r + ' OF ' + (r + w), 120, y + 10, { a: 'c', c: k > .4 ? '#fff' : K }); });
    PP.text('MISSED ONES COME BACK LATER', W / 2, 276, { a: 'c', c: '#8a5a30' }); if (n > 1 && E.btn('MORE ' + (scroll + 1) + '/' + n, 80, 289, 80, 18)) scroll = (scroll + 1) % n; }
  function hud() { PP.rect(0, 0, W, 18, '#1a1a2ae0'); const l = E.lv; if (E.btn('←', 2, 1, 22, 15, { fill: '#8ad4ff' })) { quit(); return; }
    if (l.endless) PP.text('SCORE ' + E.score, 100, 5, { a: 'c', c: '#ffe66a' }); else { const x = 32, w = l.hearts ? 130 : 160; PP.box(x, 4, w, 10, '#3a3a52', '#6a6a8a'); PP.rect(x + 1, 5, (w - 2) * Math.min(1, E.done / l.rounds), 8, l.boss ? '#ff7a6a' : '#7ae08a'); PP.text(Math.min(E.done, l.rounds) + ' / ' + l.rounds, x + w / 2, 6, { a: 'c', sh: K }); }
    if (l.hearts) for (let i = 0; i < l.hearts; i++) PP.text('♥', W - 14 - i * 11, 4, { c: i < E.hearts ? '#ff5a72' : '#5a5a6a', s: 1.5 }); else for (let k = 0; k < 3; k++) star(W - 38 + k * 12, 4, k < starsFor(), 1.5); }
  function quit() { if (E.lv.endless) best(); state = E.lv.daily || E.lv.endless ? 'menu' : 'map'; page = E.lv.daily || E.lv.endless ? page : E.lv.w; seeded = false; fade = 1; PP.save(C.id, S); }
  function best() { if (E.score > (S.best || 0)) { S.best = E.score; if (over) over.best = true; } }
  function results() { const l = E.lv, a = Math.min(1, over.t * 3); PP.rect(0, 0, W, H, 'rgba(20,20,40,' + a * .65 + ')'); if (over.t < .3) return; const n = Math.min(3, notes.length), h = 126 + (n ? 16 + n * 21 : 0), y = 150 - h / 2; E.panel(14, y, 212, h);
    PP.text(over.win ? E.miss ? 'WELL DONE!' : 'PERFECT!' : l.endless ? 'GOOD RUN!' : 'SO CLOSE!', W / 2, y + 12, { a: 'c', s: 3, c: over.win ? '#e8762c' : '#8a4ad0' });
    if (over.win) for (let k = 0; k < 3; k++) { const on = k < over.st && over.t > .5 + k * .3; if (on && over['s' + k] === undefined) { over['s' + k] = 1; PP.sfx('coin'); PP.burst(80 + k * 40, y + 56, 14, ['#ffd23f', '#fff'], 70, .6); } star(70 + k * 40, y + 42, on, 4); } else { PP.text(l.endless ? 'SCORE ' + E.score : E.done + ' RIGHT ANSWERS', W / 2, y + 46, { a: 'c', s: 2, c: K }); PP.text(over.best ? 'NEW BEST!' : l.endless ? 'BEST ' + (S.best || 0) : 'YOU CAN DO IT!', W / 2, y + 66, { a: 'c', c: '#e8762c' }); }
    let yy = y + 84; if (n) { PP.text('WORTH REMEMBERING', W / 2, yy, { a: 'c', c: '#8a5a30' }); yy += 13; notes.slice(-3).forEach(t => { const q = PP.wrap(t, 200).slice(0, 2); q.forEach((s, i) => PP.text(s, W / 2, yy + i * 9, { a: 'c', c: K })); yy += 21; }); }
    const nx = over.win && !l.daily && (l.i < C.per - 1 || l.w < C.worlds.length - 1); if (E.btn(l.endless || l.daily ? 'MENU' : 'MAP', 24, y + h - 30, 60, 22, { fill: '#8ad4ff' })) return quit(); if (over.t > .6 && E.btn(nx ? 'NEXT' : 'AGAIN', 92, y + h - 30, 124, 22, { s: 1.5 })) { fade = 1; if (nx) { if (l.i < C.per - 1) E.level(l.w, l.i + 1); else E.level(l.w + 1, 0); } else if (l.daily) E.daily(); else if (l.endless) E.endless(); else E.level(l.w, l.i); } }
  /* ---------- loop ---------- */
  function step(dt) { T += dt; fade = Math.max(0, fade - dt * 4); msgT -= dt; const sg = state === 'play' && E.lv.boss ? 'b' : state === 'play' ? 'w' + (E.lv.w % 4) : 'm'; if (!songs[sg]) songs[sg] = PP.genSong(C.id + sg, sg !== 'b'); PP.playSong(songs[sg]);
    if (state === 'play') { if (over) { const o = over.t; over.t += dt; if (!over.win && E.lv.endless && o === 0) best(); if (!over.win && o === 0) PP.save(C.id, S); return; } if (wait > 0) { wait -= dt; if (C.update) C.update(dt, true); if (wait <= 0) { wait = 0; if (E.done >= E.lv.rounds) finish(); else round(); } } else if (C.update) C.update(dt, false); } }
  function paint() { g.imageSmoothingEnabled = false; if (state === 'menu') menu(); else if (state === 'map') map(); else if (state === 'prog') prog(); else { const block = !!over; if (block) { bank = { hit: PP.ptr.hit, x: PP.ptr.x, down: PP.ptr.down }; PP.ptr.hit = false; PP.ptr.down = false; } if (!C.noSky) sky(E.lv.w); C.render(); PP.drawParts(); hud(); if (block) { PP.ptr.hit = bank.hit; PP.ptr.down = bank.down; }
      if (state === 'play' && msgT > 0 && !over) { const l = PP.wrap(msg, 214), h = l.length * 10 + 9, y = C.sayY || 21; PP.box(6, y, 228, h, '#fff8e4', K); l.forEach((t, i) => PP.text(t, W / 2, y + 5 + i * 10, { a: 'c', c: K })); if (PP.tapped(6, y, 228, h)) msgT = 0; } if (over && state === 'play') { results(); PP.drawParts(); } }
    if (state !== 'play') PP.drawParts(); if (fade > 0) PP.rect(0, 0, W, H, 'rgba(26,26,42,' + fade + ')'); }
  E.start = cfg => { C = E.cfg = Object.assign({ per: 6 }, cfg); g = PP.screen(W, H, C.bg || '#1c2440'); PP.c.width = W * Z; PP.c.height = H * Z; g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = false; const q = v => Math.round(v * Z) / Z; PP.rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(q(x), q(y), q(w), q(h)); }; PP.wide = C.wide || ''; S = PP.load(C.id, { st: {}, sk: {}, seen: {}, best: 0, x: {} }); page = Math.max(0, C.worlds.findIndex((w, i) => !S.st[key(i, C.per - 1)])); PP.loop(step, paint); };
  E.tick = step; E.paint = paint;
  E.go = (s, p) => { state = s; if (p !== undefined) page = p; fade = 0; };
  /* plays one level with right answers only; returns the stars (used by the tests) */
  E.sim = (w, i) => { E.level(w, i); let n = 0; while (!over && n++ < 9000) { if (wait <= 0) C.auto(); step(1 / 30); } const r = over ? over.st || 0 : -1; return r; };
  return E;
})();
