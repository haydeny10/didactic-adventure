/* Scoop Drop - an original Pixel Pocket catching game */
const W = 320, H = 200;
PP.screen(W, H, '#ffc8d8'); PP.wide = 'in';
const g = PP.x, K = '#3a1a2a', CY = 176, SR = 8, SH = 10;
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
function scoop(x, y, f, r = SR) { const c = FL[f]; g.fillStyle = c[1]; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.fill(); PP.rect(x - r, y, r * 2, r * .45, c[1]);
  g.fillStyle = c[2]; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x - r * .75 + k * r * .5, y + r * .45, r * .3, 0, 7); g.fill(); } PP.rect(x - r * .55, y - r * .6, 2, 2, '#ffffffcc'); PP.rect(x - r * .3, y - r * .75, 2, 1, '#ffffff88'); }
function cherry(x, y) { g.fillStyle = '#e8203a'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); PP.rect(x - 2, y - 2, 1, 1, '#ff9a9a'); PP.rect(x, y - 8, 1, 5, '#3a8a3a'); }
function bee(x, y) { PP.rect(x - 4, y - 3, 8, 6, '#ffd23f'); PP.rect(x - 2, y - 3, 1, 6, K); PP.rect(x + 1, y - 3, 1, 6, K); PP.rect(x + 4, y - 1, 2, 2, K); g.fillStyle = '#ffffffcc'; const fl = Math.floor(clock * 20) % 2; PP.rect(x - 3, y - 6 - fl, 3, 3, '#e8f8ff'); PP.rect(x, y - 6 - fl, 3, 3, '#e8f8ff'); }
function cone(x) { const w = wob, n = stack.length; g.fillStyle = '#d8a058'; g.beginPath(); g.moveTo(x - 10, CY - 12); g.lineTo(x + 10, CY - 12); g.lineTo(x, CY + 12); g.fill(); g.strokeStyle = '#b8803a'; g.lineWidth = 1; for (let k = -6; k <= 6; k += 4) { g.beginPath(); g.moveTo(x + k, CY - 12); g.lineTo(x + k * .2 + 3, CY + 2); g.stroke(); }
  stack.forEach((f, k) => scoop(x + w * (k + 1) * 9, CY - 16 - k * SH, f));
  if (n === order.length) { const tx = x + w * (n + 1) * 9; PP.text('SERVE', tx, CY - 22 - n * SH, { a: 'c', c: '#fff', sh: K }); } }
function shop() { g.fillStyle = ['#ffd8e4', '#d8f4e0', '#f8e8d8', '#d8ecff', '#fff0c8', '#f0e0ff'][si]; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 32) { PP.rect(x, 0, 16, 14, '#ff7aa8'); PP.rect(x + 16, 0, 16, 14, '#fff'); g.fillStyle = x % 64 ? '#fff' : '#ff7aa8'; } for (let x = 0; x < W; x += 16) { g.fillStyle = (x / 16) % 2 ? '#fff' : '#ff7aa8'; g.beginPath(); g.arc(x + 8, 14, 8, 0, Math.PI); g.fill(); }
  for (let x = 0; x < W; x += 24) for (let y = 30; y < CY - 20; y += 24) PP.rect(x + ((y / 24) % 2) * 12, y, 10, 10, '#ffffff33');
  PP.rect(0, 132, W, 4, '#e8b8c8'); for (let k = 0; k < 8; k++) { const tx = 20 + k * 40, c = FL[k % 6]; PP.rect(tx - 12, 118, 24, 14, '#d8e8f0'); g.fillStyle = c[1]; g.beginPath(); g.arc(tx, 120, 10, Math.PI, 0); g.fill(); PP.rect(tx - 12, 130, 24, 2, '#a8b8c8'); }
  PP.rect(0, CY + 10, W, H - CY - 10, '#c88a6a'); for (let x = 0; x < W; x += 20) PP.rect(x, CY + 10, 1, 20, '#a86a4a'); PP.rect(0, CY + 10, W, 2, '#f4d8c8'); }
function render() { if (!P) P = SHOPS[0]; shop();
  if (state === 'menu') return menu();
  // customer + order card
  const cxp = 34; PP.rect(cxp - 6, 40, 12, 14, ['#5a8ae8', '#5ad87a', '#ffd23f', '#c87aff'][cust]); PP.rect(cxp - 5, 28, 10, 11, '#f0c8a0'); PP.rect(cxp - 5, 26, 10, 3, ['#5a3a1a', '#ffd23f', '#2a1a0a', '#c84a2a'][cust]); PP.rect(cxp - 3, 32, 1, 1, K); PP.rect(cxp + 2, 32, 1, 1, K); PP.rect(cxp - 2, 36, 4, 1, K);
  PP.box(52, 22, 22 + order.length * 18, 30, '#fff', '#ff7aa8'); PP.text('ORDER', 56, 25, { c: '#c84a7a' }); order.forEach((f, k) => { scoop(64 + k * 18, 40, f, 6); if (k < stack.length) { PP.rect(60 + k * 18, 38, 8, 2, '#3aa85a'); PP.rect(62 + k * 18, 36, 2, 4, '#3aa85a'); } else if (k === stack.length) { PP.rect(58 + k * 18, 48, 12, 1, K); } });
  falling.forEach(o => { if (o.k === 'scoop') scoop(o.x, o.y, o.f); else if (o.k === 'cherry') cherry(o.x, o.y); else bee(o.x, o.y); });
  splats.forEach(s => { g.globalAlpha = Math.min(1, s.t); g.fillStyle = FL[s.f][1]; g.beginPath(); g.ellipse(s.x, s.y, 8, 3, 0, 0, 7); g.fill(); g.globalAlpha = 1; });
  cone(cx); PP.drawParts();
  PP.text(P.n, 316, 20, { a: 'r', c: '#c84a7a' }); PP.text('SCORE ' + Math.round(score), 316, 30, { a: 'r', c: K }); PP.text('SERVED ' + served + '/' + P.orders, 316, 40, { a: 'r', c: K });
  for (let k = 0; k < 3; k++) { const hx = 284 + k * 11, hy = 52, c = k < hearts ? '#ff4a6a' : '#e8c8d0'; PP.rect(hx, hy, 3, 3, c); PP.rect(hx + 4, hy, 3, 3, c); PP.rect(hx - 1, hy + 2, 9, 3, c); PP.rect(hx + 1, hy + 5, 5, 2, c); PP.rect(hx + 3, hy + 7, 1, 1, c); }
  if (Math.abs(wob) > .25) PP.text('STEADY!', cx, CY + 14, { a: 'c', c: '#e83a5a' });
  if (msgT > 0) PP.text(msg, W / 2, state === 'count' ? 80 : 64, { a: 'c', s: state === 'count' ? 2 : 1, c: state === 'count' ? '#c84a7a' : K });
  if (state === 'count') { PP.text(PP.isTouch ? 'DRAG TO MOVE YOUR CONE' : 'MOVE THE MOUSE OR USE THE ARROWS', W / 2, 104, { a: 'c', c: K }); PP.text('CATCH SCOOPS IN THE ORDER SHOWN', W / 2, 116, { a: 'c', c: K }); }
  if (state === 'done') { g.fillStyle = 'rgba(58,26,42,.78)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(r.won ? 'SHOP CLOSED!' : 'OH NO!', W / 2, 30, { a: 'c', s: 2, c: r.won ? '#ffd23f' : '#ff8aa8', sh: K }); PP.text('SCORE ' + Math.round(score) + '   SERVED ' + served, W / 2, 54, { a: 'c', c: '#fff' });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < r.st ? '#ffd23f' : '#5a3a4a'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 78 + Math.sin(an) * rr); } g.fill(); }
    PP.text(r.won ? 'STARS FOR HEARTS KEPT' : 'SERVE EVERY ORDER TO CLOSE THE SHOP', W / 2, 94, { a: 'c', c: '#ffd8e4' }); const nx = r.won && si < SHOPS.length - 1;
    if (nx && PP.button('NEXT SHOP', 40, 112, 76, 22, { fill: '#ffd23f' })) start(si + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 112, 76, 22, { fill: r.won ? '#f4f4f4' : '#ffd23f' })) start(si); if (PP.button('SHOPS', nx ? 204 : 164, 112, 76, 22)) state = 'menu'; PP.drawParts(); }
  if (state === 'play' && PP.isTouch && stack.length === order.length) PP.drawV(); }
function menu() { PP.text('SCOOP DROP', 140, 40, { a: 'c', s: 3, c: '#ff5a8a', sh: '#fff' }); const bx = 280; g.fillStyle = '#d8a058'; g.beginPath(); g.moveTo(bx - 9, 80); g.lineTo(bx + 9, 80); g.lineTo(bx, 96); g.fill(); [1, 2, 3].forEach((f, k) => scoop(bx + Math.sin(clock * 2) * k * 1.5, 76 - k * 10, f));
  SHOPS.forEach((Sh, i) => { const x = 14 + (i % 3) * 100, y = 98 + Math.floor(i / 3) * 50, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 44, { disabled: !open, fill: '#fff' })) start(i);
    if (open) { PP.text(Sh.n, x + 46, y + 7, { a: 'c', c: '#c84a7a' }); for (let k = 0; k < 3; k++) PP.rect(x + 34 + k * 9, y + 18, 7, 7, k < (S.stars[i] || 0) ? '#ffd23f' : '#00000022'); PP.text(S.best[i] ? 'BEST ' + S.best[i] : Sh.orders + ' ORDERS', x + 46, y + 31, { a: 'c', c: K }); } }); }
PP.vbuttons([{ k: 'serve', x: 252, y: 150, w: 64, h: 40, label: 'SERVE' }]);
PP.loop(update, render);
