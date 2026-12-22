/* Pixel Pocket card kit: pixel-art playing cards, deck helpers and card motion */
(function () {
  const C = {};
  C.CW = 28; C.CH = 38;
  const SU = [
    ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    ['...r...', '..rrr..', '.rrrrr.', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    ['..kkk..', '..kkk..', 'kk.k.kk', 'kkkkkkk', 'kk.k.kk', '...k...', '..kkk..'],
    ['...k...', '..kkk..', '.kkkkk.', 'kkkkkkk', 'kkkkkkk', '...k...', '..kkk..'],
  ];
  const pal = { r: '#d8323c', k: '#1e1e2e' };
  C.suit = SU.map(r => PP.sprite(r, pal, 1));
  C.suitBig = SU.map(r => PP.sprite(r, pal, 2));
  C.RN = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  C.red = c => c.s < 2;
  C.deck = (n = 1) => { const d = []; for (let k = 0; k < n; k++) for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ s, r, up: false, x: 0, y: 0, tx: 0, ty: 0, id: k * 52 + s * 13 + r }); return PP.shuffle(d); };
  C.back = { c1: '#3f5fd9', c2: '#2a3f9a', c3: '#ffd23f' };
  /* face card art: little pixel portraits */
  const FACE = {
    11: ['..yyy..', '.ynnny.', '..nkn..', '.bbbbb.', 'bbwbwbb', '.bbbbb.'],
    12: ['.y.y.y.', '.yyyyy.', '.ynnny.', '..nkn..', '.ppppp.', 'ppwpwpp'],
    13: ['y.y.y.y', 'yyyyyyy', '.nnnnn.', '.nknkn.', '.rrrrr.', 'rrwrwrr'],
  };
  const fpal = { y: '#ffd23f', n: '#f2c7a1', k: '#1e1e2e', b: '#3f7ad9', w: '#fff', p: '#c98cff', r: '#d8323c' };
  const faceImg = {}; for (const r in FACE) faceImg[r] = PP.sprite(FACE[r], fpal, 2);
  /* cards are painted once at three times the detail, then stamped */
  const Q = 3, art = {}, SP = { 0: k => { k.moveTo(50, 92); k.bezierCurveTo(-18, 46, 14, -6, 50, 26); k.bezierCurveTo(86, -6, 118, 46, 50, 92); }, 1: k => { k.moveTo(50, 2); k.quadraticCurveTo(66, 30, 90, 50); k.quadraticCurveTo(66, 70, 50, 98); k.quadraticCurveTo(34, 70, 10, 50); k.quadraticCurveTo(34, 30, 50, 2); }, 2: k => { k.arc(50, 27, 23, 0, 7); k.moveTo(48, 58); k.arc(25, 58, 23, 0, 7); k.moveTo(98, 58); k.arc(75, 58, 23, 0, 7); k.moveTo(50, 44); k.quadraticCurveTo(50, 84, 32, 97); k.lineTo(68, 97); k.quadraticCurveTo(50, 84, 50, 44); }, 3: k => { k.moveTo(50, 3); k.bezierCurveTo(54, 24, 98, 42, 92, 66); k.bezierCurveTo(86, 86, 60, 80, 54, 66); k.quadraticCurveTo(54, 88, 68, 97); k.lineTo(32, 97); k.quadraticCurveTo(46, 88, 46, 66); k.bezierCurveTo(40, 80, 14, 86, 8, 66); k.bezierCurveTo(2, 42, 46, 24, 50, 3); } };
  const pip = (k, s, x, y, z, flip) => { k.save(); k.translate(x, y); if (flip) k.rotate(Math.PI); k.scale(z / 100, z / 100); k.translate(-50, -50); k.beginPath(); SP[s](k); k.fillStyle = s < 2 ? '#d8283a' : '#23233a'; k.fill(); k.clip(); k.fillStyle = 'rgba(255,255,255,.2)'; k.fillRect(0, 0, 50, 46); k.restore(); };
  const paint = (key, f) => { if (!art[key]) { const cv = document.createElement('canvas'); cv.width = C.CW * Q; cv.height = C.CH * Q; const k = cv.getContext('2d'); k.imageSmoothingEnabled = false; f(k, C.CW * Q, C.CH * Q); art[key] = cv; } return art[key]; };
  const rr = (k, x, y, w, h, r, c) => { k.beginPath(); k.roundRect ? k.roundRect(x, y, w, h, r) : k.rect(x, y, w, h); k.fillStyle = c; k.fill(); };
  const word = (k, t, x, y, z, c) => { const g = PP.x; PP.x = k; try { let a = x; for (const ch of t) { PP.text(ch, a, y, { s: z, c }); a += ch === '1' && t.length > 1 ? 4.4 * z : 6 * z; } } finally { PP.x = g; } };
  const PIPS = { 2: [[.5, 0], [.5, 1]], 3: [[.5, 0], [.5, .5], [.5, 1]], 4: [[0, 0], [1, 0], [0, 1], [1, 1]], 5: [[0, 0], [1, 0], [.5, .5], [0, 1], [1, 1]], 6: [[0, 0], [1, 0], [0, .5], [1, .5], [0, 1], [1, 1]], 7: [[0, 0], [1, 0], [.5, .25], [0, .5], [1, .5], [0, 1], [1, 1]], 8: [[0, 0], [1, 0], [.5, .25], [0, .5], [1, .5], [.5, .75], [0, 1], [1, 1]], 9: [[0, 0], [1, 0], [0, .33], [1, .33], [.5, .5], [0, .67], [1, .67], [0, 1], [1, 1]], 10: [[0, 0], [1, 0], [.5, .17], [0, .33], [1, .33], [0, .67], [1, .67], [.5, .83], [0, 1], [1, 1]] };
  const royal = (k, r, s, W, H) => { const red = s < 2, a = red ? '#d8283a' : '#3a56c8', b = red ? '#8a1626' : '#22307a', X = W * .56, Y = H * .60, el = (x, y, u, v, c) => { k.beginPath(); k.ellipse(x, y, u, v, 0, 0, 7); k.fillStyle = c; k.fill(); }, po = (p, c) => { k.beginPath(); p.forEach(q => k.lineTo(q[0], q[1])); k.closePath(); k.fillStyle = c; k.fill(); }; k.save(); k.beginPath(); k.rect(14, 34, W - 20, H - 40); k.clip(); k.fillStyle = red ? '#ffeede' : '#e6ecff'; k.fillRect(14, 34, W - 20, H - 40);
    po([[X - 28, H], [X - 24, Y + 24], [X - 8, Y + 14], [X + 8, Y + 14], [X + 24, Y + 24], [X + 28, H]], '#23233a'); po([[X - 26, H], [X - 22, Y + 26], [X - 8, Y + 16], [X + 8, Y + 16], [X + 22, Y + 26], [X + 26, H]], a); po([[X - 7, Y + 14], [X + 7, Y + 14], [X, Y + 30]], '#ffd23f'); k.fillStyle = b; k.fillRect(X - 26, H - 12, 52, 4); for (let i = -2; i < 3; i++) el(X + i * 10, H - 10, 2, 2, '#ffd23f');
    if (r === 12) { el(X, Y + 4, 19, 20, '#23233a'); el(X, Y + 4, 17, 18, red ? '#c86a28' : '#5a3a2a'); } else if (r === 11) { el(X, Y + 3, 16, 14, '#23233a'); el(X, Y + 3, 14, 12, red ? '#e0a030' : '#7a4a2a'); }
    el(X, Y, 13, 14, '#23233a'); el(X, Y, 11, 12, '#ffd8b4'); if (r === 13) { po([[X - 12, Y], [X + 12, Y], [X + 8, Y + 15], [X, Y + 20], [X - 8, Y + 15]], red ? '#a8542a' : '#6a5a5a'); el(X, Y + 1, 7, 5, '#ffd8b4'); } el(X - 4.5, Y - 2, 1.7, 2.2, '#23233a'); el(X + 4.5, Y - 2, 1.7, 2.2, '#23233a'); k.fillStyle = '#c84a4a'; k.fillRect(X - 3, Y + 5, 6, 1.8); if (r !== 13) { el(X - 7.5, Y + 3, 2, 1.4, '#ff9a90'); el(X + 7.5, Y + 3, 2, 1.4, '#ff9a90'); }
    if (r === 11) { po([[X - 17, Y - 6], [X + 17, Y - 6], [X + 12, Y - 17], [X - 12, Y - 17]], '#23233a'); po([[X - 14, Y - 8], [X + 14, Y - 8], [X + 10, Y - 15], [X - 10, Y - 15]], a); k.strokeStyle = '#ffd23f'; k.lineWidth = 3; k.beginPath(); k.moveTo(X + 9, Y - 13); k.quadraticCurveTo(X + 20, Y - 20, X + 17, Y - 28); k.stroke(); } else { const h = r === 13 ? 17 : 12; po([[X - 15, Y - 7], [X - 17, Y - 11 - h], [X - 7, Y - 14], [X, Y - 14 - h], [X + 7, Y - 14], [X + 17, Y - 11 - h], [X + 15, Y - 7]], '#23233a'); po([[X - 13, Y - 9], [X - 14.5, Y - 7 - h], [X - 6, Y - 12], [X, Y - 10 - h], [X + 6, Y - 12], [X + 14.5, Y - 7 - h], [X + 13, Y - 9]], '#ffd23f'); el(X, Y - 11, 2.2, 2.2, a); el(X - 8, Y - 10.5, 1.6, 1.6, '#4ac0e8'); el(X + 8, Y - 10.5, 1.6, 1.6, '#4ac0e8'); } k.restore(); k.strokeStyle = red ? '#d8283a55' : '#3a56c855'; k.lineWidth = 1; k.strokeRect(14.5, 34.5, W - 21, H - 41); };
  C.draw = (c, x, y, o = {}) => {
    const g = PP.x, W = C.CW, H = C.CH, q = v => Math.round(v * 3) / 3; x = q(x); y = q(y);
    if (o.shadow !== false) { g.fillStyle = 'rgba(0,0,0,.22)'; PP.rrect(x + 1, y + 2, W, H); }
    let a; if (!c.up) a = paint('back' + C.back.c1 + C.back.c2 + C.back.c3, (k, w, h) => { rr(k, 0, 0, w, h, 9, '#1a1a2a'); rr(k, 2.5, 2.5, w - 5, h - 5, 7, '#fffdf6'); rr(k, 7, 7, w - 14, h - 14, 5, C.back.c1); k.save(); k.beginPath(); k.rect(9, 9, w - 18, h - 18); k.clip(); k.strokeStyle = C.back.c2; k.lineWidth = 2.4; for (let i = -h; i < w + h; i += 11) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i + h, h); k.moveTo(i + h, 0); k.lineTo(i, h); k.stroke(); } k.restore(); k.strokeStyle = C.back.c3; k.lineWidth = 1.5; k.strokeRect(10, 10, w - 20, h - 20); k.beginPath(); k.ellipse(w / 2, h / 2, 15, 15, 0, 0, 7); k.fillStyle = C.back.c2; k.fill(); k.stroke(); k.save(); k.translate(w / 2, h / 2); k.beginPath(); for (let i = 0; i < 10; i++) { const d = i % 2 ? 5 : 11, t = i * .6283 - 1.5708; k.lineTo(Math.cos(t) * d, Math.sin(t) * d); } k.fillStyle = C.back.c3; k.fill(); k.restore(); });
    else a = paint('f' + c.s + '-' + c.r + (o.hi ? 'h' : '') + (o.dim ? 'd' : ''), (k, w, h) => { rr(k, 0, 0, w, h, 9, o.hi ? '#ffc21a' : '#1a1a2a'); rr(k, o.hi ? 4 : 2.5, o.hi ? 4 : 2.5, w - (o.hi ? 8 : 5), h - (o.hi ? 8 : 5), 7, o.dim ? '#c9c9d4' : '#fffdf6'); const col = c.s < 2 ? '#d8283a' : '#23233a', t = C.RN[c.r]; word(k, t, 7, 8, 3, col); pip(k, c.s, t === '10' ? 45 : 37, 18.5, 19); k.fillStyle = 'rgba(60,40,90,.07)'; k.fillRect(5, h - 8, w - 10, 4);
      if (c.r > 10) royal(k, c.r, c.s, w, h); else if (c.r === 1) { pip(k, c.s, w / 2, h * .64, 52); } else { const z = c.r > 6 ? 17 : c.r > 3 ? 21 : 25, x0 = 24, x1 = w - 24, y0 = 45, y1 = h - 17; PIPS[c.r].forEach(p => pip(k, c.s, x0 + (x1 - x0) * p[0], y0 + (y1 - y0) * p[1], z, p[1] > .55)); } });
    g.drawImage(a, x, y, W, H);
    if (o.sel) { g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, W + 2, H + 2); }
  };
  C.slot = (x, y, label) => { const g = PP.x; g.fillStyle = '#00000033'; PP.rrect(x, y, C.CW, C.CH); g.strokeStyle = '#ffffff33'; g.lineWidth = 1; g.strokeRect(Math.round(x) + 1.5, Math.round(y) + 1.5, C.CW - 3, C.CH - 3); if (label) PP.text(label, x + C.CW / 2, y + C.CH / 2 - 3, { a: 'c', c: '#ffffff55' }); };
  /* motion: cards ease toward tx,ty */
  C.place = (c, x, y, now) => { c.tx = x; c.ty = y; if (now || c.x === undefined || (c.x === 0 && c.y === 0)) { c.x = x; c.y = y; } };
  C.step = (cards, dt) => { let moving = false; for (const c of cards) { const dx = c.tx - c.x, dy = c.ty - c.y; if (Math.abs(dx) + Math.abs(dy) > .5) { moving = true; c.x += dx * Math.min(1, dt * 14); c.y += dy * Math.min(1, dt * 14); } else { c.x = c.tx; c.y = c.ty; } } return moving; };
  C.hit = (c, p) => p.x >= c.x && p.x < c.x + C.CW && p.y >= c.y && p.y < c.y + C.CH;
  /* felt table background */
  const lit = {}; C.table = (col1 = '#1f6b3a', col2 = '#1a5c32') => { const g = PP.x, W = PP.W, H = PP.H, key = col1 + col2 + W; if (!lit[key]) { const cv = lit[key] = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const k = cv.getContext('2d'); k.scale(2, 2); k.fillStyle = col1; k.fillRect(0, 0, W, H); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < W * H / 9; i++) { k.fillStyle = i % 2 ? col2 : 'rgba(255,255,255,.045)'; k.fillRect(r() * W, r() * H, i % 3 ? .5 : 1, .5); } const m = k.createRadialGradient(W / 2, H * .42, 10, W / 2, H / 2, W * .66); m.addColorStop(0, 'rgba(255,250,210,.13)'); m.addColorStop(.6, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,.3)'); k.fillStyle = m; k.fillRect(0, 0, W, H); } g.drawImage(lit[key], 0, 0, W, H); };
  /* simple win celebration: bouncing cards */
  C.party = []; C.celebrate = () => { C.party = []; for (let i = 0; i < 26; i++) C.party.push({ c: { s: i % 4, r: 1 + i % 13, up: true }, x: PP.rnd(0, PP.W), y: -40 - i * 18, vx: PP.rnd(-60, 60), vy: 0 }); };
  C.drawParty = (dt) => { for (const p of C.party) { p.vy += 400 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > PP.H - C.CH) { p.y = PP.H - C.CH; p.vy *= -.7; } C.draw(p.c, p.x, p.y); } };
  window.CARDS = C;
})();
