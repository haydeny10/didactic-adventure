/* Pixel Pocket art kit: a finer picture and ready-made drawing helpers for upgraded games. Needs learn.js (EDU) for the shape helpers and animal faces.
   const g = ART.start(W, H, bg); then ART.bg(key, c => ...) for a still background, EDU.art(key, w, h, c => ...) for sprites and ART.put(sprite, x, y, k, { rot, flip, a, sx, sy, flash }). */
const ART = (() => {
  const A = {}, { R, el, oe, tri, line } = EDU, K = A.K = '#1a1a2a'; let g, Z = 3, W, H, slow = 0, last = 0; const whites = new Map(), bgs = {};
  const set = z => { Z = z; PP.c.width = W * Z; PP.c.height = H * Z; g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = false; }, q = v => Math.round(v * Z) / Z;
  A.start = (w, h, bg) => { W = w; H = h; g = PP.screen(w, h, bg); set(3); PP.rect = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(q(x), q(y), q(a), q(b)); }; return g; };
  /* call once a frame: a phone that can't keep up gets a coarser, faster picture */
  A.pace = () => { const n = performance.now(), d = n - last; last = n; if (d > 200) return; slow = Math.max(0, slow + (d > 21 ? 1 : -1)); if (slow > 70 && Z > 1) { set(Z - 1); slow = 0; } };
  const white = a => { if (!whites.has(a)) { const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const x = c.getContext('2d'); x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); whites.set(a, c); } return whites.get(a); };
  A.put = (a, x, y, k = 1, o = {}) => { g.save(); g.translate(q(x), q(y)); if (o.rot) g.rotate(o.rot); g.scale((o.flip ? -1 : 1) * k * (o.sx || 1), k * (o.sy || 1)); if (o.a !== undefined) g.globalAlpha = o.a; g.imageSmoothingEnabled = false; g.drawImage(o.flash ? white(a) : a, -a.width / 2, -a.height / 2); g.restore(); };
  A.bg = (key, f) => { if (!bgs[key]) { const c = bgs[key] = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d')); } g.drawImage(bgs[key], 0, 0, W, H); };
  A.shade = (x, y, rx, ry = 2, a = .25) => { g.fillStyle = 'rgba(10,14,30,' + a + ')'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  A.glow = (x, y, r, c, a = .3) => { const s = EDU.art('glow' + c, 64, 64, k => { const m = k.createRadialGradient(32, 32, 0, 32, 32, 32); m.addColorStop(0, c); m.addColorStop(1, c + '00'); k.fillStyle = m; k.fillRect(0, 0, 64, 64); }); g.save(); g.globalAlpha = a; g.imageSmoothingEnabled = true; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.restore(); };
  const mix = A.mix = (a, b, t) => { const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), p = f(a), v = f(b); return '#' + p.map((n, i) => Math.round(n + (v[i] - n) * t).toString(16).padStart(2, '0')).join(''); };
  A.sky = (c, x, y, w, h, a, b, n = 12) => { for (let i = 0; i < n; i++) { const yy = y + i * h / n, col = mix(a, b, i / (n - 1)); R(c, x, yy, w, h / n + 1, col); if (i) for (let k = x; k < x + w; k += 2) R(c, k + (i % 2), yy - 1, 1, 1, col); } };
  A.rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  /* big bouncy title; cols is one colour per line */
  A.title = (lines, y, cols, t, size = 4, edge = K) => lines.forEach((s, i) => { let z = size; while (PP.tw(s, z) > W - 24) z -= .5; [...s].forEach((ch, k) => { const x = W / 2 - PP.tw(s, z) / 2 + k * 6 * z, yy = y + Math.sin(t * 2.4 + k * .5 + i) * 1.6; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 3], [-2, 2], [2, 2], [-1, -1], [1, -1], [0, 5], [-1, 4], [1, 4]]) PP.text(ch, x + a, yy + b, { s: z, c: edge }); PP.text(ch, x, yy, { s: z, c: cols[i] || '#fff' }); g.save(); g.beginPath(); g.rect(x - 1, yy, 6 * z, 2.4 * z); g.clip(); PP.text(ch, x, yy, { s: z, c: mix(cols[i] || '#ffffff', '#ffffff', .45) }); g.restore(); }); y += 7 * z + 9; });
  A.panel = (x, y, w, h, f = '#fff8e4', b = K) => { PP.rect(x + 2, y + 3, w, h, '#00000055'); PP.box(x, y, w, h, f, b, '#ffffff70'); };
  A.star = (x, y, on, k = 1, rot = 0) => A.put(EDU.art('star' + !!on, 25, 25, c => { const p = r => [...Array(10)].map((_, i) => { const a = -1.571 + i * .6283, d = i % 2 ? r * .46 : r; return [12.5 + Math.cos(a) * d, 13 + Math.sin(a) * d]; }); tri(c, p(12), K); tri(c, p(10), on ? '#ffd23f' : '#5a5f78'); if (on) { tri(c, [[12.5, 3], [12.5, 13], [9.8, 9.3]], '#fff0a0'); tri(c, [[12.5, 13], [18.4, 21], [12.5, 17.6]], '#f0a020'); } }), x, y, k, { rot });
  return A;
})();
