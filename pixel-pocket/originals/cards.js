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
  C.draw = (c, x, y, o = {}) => {
    const g = PP.x, W = C.CW, H = C.CH; x = Math.round(x); y = Math.round(y);
    if (o.shadow !== false) { g.fillStyle = '#00000044'; PP.rrect(x + 1, y + 2, W, H); }
    if (!c.up) { g.fillStyle = '#1e1e2e'; PP.rrect(x, y, W, H); g.fillStyle = C.back.c1; PP.rrect(x + 1, y + 1, W - 2, H - 2); g.fillStyle = C.back.c2; for (let i = 3; i < W - 3; i += 4) for (let j = 3; j < H - 3; j += 4) if ((i + j) % 8 === 2) g.fillRect(x + i, y + j, 2, 2); g.fillStyle = C.back.c3; g.fillRect(x + W / 2 - 2, y + H / 2 - 2, 4, 4); return; }
    g.fillStyle = o.hi ? '#ffd23f' : '#1e1e2e'; PP.rrect(x, y, W, H); g.fillStyle = o.dim ? '#c9c9d4' : '#fffdf6'; PP.rrect(x + 1, y + 1, W - 2, H - 2);
    if (o.hi) { g.fillStyle = '#ffd23f'; g.fillRect(x + 1, y + 1, W - 2, 1); }
    const col = C.red(c) ? '#d8323c' : '#1e1e2e';
    PP.text(C.RN[c.r], x + 3, y + 3, { c: col }); g.drawImage(C.suit[c.s], x + 3 + (c.r === 10 ? 12 : 7), y + 3);
    if (c.r > 10) g.drawImage(faceImg[c.r], x + W / 2 - 7, y + 16);
    else g.drawImage(C.suitBig[c.s], x + W / 2 - 7, y + 18);
    if (o.sel) { g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, W + 2, H + 2); }
  };
  C.slot = (x, y, label) => { const g = PP.x; g.fillStyle = '#00000033'; PP.rrect(x, y, C.CW, C.CH); g.strokeStyle = '#ffffff33'; g.lineWidth = 1; g.strokeRect(Math.round(x) + 1.5, Math.round(y) + 1.5, C.CW - 3, C.CH - 3); if (label) PP.text(label, x + C.CW / 2, y + C.CH / 2 - 3, { a: 'c', c: '#ffffff55' }); };
  /* motion: cards ease toward tx,ty */
  C.place = (c, x, y, now) => { c.tx = x; c.ty = y; if (now || c.x === undefined || (c.x === 0 && c.y === 0)) { c.x = x; c.y = y; } };
  C.step = (cards, dt) => { let moving = false; for (const c of cards) { const dx = c.tx - c.x, dy = c.ty - c.y; if (Math.abs(dx) + Math.abs(dy) > .5) { moving = true; c.x += dx * Math.min(1, dt * 14); c.y += dy * Math.min(1, dt * 14); } else { c.x = c.tx; c.y = c.ty; } } return moving; };
  C.hit = (c, p) => p.x >= c.x && p.x < c.x + C.CW && p.y >= c.y && p.y < c.y + C.CH;
  /* felt table background */
  C.table = (col1 = '#1f6b3a', col2 = '#1a5c32') => { const g = PP.x; g.fillStyle = col1; g.fillRect(0, 0, PP.W, PP.H); g.fillStyle = col2; for (let i = 0; i < 300; i++) g.fillRect((i * 97) % PP.W, (i * 57) % PP.H, 1, 1); };
  /* simple win celebration: bouncing cards */
  C.party = []; C.celebrate = () => { C.party = []; for (let i = 0; i < 26; i++) C.party.push({ c: { s: i % 4, r: 1 + i % 13, up: true }, x: PP.rnd(0, PP.W), y: -40 - i * 18, vx: PP.rnd(-60, 60), vy: 0 }); };
  C.drawParty = (dt) => { for (const p of C.party) { p.vy += 400 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > PP.H - C.CH) { p.y = PP.H - C.CH; p.vy *= -.7; } C.draw(p.c, p.x, p.y); } };
  window.CARDS = C;
})();
