/* Scoop Drop - an original Pixel Pocket catching game */
const W = 320, H = 200;
const g = ART.start(W, H, '#ffc8d8'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
 PP.wide = 'in';
const CY = 176, SR = 8, SH = 10;
const FL = [['VANILLA', '#fff4d8', '#e8d8a8'], ['STRAWBERRY', '#ff9ab8', '#e8708a'], ['CHOCOLATE', '#8a5a3a', '#6a3a1a'], ['MINT', '#9af0c8', '#5ac898'], ['BLUEBERRY', '#8aa8ff', '#5a78d8'], ['LEMON', '#fff08a', '#e8c84a']];
const SHOPS = [
  { n: 'BEACH HUT', fl: 3, len: [2, 3], orders: 6, fall: 46, rate: 1.0, bee: 0 },
  { n: 'PARK CART', fl: 4, len: [3, 3], orders: 7, fall: 54, rate: .9, bee: 0.08 },
  { n: 'CORNER CAFE', fl: 4, len: [3, 4], orders: 7, fall: 62, rate: .85, bee: 0.11 },
  { n: 'SEASIDE PIER', fl: 5, len: [3, 5], orders: 8, fall: 70, rate: .8, bee: 0.14 },
  { n: 'FUNFAIR STAND', fl: 6, len: [4, 5], orders: 8, fall: 78, rate: .75, bee: 0.17 },
  { n: 'GRAND PARLOUR', fl: 6, len: [4, 6], orders: 9, fall: 86, rate: .7, bee: 0.2 },
];
let S = PP.load('scoop-drop', { open: 1, stars: [], best: [] });
let state = 'menu', si = 0, P, cx = 160, cvx = 0, stack, order, served, hearts, falling, spawnT, wob, wv, score, combo, clock = 0, ctl = null, result = null, msg = '', msgT = 0, cust = 0, served0 = 0, orderT = 0, splats = [];
function start(i) { si = i; P = SHOPS[i]; cx = 160; cvx = 0; stack = []; served = 0; hearts = 3; falling = []; spawnT = 1; wob = 0; wv = 0; score = 0; combo = 0; splats = []; newOrder(); state = 'count'; msg = P.n; msgT = 2; PP.sfx('click'); }
function newOrder() { const n = P.len[0] + Math.floor(Math.random() * (P.len[1] - P.len[0] + 1)); order = []; for (let k = 0; k < n; k++) order.push(Math.floor(Math.random() * P.fl)); stack = []; cust = (cust + 1) % 4; orderT = 0; }
function spawn() { const r = Math.random(); let kind;
  if (r < P.bee) kind = { k: 'bee' }; else if (stack.length === order.length && Math.random() < .5) kind = { k: 'cherry' };
  else { const need = order[stack.length]; const f = stack.length < order.length && Math.random() < .42 ? need : Math.floor(Math.random() * P.fl); kind = { k: 'scoop', f }; }
  falling.push({ ...kind, x: 20 + Math.random() * 280, y: -10, vy: P.fall * (.85 + Math.random() * .3), sw: Math.random() * 6 }); }
const topY = () => CY - 14 - stack.length * SH;
function serve(bonus) { served++; combo++; const pts = order.length * 20 + (bonus ? 50 : 0) + Math.max(0, Math.round(40 - orderT * 2)); score += pts * Math.min(3, 1 + Math.floor(combo / 3) * .5); PP.floatText('SERVED +' + pts, cx, topY() - 10, '#fff'); PP.sfx('win'); PP.burst(cx, topY(), 20, ['#ff9ab8', '#fff', '#ffd23f'], 70, .6, 20);
  if (served >= P.orders) return end(true); newOrder(); }
function hurt(why) { hearts--; combo = 0; PP.sfx('lose'); PP.shake(4); msg = why; msgT = 1.2; if (hearts <= 0) end(false); }
const MUS_G = PP.genSong('scoop-drop', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  splats.forEach(s => s.t -= dt); splats = splats.filter(s => s.t > 0);
  if (state === 'count') { if (msgT <= 0) state = 'play'; return; }
  if (state !== 'play') return;
  orderT += dt;
  // move
  const ox = cx; let tx = null;
  if (ctl) tx = ctl(); else { const ax = (PP.down('ArrowRight', 'KeyD') ? 1 : 0) - (PP.down('ArrowLeft', 'KeyA') ? 1 : 0); if (ax) tx = cx + ax * 200 * dt; if (PP.ptr.down || (!PP.isTouch && PP.ptr.y > 0 && PP.ptr.y < H && PP.ptr.mv)) tx = PP.ptr.x; if (PP.ptr.x !== PP.ptr.lx) PP.ptr.mv = true; PP.ptr.lx = PP.ptr.x; }
  if (tx != null) { const d = tx - cx, mx = 220 * dt; cx += Math.max(-mx, Math.min(mx, d)); } cx = Math.max(14, Math.min(306, cx));
  const v = (cx - ox) / dt, acc = (v - cvx) / dt; cvx = v;
  // wobble: a spring that gets pushed by acceleration, stronger with a taller stack
  const hgt = stack.length; wv += (-acc * .00045 * hgt - wob * 14 - wv * 3.2) * dt; wob += wv * dt;
  if (Math.abs(wob) > .55 && hgt > 0) { const lost = stack.splice(Math.max(0, hgt - 2)); lost.forEach((f, k) => splats.push({ x: cx + wob * 60 + k * 10, y: CY + 4, f, t: 1.5 })); wob = 0; wv = 0; PP.sfx('boom'); hurt('TOO WOBBLY!'); return; }
  // falling things
  spawnT -= dt; if (spawnT <= 0) { spawn(); spawnT = P.rate * (.7 + Math.random() * .6); }
  const ty = topY();
  falling.forEach(o => { o.y += o.vy * dt; o.x += Math.sin(clock * 2 + o.sw) * 6 * dt;
    if (!o.gone && o.y > ty - 6 && o.y < ty + 6 && Math.abs(o.x - (cx + wob * hgt * 9)) < 10) { o.gone = true;
      if (o.k === 'bee') { hurt('OUCH - A BEE!'); }
      else if (o.k === 'cherry') { if (stack.length === order.length) serve(true); else { score += 5; PP.sfx('pop'); } }
      else if (stack.length < order.length && o.f === order[stack.length]) { stack.push(o.f); score += 10; PP.sfx('coin'); wv += (Math.random() - .5) * .3; if (stack.length === order.length) { msg = 'ORDER READY - CATCH A CHERRY OR TAP SERVE'; msgT = 2; } }
      else { combo = 0; PP.sfx('hit'); o.gone = false; o.bounce = true; o.vy = -60; o.x += (o.x < cx ? -1 : 1) * 6; wv += (o.x < cx ? 1 : -1) * .6; } }
    if (o.bounce) o.vy += 300 * dt; if (o.y > CY + 6 && !o.gone) { o.gone = true; if (o.k === 'scoop') splats.push({ x: o.x, y: CY + 8, f: o.f, t: 1 }); } });
  falling = falling.filter(o => !o.gone);
  if (stack.length === order.length && (PP.hit('Space', 'Enter', 'serve') || (ctl && ctl.serve))) serve(false);
}
function end(won) { let st = 0; if (won) { st = 1 + (hearts >= 2 ? 1 : 0) + (hearts === 3 ? 1 : 0); S.open = Math.max(S.open, si + 2); } S.stars[si] = Math.max(S.stars[si] || 0, st); if (!S.best[si] || score > S.best[si]) S.best[si] = Math.round(score); PP.save('scoop-drop', S); result = { won, st }; state = 'done'; PP.sfx(won ? 'win' : 'lose'); }
// ---------- drawing ----------
const scoopA = f => art('sc' + f, 66, 66, c => { const F = FL[f], l = ART.mix(F[1], '#ffffff', .55), d = F[2]; el(c, 33, 29, 28, 26, K); for (const x of [10, 21, 33, 45, 56]) el(c, x, 45, 9, 8, K); el(c, 33, 29, 25, 23, F[1]); for (const x of [10, 21, 33, 45, 56]) el(c, x, 45, 6, 5, d); Q(c, 9, 36, 48, 8, F[1]); el(c, 43, 36, 13, 9, ART.mix(F[1], d, .4)); el(c, 22, 18, 9, 6, l); el(c, 18, 15, 3, 2, '#ffffff'); const Z = ART.rnd(f * 7 + 3), sp = [['#e8c890', '#e8c890'], ['#ff5a7a', '#ffd0dc'], ['#4a2a1a', '#c88a5a'], ['#6a3a2a', '#ffffff'], ['#3a4ab0', '#ffffff'], ['#ffffff', '#ffb02a']][f]; for (let k = 0; k < 9; k++) { const x = 14 + Z() * 38, y = 12 + Z() * 26; Q(c, x, y, 4, 2, sp[k % 2]); } });
function scoop(x, y, f, r = SR) { ART.put(scoopA(f), x, y + r * .05, r / 25.5); }
const cherryA = () => art('chy', 36, 48, c => { c.strokeStyle = K; c.lineWidth = 6; c.beginPath(); c.moveTo(18, 26); c.quadraticCurveTo(18, 10, 28, 4); c.stroke(); c.strokeStyle = '#4ab84a'; c.lineWidth = 3; c.beginPath(); c.moveTo(18, 26); c.quadraticCurveTo(18, 10, 28, 4); c.stroke(); el(c, 18, 32, 14, 13, K); el(c, 18, 32, 11, 10, '#ff3a4a'); el(c, 13, 27, 4, 3, '#ffc0c0'); });
function cherry(x, y) { ART.glow(x, y, 14, '#ff9aa0', .5); ART.put(cherryA(), x, y - 2.6, .36); }
function bee(x, y) { const fl = Math.sin(clock * 50) * .4; g.save(); g.translate(x, y); g.fillStyle = K; g.beginPath(); g.ellipse(-2, -6, 3, 5.4, -.4 + fl, 0, 7); g.ellipse(2.4, -6, 3, 5.4, .4 - fl, 0, 7); g.fill(); g.fillStyle = '#e8f8ff'; g.beginPath(); g.ellipse(-2, -6, 2.1, 4.4, -.4 + fl, 0, 7); g.fill(); g.beginPath(); g.ellipse(2.4, -6, 2.1, 4.4, .4 - fl, 0, 7); g.fill(); g.restore(); ART.put(art('bee9', 54, 42, c => { tri(c, [[2, 21], [14, 14], [14, 28]], K); el(c, 28, 21, 22, 18, K); el(c, 28, 21, 19, 15, '#ffd23f'); el(c, 24, 12, 10, 4, '#fff4a8'); Q(c, 15, 8, 6, 26, K); Q(c, 26, 6, 6, 30, K); el(c, 41, 19, 5, 6, '#ffffff'); el(c, 43, 20, 2, 4, K); line(c, 36, 9, 47, 15, K, 4); }), x, y, .3334); }
function cone(x) { const w = wob, n = stack.length; ART.shade(x, CY + 11, 12, 2, .3); ART.put(art('cn', 78, 84, c => { tri(c, [[4, 10], [74, 10], [39, 82]], K); tri(c, [[9, 13], [69, 13], [39, 75]], '#f0b060'); tri(c, [[9, 13], [28, 13], [36, 66]], '#ffd898'); c.save(); c.beginPath(); c.moveTo(9, 13); c.lineTo(69, 13); c.lineTo(39, 75); c.closePath(); c.clip(); for (let k = -60; k < 80; k += 14) { line(c, k, 10, k + 50, 80, '#c8803a', 3); line(c, 78 - k, 10, 28 - k, 80, '#c8803a', 3); } c.restore(); Q(c, 0, 4, 78, 13, K); Q(c, 3, 7, 72, 7, '#ffcc80'); Q(c, 3, 7, 72, 2, '#fff0c8'); }), x, CY - .5, .3334);
  stack.forEach((f, k) => scoop(x + w * (k + 1) * 9, CY - 16 - k * SH, f));
  if (n === order.length) { const tx = x + w * (n + 1) * 9, b = Math.sin(clock * 6); ART.panel(tx - 19, CY - 27 - n * SH + b, 38, 13, '#ffd23f'); PP.text('SERVE', tx, CY - 23.6 - n * SH + b, { a: 'c', c: K }); } }
const FOLK = [{ c: '#5a9aff', s: '#f8d0a8', h: '#7a4a2c', p: '#3a4a8a', t: 'short' }, { c: '#5ad87a', s: '#f8d0a8', h: '#ffc92a', p: '#8a5ad8', t: 'curly' }, { c: '#ffd23f', s: '#8d5a3b', h: '#2a2a3a', p: '#4a6ad8', t: 'curly' }, { c: '#c87aff', s: '#d9a074', h: '#c84a2a', p: '#3a3a6a', t: 'cap', hc: '#ff6a8a' }];
function shop() { still('sd' + si, c => { const B = ['#ffe0ea', '#d8f8e4', '#ffeed8', '#d8f0ff', '#fff4c8', '#f0e0ff'][si], A2 = ['#ff7aa8', '#4ac88a', '#ff9a5a', '#4aa8f0', '#ffb02a', '#a86af0'][si], dk = ART.mix(A2, '#301050', .3); ART.sky(c, 0, 0, 960, 400, ART.mix(B, '#ffffff', .4), B, 8); for (let x = 0; x < 960; x += 72) for (let y = 78; y < 340; y += 72) { const X = x + (y / 72 | 0) % 2 * 36; el(c, X, y, 12, 12, ART.mix(B, A2, .18)); el(c, X, y, 6, 6, B); }
    for (const X of [250, 520, 780]) { Q(c, X - 70, 96, 140, 170, K); Q(c, X - 65, 101, 130, 160, '#ffffff'); if (si === 0 || si === 3) { ART.sky(c, X - 58, 108, 116, 80, '#7ad0ff', '#d8f6ff', 6); Q(c, X - 58, 188, 116, 66, '#3fa8e8'); for (let k = 0; k < 5; k++) Q(c, X - 50 + (k * 41) % 90, 198 + k * 10, 22, 3, '#c8f0ff'); } else { ART.sky(c, X - 58, 108, 116, 146, '#7ad0ff', '#e0f8ff', 8); el(c, X - 24, 250, 44, 34, '#5ac86a'); el(c, X + 34, 254, 40, 26, '#8ae07a'); Q(c, X - 58, 240, 116, 14, '#6ad06a'); } Q(c, X - 3, 101, 6, 160, '#ffffff'); Q(c, X - 65, 178, 130, 6, '#ffffff'); }
    Q(c, 0, 0, 960, 36, K); for (let x = 0, k = 0; x < 960; x += 48, k++) { const q = k % 2 ? '#ffffff' : A2; el(c, x + 24, 42, 25, 24, K); el(c, x + 24, 40, 22, 21, q); Q(c, x, 0, 48, 40, q); Q(c, x, 0, 48, 8, 'rgba(255,255,255,.45)'); Q(c, x, 32, 48, 5, 'rgba(60,20,80,.15)'); }
    Q(c, 0, 300, 960, 10, K); Q(c, 0, 303, 960, 100, '#e8f8ff'); Q(c, 0, 303, 960, 5, '#ffffff'); for (let k = 0; k < 8; k++) { const x = 60 + k * 120, F = FL[k % 6]; for (const [o, r, q] of [[0, 44, K], [0, 40, F[2]], [-4, 36, F[1]], [-14, 14, ART.mix(F[1], '#ffffff', .5)]]) el(c, x + (r === 14 ? -12 : 0), 362 + o, r, r === 14 ? 6 : r * .62, q); Q(c, x - 52, 360, 104, 34, K); Q(c, x - 49, 363, 98, 28, '#c8d8ec'); Q(c, x - 49, 363, 98, 6, '#ffffff'); }
    Q(c, 0, 388, 960, 14, K); Q(c, 0, 391, 960, 9, A2); Q(c, 0, 400, 960, 160, '#ffffff'); for (let x = 0; x < 960; x += 40) Q(c, x, 400, 20, 160, ART.mix(B, A2, .16)); Q(c, 0, 400, 960, 12, 'rgba(60,20,80,.2)');
    Q(c, 0, 556, 960, 44, K); Q(c, 0, 560, 960, 40, '#d8905a'); Q(c, 0, 560, 960, 8, '#ffd0a0'); for (let x = 0; x < 960; x += 80) Q(c, x, 568, 3, 32, '#a8602c'); }); }
function render() { if (!P) P = SHOPS[0]; ART.pace(); shop();
  if (state === 'menu') return menu();
  // customer + order card
  const hop = Math.abs(Math.sin(clock * 3)) * 1.4; ART.shade(28, 79, 11, 2, .3); ART.kid(FOLK[cust], Math.sin(clock * 2) > .7 ? 2 : 0, 28, 79 - hop, 1.7);
  tri(g, [[46, 36], [56, 30], [56, 42]], K); ART.panel(52, 22, 22 + order.length * 18, 30, '#ffffff', '#ff5a8a'); tri(g, [[48.6, 36], [54, 32.6], [54, 39.6]], '#ffffff'); PP.text('ORDER', 56, 25, { c: '#d83a7a' }); order.forEach((f, k) => { const nx = k === stack.length; scoop(64 + k * 18, 42 + (nx ? Math.sin(clock * 7) : 0), f, 6); if (k < stack.length) { ART.puff(70 + k * 18, 46, 4, K); ART.puff(70 + k * 18, 46, 3.2, '#4ad86a'); line(g, 68.4 + k * 18, 46, 69.6 + k * 18, 47.4, '#ffffff', 1.2); line(g, 69.6 + k * 18, 47.4, 72 + k * 18, 44.4, '#ffffff', 1.2); } else if (nx) { tri(g, [[61 + k * 18, 56], [67 + k * 18, 56], [64 + k * 18, 52.4]], '#ff5a8a'); } });
  falling.forEach(o => { if (o.k === 'scoop') scoop(o.x, o.y, o.f); else if (o.k === 'cherry') cherry(o.x, o.y); else bee(o.x, o.y); });
  splats.forEach(s => { g.globalAlpha = Math.min(1, s.t); for (const [o, q] of [[1, K], [0, FL[s.f][1]]]) { g.fillStyle = q; g.beginPath(); g.ellipse(s.x, s.y, 9 + o, 2.8 + o, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(s.x - 9, s.y + 1.5, 2.4 + o, 1.2 + o, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(s.x + 10, s.y + 1, 2 + o, 1 + o, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
  cone(cx); PP.drawParts();
  ART.panel(214, 18, 104, 44, '#24285c'); PP.text(P.n, 266, 21, { a: 'c', c: '#ffb0cc' }); PP.text('SCORE ' + Math.round(score), 266, 31, { a: 'c', c: '#fff' }); PP.text('SERVED ' + served + '/' + P.orders, 266, 41, { a: 'c', c: '#ffe95a' });
  for (let k = 0; k < 3; k++) ART.heart(254 + k * 12, 55, k < hearts, .5);
  if (Math.abs(wob) > .25) PP.text('STEADY!', cx, CY + 14, { a: 'c', c: '#ffffff', sh: '#c81a4a' });
  if (msgT > 0) { const s9 = state === 'count' ? 2 : 1, w9 = PP.tw(msg, s9) + 16, y9 = state === 'count' ? 80 : 66; ART.panel(W / 2 - w9 / 2, y9 - 4, w9, 7 * s9 + 9, '#ffffff', '#ff5a8a'); PP.text(msg, W / 2, y9, { a: 'c', s: s9, c: s9 > 1 ? '#d83a7a' : K }); }
  if (state === 'count') { ART.panel(52, 108, 216, 26, '#24285c'); PP.text(PP.isTouch ? 'DRAG TO MOVE YOUR CONE' : 'MOVE THE MOUSE OR USE THE ARROWS', W / 2, 112, { a: 'c', c: '#fff' }); PP.text('CATCH SCOOPS IN THE ORDER SHOWN', W / 2, 123, { a: 'c', c: '#ffe95a' }); }
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(60,24,80,.45)'); ART.panel(26, 20, 268, 122, '#24285c'); PP.rect(27, 21, 266, 20, result.won ? '#8ae06a' : '#ffb0a0'); const r = result;
    PP.text(r.won ? 'SHOP CLOSED!' : 'OH NO!', W / 2, 24.4, { a: 'c', s: 2, c: K }); PP.text('SCORE ' + Math.round(score) + '   SERVED ' + served, W / 2, 54, { a: 'c', c: '#fff' });
    for (let k = 0; k < 3; k++) { ART.star(136 + k * 24, 76, k < r.st, .85); }
    PP.text(r.won ? 'STARS FOR HEARTS KEPT' : 'SERVE EVERY ORDER TO CLOSE THE SHOP', W / 2, 94, { a: 'c', c: '#ffd8e4' }); const nx = r.won && si < SHOPS.length - 1;
    if (nx && PP.button('NEXT SHOP', 40, 112, 76, 22, { fill: '#ffd23f' })) start(si + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 112, 76, 22, { fill: r.won ? '#f4f4f4' : '#ffd23f' })) start(si); if (PP.button('SHOPS', nx ? 204 : 164, 112, 76, 22)) state = 'menu'; PP.drawParts(); }
  if (state === 'play' && PP.isTouch && stack.length === order.length) PP.drawV(); }
function menu() { ART.title(['SCOOP DROP'], 34, ['#ff9ac0'], clock, 3); g.save(); g.translate(286, 80); g.rotate(Math.sin(clock * 2) * .05); ART.put(art('cn2', 60, 66, c => { tri(c, [[3, 4], [57, 4], [30, 64]], K); tri(c, [[8, 7], [52, 7], [30, 57]], '#f0b060'); tri(c, [[8, 7], [22, 7], [28, 50]], '#ffd898'); for (const k of [14, 26, 38]) { line(c, k, 7, k + 10 - (k - 26) * .4, 34, '#c8803a', 2); line(c, k + 6, 7, k - 4 - (k - 26) * .4, 34, '#c8803a', 2); } }), 0, 6, .36); [1, 2, 3].forEach((f, k) => scoop(Math.sin(clock * 2) * k * 1.5, -5 - k * 10, f)); cherry(Math.sin(clock * 2) * 4.5, -35); g.restore();
  SHOPS.forEach((Sh, i) => { const x = 14 + (i % 3) * 100, y = 98 + Math.floor(i / 3) * 50, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 44, { disabled: !open, fill: '#fff' })) start(i);
    if (open) { PP.text(Sh.n, x + 46, y + 7, { a: 'c', c: '#c84a7a' }); for (let k = 0; k < 3; k++) ART.star(x + 32 + k * 14, y + 21, k < (S.stars[i] || 0), .5); PP.text(S.best[i] ? 'BEST ' + S.best[i] : Sh.orders + ' ORDERS', x + 46, y + 31, { a: 'c', c: K }); } }); }
PP.vbuttons([{ k: 'serve', x: 252, y: 150, w: 64, h: 40, label: 'SERVE' }]);
PP.loop(update, render);
