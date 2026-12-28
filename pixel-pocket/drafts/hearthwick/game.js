/* Hearthwick: the picture, the camera, and everything that moves */
const $ = s => document.querySelector(s), /* on the website the town is kept under a ppc- name, so the site's login never uploads it: habits are private */ WEB_ = !!window.HW_APP, KEY = WEB_ ? 'ppc-hearthwick-save' : 'hearthwick-save-v1', PKEY = WEB_ ? 'ppc-hearthwick-practice' : 'hearthwick-practice-v1', OKEY = 'ppc-hearthwick-options';
let prac = 0; const readS = k => { let o = null; try { o = JSON.parse(localStorage.getItem(k)); } catch (e) { } return o && o.h && o.log ? mend(o) : null; };
const saveO = () => { try { localStorage.setItem(OKEY, JSON.stringify({ mus: opt.mus, sfx: opt.sfx, calm: opt.calm, q: opt.q, day: opt.day, rem: opt.rem })); } catch (e) { } }, save = () => { if (G.mode !== 'play') return; try { localStorage.setItem(prac ? PKEY : KEY, JSON.stringify(S)); G.nosave = 0; } catch (e) { G.nosave = 1; } };
/* view: 'all', 'castle' or a kingdom */ const G = { mode: 'title', view: 'all', yaw: 0, pit: .62, od: 1, tt: 0, an: {}, dg: {}, party: 0, sheet: '', deco: null, x: 0, z: 0 };
let puffs = [], bits = [], pops = []; const wr_ = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, tall = () => CH > CW * 1.05;
const pop = (s, x, y, z, c = '') => { const e = document.createElement('b'); e.textContent = s; e.className = c; $('#pops').append(e); pops.push({ e, x, y, z, t: 0 }); if (pops.length > 6) pops.shift().e.remove(); };
const kc = k => c3(kCol(k)), open_ = k => !!S.k[k];
/* ---- the camera ---- */
Object.assign(cam, { x: 0, y: 2, z: 0, yaw: 0, pitch: .6, dist: 90, fov: .62 });
/* how much of the screen the open sheet covers */
const cover = () => { const e = $('#sheet'); if (!e || e.hidden || G.mode !== 'play') return [0, 0]; const r = e.getBoundingClientRect(); return tall() ? [0, clamp(r.height / CH, 0, .7)] : [clamp(r.width / CW, 0, .6), 0]; };
function goView(k, snap) { if (G.view !== k) { G.view = k; G.od = 1; if (k !== 'all') G.yaw = ISL[k].a + .32; G.pit = k === 'all' ? .95 : .56; G.x = G.z = 0; } if (snap) G.snap = 1; }
const plotPos = h => { const p = ISL[h.k].plots[h.p]; return [p.x, hAt(p.x, p.z), p.z, p.a]; }, ppl = i => 'p' + i % PN_, folk = (i, x, y, z, ...r) => add((hypot(x - cam.eye[0], y - cam.eye[1], z - cam.eye[2]) > (quality > 1 ? 40 : 28) ? 'l' : 'p') + i % PN_, x, y, z, ...r);
function camera(dt, snap) {
  const T_ = tall(), k = snap ? 1 : 1 - Math.exp(-dt * 3.2), [cw, ch] = cover(); let T;
  if (G.mode === 'title') T = { x: 0, y: 4, z: 0, yaw: .3 + G.tt * .03, pitch: .34, dist: T_ ? 84 : 64, sh: T_ ? -.12 : 0 };
  else { const I = G.view === 'all' ? null : ISL[G.view]; T = { x: (I ? I.x : T_ ? 0 : -40 * G.od) + G.x, z: (I ? I.z : T_ ? 0 : 30 * G.od) + G.z, y: I ? 2 : 0, yaw: G.yaw, pitch: G.pit, dist: (I ? (G.view === 'main' ? (T_ ? 66 : 52) : (T_ ? 55 : 43)) : (T_ ? 290 : 235)) * G.od }; if (G.look) { const L = G.look; Object.assign(T, { x: L.x, z: L.z, y: L.y + 1.4, dist: T_ ? 21 : 18, pitch: .5, yaw: L.yaw }); if ((L.t -= dt) < 0) G.look = null; } T.sh = ch * .96; T.shx = -cw * .96; if (ch) T.dist *= 1 + ch * .22; }
  for (const n of ['x', 'y', 'z']) cam[n] += (T[n] - cam[n]) * k; cam.dist += (T.dist - cam.dist) * k; cam.pitch += (T.pitch - cam.pitch) * (snap ? 1 : min(1, dt * 6)); cam.yaw += wr_(T.yaw - cam.yaw) * (snap ? 1 : min(1, dt * (G.drag ? 14 : 4)));
  cam.shift = (cam.shift || 0) + ((T.sh || 0) - (cam.shift || 0)) * k; cam.shx = (cam.shx || 0) + ((T.shx || 0) - (cam.shx || 0)) * k; cam.shz = 0; G.shk = max(0, (G.shk || 0) - dt * .5); cam.shake = opt.calm ? 0 : G.shk;
}
/* ---- drawing one building ---- */
const DKC = [.13, .1, .1], bld = (n, x, y, z, a, s, hurt = 0, tint = ONE, sy = 1) => add(n, x, y, z, -a, s, 0, 0, hurt ? DKC : tint, hurt ? 2 + .17 * hurt : 1, sy), at_ = (x, z, a, X, Z) => [x + cos(a) * X + sin(a) * Z, z - sin(a) * X + cos(a) * Z], at3 = (x, z, a, X, Z) => { const [p, q] = at_(x, z, a, X, Z); return [p, hAt(p, q), q]; };
const SMK = { feast: [-2.1, 3.9, -.7, .8], manor: [-1.85, 4.7, -1, .5], gforge: [.3, 3.7, -1.5, 1.6], royalmint: [.5, 3.2, -.8, 1.1], estate: [-.15, 4.2, -1.05, .5], guild: [-1.5, 3.2, -1.55, .4], stronghold: [-1.4, 2.3, -.5, .5], oven: [0, 2, -.7, .7], brickworks2: [1.05, 2.6, -.5, 1] };
function fxOf(n, x, y, z, a, s, dt) {
  const f = FX[n] || {}, sm = SMK[n] || f.smoke, far = cam.dist > 84;
  if (sm && dt && !far && RND() < dt * 1.5) { const [X, Z] = at_(x, z, a, sm[0] * s, sm[2] * s); puff(X, y + sm[1] * s, Z, .16 + .12 * sm[3], [.9, .9, .92], 2.8, { vy: .75, vx: .22, a: .32 }); }
  if (n === 'mill' || n === 'estate') { const k = n === 'mill' ? s : s * .62, o = n === 'mill' ? [0, 0] : [1.6 * s, 1.05 * s], [X, Z] = at_(x, z, a, o[0], o[1] + .98 * k); add('sails', X, y + 2.58 * k, Z, -a, k, 0, frameT * 1.1); }
  if (/^(fountain|fount|palaceg|gfount)$/.test(n) && !far) for (let i = 0; i < 7; i++) { const u = (frameT * .9 + i / 7) % 1, b = i * .9; soft(x + cos(b) * u * .5 * s, y + (2.2 + sin(u * PI) * .3 - u * 1.5) * s, z + sin(b) * u * .5 * s, .07, [.85, .95, 1], .9); }
  if (n === 'bonfire') fire(x, y + .3, z, .8); if (n === 'camp') { const [X, Z] = at_(x, z, a, .55, .95); fire(X, y + .1, Z, .34); }
}
function fire(x, y, z, s) { const t = frameT; for (let i = 0; i < 7; i++) { const u = (t * 1.3 + i / 7) % 1, b = i * 2.4 + floor(t * 1.3 + i / 7); soft(x + cos(b) * .26 * s * (1 - u), y + u * 1.25 * s, z + sin(b) * .26 * s * (1 - u), (.36 - .25 * u) * s, [1, .75 - u * .45, .3 - u * .2], .85 * (1 - u * .7)); } soft(x, y + .4 * s, z, 1.8 * s, [1, .6, .25], .12 + .12 * LT.glow); }
/* ---- habits and what has grown from them ---- */
const habShape = h => { const q = sim(h), s = stage(h); return { q, s, n: s ? LINES[h.l].s[s - 1][0] : 'camp', part: partH(h), au: isGold(h) ? '$' : '' }; };
function drawHabit(h, C, near, dt) {
  const t = frameT, [x, y, z, a] = plotPos(h), v = habShape(h), an = G.an[h.id]; let s = SZ[v.n] || 1, sy = 1, n = v.n;
  if (an) { an.t += dt; const u = an.t; if (an.k === 'up') { if (u < 1) { n = an.from; s = (SZ[n] || 1) * (1 - .06 * sin(u * 30) * u); if (dt && RND() < .5) puff(x + rr(-2, 2), y + rr(0, 1.5), z + rr(-2, 2), .55, [.92, .88, .78], .9, { vy: .7, a: .7 }); } else { const w = min(1, (u - 1) * 1.7), e = 1 + sin(w * PI * 2.2) * .16 * (1 - w); s *= min(1, w * 2.4 + .3) * (2 - e); sy = e * e; } if (u > 2.6) delete G.an[h.id]; } else { const w = min(1, u * 1.5), e = 1 + sin(w * PI * 3) * .07 * (1 - w); sy = e; s *= 2 - e; if (u > 1) delete G.an[h.id]; } }
  bld(n === v.n && !(an && an.gold && an.t < 1) ? n + v.au : n, x, y, z, a, s, v.q.hurt, C, sy); if (v.au && !v.q.hurt && near && dt && RND() < dt * 1.6) puff(x + rr(-1.6, 1.6), y + rr(1, 4), z + rr(-1.6, 1.6), .09, [1, .86, .35], 1.1, { vy: .5, a: .9 }); fxOf(n, x, y, z, a, s, v.q.hurt ? 0 : dt);
  if (v.q.hurt) { const w = max(1, (WID[n] || 3.2) / 3.2); for (let i = 1; i <= v.q.hurt; i++) bld('rub' + i, x, y, z, a + i, w); if (dt && RND() < dt * 1.4 * v.q.hurt) puff(x + rr(-1, 1), y + 1.2, z + rr(-1, 1), .4, [.32, .3, .32], 2.6, { vy: .9, a: .5 }); }
  /* something new for every tick on the way to the next size, then scaffolding */
  if (near && v.s < 5) { const m = floor(v.part * 8.01), w = v.s > 3 ? 1.25 : 1.05; for (let i = 0; i < m; i++) { const q = PROPS[(i * 3 + h.id) % 10], [X, Y, Z] = at3(x, z, a, q[1] * w, q[2] * w); add(q[0], X, Y, Z, i + h.id, 1); } if (v.part > .7 && !v.q.hurt && !an) bld('site', ...at3(x, z, a, v.s ? .2 : 1.7, v.s ? 2.1 : .5), a, v.s ? .55 : .7); }
  /* the villager who looks after it */ if (near) { const dn = doneOn(h, today()), [X, Y, Z] = at3(x, z, a, -.9, 2.75), hop = !v.q.hurt && dn ? abs(sin(t * 3.2 + h.id)) * .16 : 0; folk(h.id * 3, X, Y + hop, Z, -(cam.yaw + .2), .95, 0, 0, C); }
  if (LT.glow > .3) soft(x + sin(a) * 1.5, y + .8, z + cos(a) * 1.5, 2.2, [1, .7, .35], .2 * LT.glow);
}
/* where folk can walk: a ring round the middle of each island */
const RING = k => k === 'main' ? 11.2 : 5.5, leadAt = k => { const I = ISL[k], a = I.a + (k === 'main' ? .02 : .3), r = k === 'main' ? 13 : 3.5, x = I.x + sin(a) * r, z = I.z + cos(a) * r; return [x, hAt(x, z), z, a]; };
function town(dt) {
  const t = frameT; for (const k of KO) {
    const I = ISL[k]; if (!S.k[k]) continue; const C = kc(k), M = k === 'main'; if (!M) bridgeOf(k); if (!seen(I.x, 2, I.z, I.r + 2)) continue; const y0 = hAt(I.x, I.z), near = cam.dist < 84, L = habitsOf(k), used = L.map(h => h.p), lv = isLv(k);
    if (M) castle(dt); else { /* the middle: a well at first, a castle of its own in the end */ const [n, s] = HEARTS[lv], an = G.an['i' + k]; let e = 1; if (an) { an.t += dt; e = clamp((an.t - .9) * 1.6, .1, 1); if (an.t > 2) delete G.an['i' + k]; } bld(n, I.x, y0 - (n === 'castle1' ? .15 : 0), I.z, I.a, s * e, 0); fxOf(n, I.x, y0, I.z, I.a, s, dt); const fa = I.a - .5, fx = I.x + sin(fa) * 3.6, fz = I.z + cos(fa) * 3.6, fy = hAt(fx, fz); addQ('pole', fx, fy, fz, P0, .8); addQ('clothq', fx + .05, fy + 4.36, fz, qY(-.5 + sin(t * .4 + I.a) * .15), .8, .8, .8, C); }
    /* who looks after it */ const [rx, ry, rz, ra] = leadAt(k), act = G.cheer && G.cheer[k] > 0; add('r_' + k, rx, ry + (act ? abs(sin(t * 8)) * .25 : 0), rz, -(G.view === k ? cam.yaw : ra), 1.5, 0, 0, C);
    /* houses and shops that gather round by themselves */ const sn = around(k), names = SIDES[k]; for (let i = 0; i < sn; i++) { const p = I.side[i], n = names[i], y = hAt(p.x, p.z), s = SIDEK * (SZ[n] || 1), an = i === sn - 1 && G.an['s' + k]; let e = 1; if (an) { an.t += dt; e = clamp((an.t - 1) * 1.8, .05, 1); if (an.t > 1.8) delete G.an['s' + k]; } bld(n, p.x, y, p.z, p.a, s * e); fxOf(n, p.x, y, p.z, p.a, s, dt * .4); if (LT.glow > .3) soft(p.x + sin(p.a) * 1.1, y + .7, p.z + cos(p.a) * 1.1, 1.8, [1, .7, .35], .18 * LT.glow); }
    I.plots.forEach((p, i) => { if (!used.includes(i) && i < min(plotsOf(k), L.length + 2)) bld('plot', p.x, hAt(p.x, p.z), p.z, p.a, 1, 0, C); }); for (const h of L) drawHabit(h, C, near, dt);
    /* folk about */ const m = near ? min(M ? 18 : 12, 5 + L.length + lv * 2) : 4, R = RING(k); for (let i = 0; i < m; i++) { const d = i % 2 ? 1 : -1, b = t * (M ? .045 : .085) * d * (1 + (i % 3) * .2) + i * 1.7 + I.a, r = R - .45 + (i % 3) * .45, X = I.x + sin(b) * r, Z = I.z + cos(b) * r, pet = i % 9 === 5 ? (i % 2 ? 'dog' : 'cat') : 0; (pet ? (...q) => add(pet, ...q) : (...q) => folk(i * 5 + KO.indexOf(k) * 3, ...q))(X, hAt(X, Z), Z, -(b + d * PI / 2), pet ? .65 : .82, 7.5, i * 2, pet ? ONE : CLOTH[(i * 3 + KO.indexOf(k)) % 10]); }
  }
  carts(dt);
}
const SIDES = Object.fromEntries(Object.entries(SIDE).map(([k, v]) => [k, v.split(' ')])), SIDEK = .74;
/* the height of the road between an island and the castle, r steps from the middle of the town */
const roadY = (a, r, x, z) => { const b = (r - BRC) / BRL + .5; return b > 0 && b < 1 ? max(hAt(x, z), BRY + brY(b)) : hAt(x, z); }, BRY = .72;
function bridgeOf(k) {
  const I = ISL[k], g = G.br && G.br.k === k ? min(1, G.br.t / 1.6) : 1, a = I.a, t = frameT, q = KS.indexOf(k); add('bridge', sin(a) * BRC, BRY - (1 - g) * 5.5, cos(a) * BRC, -a, 1); if (g < 1) { if (RND() < .5) puff(sin(a) * BRC + rr(-5, 5), .4, cos(a) * BRC + rr(-5, 5), .8, [.9, .97, 1], 1, { vy: 1, a: .6 }); return; }
  /* somebody is usually crossing */ const o = hash(q, 3) * 40; for (let i = 0; i < 3; i++) { const u = ((t * .62 + o + i * 23) % 70) / 70, out = u < .5, w = out ? u * 2 : 2 - u * 2, R = 12 + w * 40, s = (out ? 1 : -1) * .42, X = sin(a) * R + cos(a) * s, Z = cos(a) * R - sin(a) * s, y = roadY(a, R, X, Z), yw = -(out ? a : a + PI), f = out ? .8 : -.8; folk(i * 3 + q, X, y, Z, yw, .82, 7.5, i, CLOTH[(i * 4 + q) % 10]); if (i === 1) add('cartw', X + sin(a) * f, y, Z + cos(a) * f, yw, 1); }
}
/* a load of white stone rolls from the habit's building to the castle */
function sendCart(h) { const k = h.k, I = ISL[k], [x, , z] = plotPos(h), P = []; if (k === 'main') { const b = Math.round(atan2(x, z) / (PI / 3)) * PI / 3; P.push([x, z], [sin(b) * 12, cos(b) * 12], [sin(b) * 6.5, cos(b) * 6.5]); } else { const b = atan2(x - I.x, z - I.z), e = I.a + PI, d = wr_(e - b); P.push([x, z]); for (let i = 0; i <= 5; i++) P.push([I.x + sin(b + d * i / 5) * 5.6, I.z + cos(b + d * i / 5) * 5.6]); P.push([sin(I.a) * 40, cos(I.a) * 40], [sin(I.a) * 24, cos(I.a) * 24], [sin(I.a) * 6.5, cos(I.a) * 6.5]); } let L = 0; const S_ = [0]; for (let i = 1; i < P.length; i++) S_.push(L += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); (G.carts = G.carts || []).push({ P, S: S_, L, d: 0, a: I.a, v: max(3.4, L / 9), y: null }); }
function carts(dt) { for (const c of G.carts || []) { c.d += dt * c.v; let i = 1; while (i < c.S.length - 1 && c.S[i] < c.d) i++; const u = clamp((c.d - c.S[i - 1]) / (c.S[i] - c.S[i - 1])), A = c.P[i - 1], B = c.P[i], x = mix(A[0], B[0], u), z = mix(A[1], B[1], u), r = hypot(x, z), y = roadY(c.a, r, x, z), to = atan2(B[0] - A[0], B[1] - A[1]); c.f = c.f === undefined ? to : c.f + wr_(to - c.f) * min(1, dt * 5); add('scart', x, y, z, -c.f, 1.15); const X = x + sin(c.f) * 1.15, Z = z + cos(c.f) * 1.15; folk(12, X, max(y, roadY(c.a, hypot(X, Z), X, Z)), Z, -c.f, .82, 8, 0, CLOTH[2]); if (c.d >= c.L) { c.x = 1; const h = hAt(0, 0); cloud(x, h + .6, z, 7, .35, [.95, .93, .88], 1.6); pop('+1 stone', 0, h + 7, 0); sfx1('thud', .1); G.cbump = .6; if (c.up) { G.holdLv = undefined; G.cup = .01; sfx('build'); if (window.HOLD) castleCard(); else setTimeout(castleCard, 2600); } } } if (G.carts) G.carts = G.carts.filter(c => !c.x); }
/* ---- the castle: every load of stone goes here ---- */
const FLAGY = [0, 6.1, 7.35, 10.2, 10.2, 10.2, 10.2, 10.2];
function castle(dt) {
  const y = hAt(0, 0), t = frameT, lv = G.holdLv !== undefined ? min(G.holdLv, castleLv()) : castleLv(), a = 0; if (G.cup) { G.cup += dt; if (G.cup > 2.4) G.cup = 0; } G.cbump = max(0, (G.cbump || 0) - dt); const nz = G.cup ? clamp((G.cup - 1.1) * 1.1, .12, 1) : 1, bump = 1 + .025 * sin(G.cbump * 20) * G.cbump;
  const [n, s] = CPART[min(3, lv)], core = lv < 4 ? nz : 1, K = s * core * bump * (lv > 5 ? 1.1 : 1); bld(n, 0, y - (n === 'castle1' ? .25 : 0), n === 'watch' ? -.6 : 0, a, K); if (lv < 4 && lv && LT.glow > .3) soft(0, y + 2, 4, 3, [1, .7, .35], .2 * LT.glow);
  if (lv > 3) add('cwall', 0, y - .1, 0, 0, 1, 0, 0, ONE, 1, lv === 4 ? nz : 1); if (lv > 4) add('chall', 0, y, 0, 0, 1, 0, 0, ONE, 1, lv === 5 ? nz : 1); if (lv > 5) add('chigh', 0, y, 0, 0, 1, 0, 0, ONE, 1, lv === 6 ? nz : 1); if (lv > 6) { add('cgold', 0, y, 0, 0, 1, 0, 0, ONE, 1, lv === 7 ? nz : 1); if (nz === 1) for (const [X, Z] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) soft(X, y + 11.2, Z, .5 + .1 * sin(t * 2 + X), [1, .9, .5], .5); }
  if (G.cup && G.cup < 1.6 && RND() < .8) puff(rr(-6, 6), y + rr(0, 5), rr(-6, 6), .8, [.92, .9, .84], 1.1, { vy: .8, a: .7 });
  if (lv && core === 1) { const F = FX[n]; addQ('clothq', F.flag[0] * K, y + F.flag[1] * K + .55, F.flag[2] * K, qY(-.4 + sin(t * .5) * .1), .6, .6, .6, kc('main')); if (dt && RND() < dt * 1.3) puff(F.smoke[0] * K, y + F.smoke[1] * K, F.smoke[2] * K, .24, [.9, .9, .92], 3, { vy: .8, vx: .2, a: .32 }); }
  if (S.ch && lv < 4) { const X = sin(.9) * 7.4, Z = cos(.9) * 7.4, Y = hAt(X, Z); bld('bonfire', X, Y, Z, 0, 1); fire(X, Y + .3, Z, .9); }
  /* a banner and a gold star for every hundred days */ for (let i = 0; i < min(12, stars()); i++) { const b = (i + .5) / 12 * 6.283, X = sin(b) * 12.4, Z = cos(b) * 12.4, y1 = hAt(X, Z); add('banner', X, y1, Z, -b, 1); soft(X, y1 + 2.5, Z, .22, [1, .85, .35], 1.5); }
}
/* ---- things the player has placed ---- */
const GOLDT = [.86, .62, .14], WALLY = /^(w2|fence|hedge)/;
function drawDeco(o, ghost, bad) {
  const { x, z, r } = o, y = hAt(x, z), D = DC[o.k], s = D[3] * (ghost ? 1 + .03 * sin(frameT * 6) : 1); if (!ghost && !seen(x, y, z, 4)) return;
  if (/^(sheep|cow|cat|dog)$/.test(o.k)) { const q = hash(x * 20 | 0, z * 20 | 0) * 9, u = ghost ? 0 : 1, b = floor(frameT / 9 + q), f = (frameT / 9 + q) % 1, p = i => [x + (hash(i, x * 20 | 0) - .5) * 1.5 * u, z + (hash(i, z * 20 | 0) - .5) * 1.5 * u], A = p(b), B = p(b + 1), w = clamp(f * 2.5), X = mix(A[0], B[0], w), Z = mix(A[1], B[1], w); add(o.k, X, hAt(X, Z), Z, ghost ? -r : -atan2(B[0] - A[0], B[1] - A[1]), s, 6, 0, ONE, w < 1 && u ? .8 : 0); }
  else if (/^gold|^gfount/.test(o.k)) add(o.k, x, y, z, -r, s, 0, 0, GOLDT, 2.7); else add(o.k, x, y, z, -r, s, 0, 0, bad ? [.8, .15, .1] : ONE, bad ? 2.5 : 1);
  if (ghost) { addQ('ringq', x, y + .08, z, P0, D[2] + .25, 1, D[2] + .25, bad ? [1, .25, .2] : [.6, 1, .55]); return; }
  fxOf(o.k, x, y, z, r, s, 0); if (/lamp|light/.test(o.k)) soft(x, y + (o.k === 'lampS' ? 1.5 : o.k === 'light' ? 4.6 : 1), z, o.k === 'light' ? 3 : 1.3, [1, .8, .45], .1 + .35 * LT.glow); if (o.k === 'lstring' && LT.glow > .2) for (let i = -1; i < 2; i++) soft(x + cos(r) * i * .55, y + 1.1, z - sin(r) * i * .55, .55, [1, .8, .5], .4 * LT.glow);
}
/* is there room? */
function room(k, x, z, not) {
  const c = cellOf(x, z), R = DC[k][2]; if (c < 0 || LAND[c] !== 2 || WOOD[c] && WOOD[c] !== 4) return 0; const [i, d] = nearI(x, z), I = ISL[i]; if (!open_(i) || d > I.r - 1) return 0;
  if (i === 'main' ? d < 10 + R * .4 : d < 3.2 + R * .6) return 0; for (const p of I.plots) if (hypot(p.x - x, p.z - z) < 2.15 + R * .6) return 0; for (let q = around(i) - 1; q >= 0; q--) if (hypot(I.side[q].x - x, I.side[q].z - z) < 1.35 + R * .7) return 0; { const [lx, , lz] = leadAt(i); if (hypot(lx - x, lz - z) < .4 + R) return 0; }
  for (const o of S.deco) if (o !== not && hypot(o.x - x, o.z - z) < (WALLY.test(o.k) && WALLY.test(k) ? .42 : (DC[o.k][2] + R) * .85)) return 0; return 1;
}
/* ---- what comes when habits are missed. It waits out at sea, comes nearer each day, and turns away if the habit is done. ---- */
function dangersAt(dt) {
  const by = {}; for (const d of dangers()) if (!by[d.h.k] || d.miss > by[d.h.k].miss) by[d.h.k] = d;
  for (const k of KO) {
    const d = by[k], I = ISL[k]; let q = G.dg[k];
    if (d) { const n = min(3, d.miss); if (!q || q.out) q = G.dg[k] = { r: 60, a: I.a - 2.618, al: 0 }; q.kind = d.kind; q.out = 0; q.hit = d.hit; q.lv = n > 1 ? 2 : 1; const tr = { fire: k === 'main' ? [0, 21, 17.5, 3] : [0, 15.6, 12.6, 3], tide: [0, 34, 29, k === 'main' ? 25 : 20] }[d.kind] || [0, 34, 27, 2.4]; q.p = d.hit && d.kind !== 'tide' ? plotPos(d.h) : null; q.al = min(1, q.al + dt * .8); if (q.r > 50) q.r = tr[n] + (d.kind === 'fire' ? 0 : 9); q.r += (tr[n] - q.r) * min(1, dt * .8); }
    else if (q) { q.out = 1; q.r += dt * (q.kind === 'fire' ? 0 : 9); q.al -= dt * .42; if (q.al <= 0) { delete G.dg[k]; continue; } } else continue;
    let x = I.x + sin(q.a) * q.r, z = I.z + cos(q.a) * q.r; if (q.p) { x = mix(x, q.p[0], .82); z = mix(z, q.p[2], .82); } if (!seen(x, 4, z, 12)) continue; ({ cyclone, fire: bush, tide, storm })[q.kind](x, z, q.al, q, I);
  }
}
function cyclone(x, z, A, q) { const t = frameT, n = opt.calm ? 40 : 74, K = q.hit ? .8 : 1.6; for (let i = 0; i < n; i++) { const u = i / n, r = (.45 + u * u * 4.6) * K, a = -t * (5.2 - u * 3) + u * 13 + i * 2.4, w = sin(t * .9 + u * 3) * u * .9; soft(x + cos(a) * r + w, u * 10 * K + .2, z + sin(a) * r, (.55 + u * 1.25) * K, mix3([.36, .38, .46], [.66, .68, .76], sin(a) * .5 + .5).map(v => v * LT.bright), .42 * A); } if (!q.p) for (let i = 0; i < 12; i++) { const a = -t * 3 + i * .52; soft(x + cos(a) * 1.7, .4 + .3 * sin(t * 5 + i), z + sin(a) * 1.7, .8, [.9, .96, 1], .4 * A); } }
function bush(x, z, A, q, I) {
  const t = frameT, n = q.lv > 1 ? 4 : 2, dark = [.3, .27, .27]; for (let j = 0; j < n; j++) { const b = q.a + (j - (n - 1) / 2) * .2, X = q.p ? x + cos(j * 1.9) * 1.7 : I.x + sin(b) * q.r, Z = q.p ? z + sin(j * 1.9) * 1.7 : I.z + cos(b) * q.r; fire(X, hAt(X, Z), Z, (1 + .35 * (q.lv - 1)) * A * (q.p ? .7 : 1)); }
  for (let i = 0; i < 26; i++) { const u = (t * .16 + i / 26) % 1; soft(x + u * 5 + sin(i * 3) * .8, 1.4 + u * 9.5, z + cos(i * 5) * .8, .5 + u * 1.9, mix3(dark, [.62, .58, .56], u).map(v => v * LT.bright), .42 * (1 - u) * min(1, u * 6) * A); } for (let i = 0; i < 9; i++) { const u = (t * .5 + i / 9) % 1; soft(x + u * 2.4 + sin(i * 7 + t) * .7, 1 + u * 4.6, z + cos(i * 4) * .9, .06, [1, .65, .2], 1.4 * A); }
}
function tide(x, z, A, q) { const h = .5 + .225 * q.lv, b = sin(frameT * 1.2) * .22, a = q.a + PI; addQ('wave', x, -.5 + b - (1 - A) * 3.6, z, qY(a), .8, h * 1.15, .8); for (let i = 0; i < 22; i++) { const u = i / 21 * 2 - 1, f = -u * u * 2.7 + .6, X = x + cos(a) * u * 6.7 + sin(a) * f, Z = z - sin(a) * u * 6.7 + cos(a) * f; soft(X, (4 * (1 - u * u) ** .6 * h + b) * A + sin(frameT * 6 + i) * .15, Z, .55, [.95, .99, 1], .6 * A); soft(X + sin(a) * .8, .25, Z + cos(a) * .8, .7, [.95, .99, 1], .4 * A); } }
function storm(x, z, A, q) {
  const t = frameT, y = q.p ? 7 : 8.5; for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 3.6 * sqrt(i / 24); soft(x + cos(a) * r + sin(t * .5 + i) * .3, y + sin(i * 1.7) * .6 + (i % 3) * .4, z + sin(a) * r, 1.7, mix3([.2, .21, .3], [.4, .42, .52], i % 3 / 2).map(v => v * LT.bright), .6 * A); }
  for (let i = 0; i < 26; i++) { const u = (t * 1.6 + hash(i, 3)) % 1; soft(x + (hash(i, 1) - .5) * 6 + u * .6, y * (1 - u), z + (hash(i, 2) - .5) * 6, .055, [.72, .84, .98], .9 * A); }
  /* one slow bolt every few seconds, never a flicker */ const c = floor(t * .3), f = t * .3 - c; if (f < .09) { let X = x + (hash(c, 5) - .5) * 4, Z = z + (hash(c, 6) - .5) * 4; const k = sin(f / .09 * PI); for (let i = 0; i < 26; i++) { soft(X, y - i * y / 26, Z, .11 * k, [1, .97, .7], 1.6 * A); X += (hash(c * 31 + i, 7) - .5) * .5; Z += (hash(c * 17 + i, 8) - .5) * .5; } soft(x, y - .6, z, 4, [.95, .92, 1], .3 * k * A); }
}
/* ---- sky, sea and the mist over sleeping islands ---- */
const wrapA = (v, w) => (v % w + w) % w, hereI = () => G.view === 'all' || !ISL[G.view] ? ISL.main : ISL[G.view];
function air(dt) {
  const t = frameT; for (const k of KS) { const I = ISL[k], fade = G.br && G.br.k === k ? clamp(1 - G.br.t / 2.2) : S.k[k] ? 0 : 1; if (!fade || !seen(I.x, 3, I.z, 22)) continue; const c = LT.cloud.map(v => min(1, v * 1.02)); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 18.5 * sqrt((i + .5) / 46); soft(I.x + sin(a) * r + sin(t * .13 + i) * 1.2 + (1 - fade) * sin(a) * 12, 1.6 + hash(i, 4) * 2.6 + (1 - fade) * 4, I.z + cos(a) * r, 4.6, c, .6 * fade); } }
  if (LT.night < .5) for (let i = 0; i < 6; i++) { const u = t * (.1 + i * .01) + i * 1.9, d = 14 + (i % 3) * 8; add('gull', cam.at[0] * .6 + cos(u) * d, 9 + (i % 3) * 2.2, cam.at[2] * .6 + sin(u) * d, u + PI, 1.5, 7 + i, i, ONE, .5 + .5 * sin(t * .6 + i)); }
  if (cam.dist > 100 || G.mode === 'title') for (let i = 0; i < 9; i++) { const x = wrapA(hash(i, 41) * 340 + t * 1.1, 340) - 170, z = hash(i, 42) * 300 - 150; if (hypot(x, z) < 86 || hypot(x - cam.eye[0], z - cam.eye[2]) < 36) continue; for (let k = 0; k < 5; k++) soft(x + (k - 2) * 3.4, 15 + sin(k * 1.6 + i), z + cos(k * 2 + i) * 2.2, 4 + k % 3, LT.cloud, .3); }
  if (LT.night > .35) for (let i = 0; i < 30; i++) { const x = cam.at[0] + (hash(i, 1) - .5) * 30 + sin(t * .3 + i), z = cam.at[2] + (hash(i, 2) - .5) * 30 + cos(t * .27 + i), y = hAt(x, z); if (y > .3) soft(x, y + .5 + hash(i, 3) * 1.6, z, .08, [.85, 1, .45], 1.4 * max(0, sin(t * 1.7 + i * 2))); }
  /* everything done today: lanterns go up */ if (G.fullT || G.party > 0) { const n = G.party > 0 ? 46 : 22, I = hereI(); for (let i = 0; i < n; i++) { const u = (t * .035 + hash(i, 51)) % 1, a = hash(i, 52) * 6.283, r = 3 + hash(i, 53) * 11, x = I.x + sin(a) * r + sin(t * .4 + i) * .7, z = I.z + cos(a) * r, y = 1.5 + u * 17, al = min(1, u * 8) * (1 - u); soft(x, y, z, .24, [1, .72, .32], 1 + al); soft(x, y, z, .95, [1, .62, .25], .32 * al); } } if (G.party > 0) { G.party -= dt; if (dt && !opt.calm && RND() < dt * 2.2) firework(); }
  for (const p of puffs) { const k = p.t / p.l; soft(p.x, p.y, p.z, p.s * (.6 + k * 1.1), p.c.map(v => v * (.4 + .6 * LT.bright)), p.a * (1 - k) * min(1, p.t * 14 + .2)); } for (const b of bits) soft(b.x, b.y, b.z, b.s, b.c, 1.5);
}
const firework = () => { const I = hereI(), x = I.x + rr(-9, 9), z = I.z + rr(-9, 9), y = rr(9, 14), c = pick(['#ffd060', '#ff7a6a', '#8ad0ff', '#c89aff', '#9af0a0'].map(H3)); for (let i = 0; i < 44; i++) { const a = RND() * 6.283, v = rr(-1, 1), r = sqrt(1 - v * v); if (bits.length > 240) bits.shift(); bits.push({ x, y, z, vx: cos(a) * r * 5.5, vy: v * 5.5 + 2, vz: sin(a) * r * 5.5, s: .13, c, t: 1.1 }); } sfx1('fwork', .25); };
/* ---- all of it ---- */
function scene(dt) {
  for (const k in INST) INST[k].c = INST[k].c2 = 0; for (const k in QK) QK[k].c = 0; bkN = 0; sfN = 0; camCalc(); if (G.br) { G.br.t += dt; if (G.br.t > 2.4) G.br = null; } if (G.cheer) for (const k in G.cheer) G.cheer[k] -= dt;
  town(dt); const D = G.deco; for (const o of S.deco) if (!D || D.move !== o) drawDeco(o); if (D && D.g) { D.g.ok = room(D.g.k, D.g.x, D.g.z, D.move); drawDeco(D.g, 1, !D.g.ok); }
  dangersAt(dt); if (G.selT > 0) { G.selT -= dt; const h = habit(G.sel); if (h) { const [x, y, z] = plotPos(h), r = 2.7 + .1 * sin(frameT * 5); addQ('ringq', x, y + .1, z, P0, r, 1, r, kc(h.k)); } } air(dt);
}
let tp = 0, fpsT = 0, fpsN = 0, slowN = 0;
const hourNow = () => { if (opt.day) return 10.5; const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h >= 5 && h < 7 ? 6.6 + (h - 5) * .5 : h >= 7 && h < 18 ? 7.6 + (h - 7) * .88 : h >= 18 && h < 20.5 ? 17.3 + (h - 18) * 1.05 : 20.3; };
function light(h) { daylight(h); LT.bright = clamp(.35 + dot(LT.sunC, [.3, .4, .3]) * .24, .5, 1); LT.cloud = LT.hor.map((v, i) => clamp((v * .8 + LT.sunC[i] * .1) ** .4545, .3, 1)); const w = G.mode === 'play' && dangers()[0]; if (w && w.hit) { LT.sunC = LT.sunC.map(v => v * .72); LT.top = LT.top.map((v, i) => mix(v, LT.hor[i], .4)); } }
function tick_(dt) { G.tt += dt; if ((G.lt = (G.lt || 0) - dt) < 0) { G.lt = 5; light(G.mode === 'title' ? 17.9 : hourNow()); G.fullT = G.mode === 'play' && fullDay(today()); if (G.mode === 'play' && S.seen !== today()) dawn(); } dustStep(dt); for (const p of pops) { p.t += dt; if (p.t > 1.9) p.e.remove(); } pops = pops.filter(p => p.t < 1.9); camera(dt, G.snap); G.snap = 0; nearTrees(); if ((G.sv = (G.sv || 0) + dt) > 20) { G.sv = 0; save(); } }
function size() { CW = innerWidth; CH = innerHeight; const l = [1, 1.3, 1.8, 2.2][quality]; DPR = min(devicePixelRatio || 1, l); cv.width = Math.round(CW * DPR); cv.height = Math.round(CH * DPR); }
/* this is a page people leave open: draw less often when nobody has touched it for a while */
let lastTouch = 0; function frame(t) {
  requestAnimationFrame(frame); if (document.hidden) return; const idle = performance.now() - lastTouch > 25000 && G.mode === 'play' && !(G.party > 0); if (idle && t - tp < 60) return; const dt = min(.07, (t - tp) / 1000 || .016);
  if (!idle) { fpsT += t - tp; if (++fpsN >= 50) { const ms = fpsT / 50; fpsT = 0; fpsN = 0; if (opt.q < 0) { slowN = ms > 30 ? slowN + 1 : 0; if (slowN >= 2 && quality > 0) { quality--; slowN = 0; size(); } } } } tp = t; if (window.HOLD) return;
  tick_(dt); shot(dt); over(); tune = G.mode === 'title' ? 0 : G.party > 0 ? 2 : LT.night > .5 ? 1 : 0; band(LT.night > .5);
}
const shot = dt => { scene(dt); sendGround(); sendStones(); render(dt); };
/* ---- paths on the ground ---- */
function paths() {
  paintAll(c => {
    const x = wx(c), z = wz(c), [k, d] = nearI(x, z), I = ISL[k], n = (hash(c, 21) - .5) * .5; let r = 0, g = 0;
    if (k === 'main') { if (d > 10.3 + n && d < 12.1 + n) r = 235; if (d < 8.6 + n * .5) g = 255; for (const q of KS) if (S.k[q] && d > 8 && segD(x, z, [ISL[q].x, ISL[q].z], [0, 0]) < 1.05 + n * .4) r = 240; for (const p of I.plots) if (d > 11 && d < 12.8 && segD(x, z, [0, 0], [p.x, p.z]) < .62) r = 225; if (d > 16.6 + n * .5 && d < 17.6 + n * .5) r = max(r, 175); }
    else if (S.k[k]) { if (d < 3.6 + n) g = 255; else if (d < 6.5 + n && d > 4.8 + n) r = 235; if (segD(x, z, [I.x, I.z], [0, 0]) < 1 + n * .4 && d > 3) r = 240; for (const p of I.plots) if (d > 6 && d < 8.4 && segD(x, z, [I.x, I.z], [p.x, p.z]) < .62) r = 225; if (d > 11.7 + n * .5 && d < 12.5 + n * .5) r = max(r, 175); }
    paint(c, r, g, 0, woody(c));
  });
}
/* ---- fingers ---- */
function groundAt(x, y) { const [o, d] = ray(x, y); if (d[1] > -.01) return null; let t = max(0, (9 - o[1]) / d[1]); for (let k = 0; k < 700; k++) { const X = o[0] + d[0] * t, Y = o[1] + d[1] * t, Z = o[2] + d[2] * t; if (Y <= max(0, hAt(X, Z))) return [X, Z]; t += .25; } return null; }
function under(x, y) {
  const g = groundAt(x, y); if (!g) return null; const far = (X, Y, Z) => { const q = toScreen([X, Y, Z]); return q[2] ? hypot(q[0] - x, q[1] - y) : 1e9; };
  if (G.sheet === 'deco') { let b = null, bd = 1.3; for (const o of S.deco) { const d = hypot(o.x - g[0], o.z - g[1]) - DC[o.k][2] * .4; if (d < bd) { bd = d; b = o; } } return { t: 'deco', o: b, g }; }
  const [k, d] = nearI(...g), isl = d < ISL[k].r + 2 ? { t: 'isl', k } : null; if (G.view === 'all') return isl;
  let b = null, bd = clamp(CH / cam.dist * 2.3, 26, 95); for (const h of S.h) { const [X, Y, Z] = plotPos(h), e = far(X, Y + 1.2, Z); if (e < bd) { bd = e; b = { t: 'hab', id: h.id, k: h.k }; } }
  for (const q of KO) if (S.k[q]) { const n = habitsOf(q).length; ISL[q].plots.forEach((p, i) => { if (i >= min(plotsOf(q), n + 2) || S.h.some(h => h.k === q && h.p === i)) return; const e = far(p.x, hAt(p.x, p.z) + .6, p.z); if (e < bd * .8) { bd = e; b = { t: 'plot', k: q }; } }); const [X, Y, Z] = leadAt(q), e = far(X, Y + 1, Z); if (G.view === q && e < min(bd, 40)) { bd = e; b = { t: 'ruler', k: q }; } }
  return b || isl;
}
