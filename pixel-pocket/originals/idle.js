/* Pixel Pocket idle kit: shared screens for the idle games (portrait 240x400).
   A game calls IDLE.start(cfg). See the comments on cfg fields below. */
/* turns an 8x8 letter picture into a smooth 54x54 icon (16 units plus a rim): rounds the steps, adds an outline, a light top and a shaded base */
const sharp = (rows, pal, big = 1) => {
  const h = rows.length, w = rows[0].length; let G = rows.map(r => [...r].map(ch => pal[ch] || null)), W = w, H = h;
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? null : G[y][x];
  { const O = [...Array(H * 3)].map(() => Array(W * 3)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const A = at(x - 1, y - 1), B = at(x, y - 1), C = at(x + 1, y - 1), D = at(x - 1, y), E = at(x, y), F = at(x + 1, y), g = at(x - 1, y + 1), J = at(x, y + 1), I = at(x + 1, y + 1), e = Array(9).fill(E);
      if (B !== J && D !== F) { if (D === B) e[0] = D; if ((D === B && E !== C) || (B === F && E !== A)) e[1] = B; if (B === F) e[2] = F; if ((D === B && E !== g) || (D === J && E !== A)) e[3] = D; if ((B === F && E !== I) || (J === F && E !== C)) e[5] = F; if (D === J) e[6] = D; if ((D === J && E !== I) || (J === F && E !== g)) e[7] = J; if (J === F) e[8] = F; }
      for (let k = 0; k < 9; k++) O[y * 3 + (k / 3 | 0)][x * 3 + k % 3] = e[k]; } G = O; W *= 3; H *= 3; }
  if (big) { const O = [...Array(H * 2)].map(() => Array(W * 2)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const B = at(x, y - 1), D = at(x - 1, y), E = at(x, y), F = at(x + 1, y), J = at(x, y + 1), d = B !== J && D !== F; O[y * 2][x * 2] = d && D === B ? D : E; O[y * 2][x * 2 + 1] = d && B === F ? F : E; O[y * 2 + 1][x * 2] = d && D === J ? D : E; O[y * 2 + 1][x * 2 + 1] = d && J === F ? F : E; } G = O; W *= 2; H *= 2; }
  const c = document.createElement('canvas'); c.width = W + 6; c.height = H + 6; c.u = 1 / 3; const k = c.getContext('2d'), mix = ART.mix, full = q => q.length === 4 ? '#' + q[1] + q[1] + q[2] + q[2] + q[3] + q[3] : q;
  const viv = q => { const p = [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), m = (p[0] + p[1] + p[2]) / 3; return '#' + p.map(v => Math.max(0, Math.min(255, Math.round(m + (v - m) * 1.22 + 10))).toString(16).padStart(2, '0')).join(''); }, V = {}; const col = q => V[q] || (V[q] = /^#/.test(q) ? viv(full(q)) : q);
  for (let y = -3; y < H + 3; y++) for (let x = -3; x < W + 3; x++) { const E = at(x, y); let q; if (!E) { let near = 0; for (let b = -2; b <= 2 && !near; b++) for (let a = -2; a <= 2; a++) if (a * a + b * b <= (big ? 5 : 2) && at(x + a, y + b)) { near = 1; break; } if (!near) continue; q = '#1a1a2a'; } else { q = col(E); if (q[0] === '#' && q.length === 7) { const z = big ? 3 : 2, up = at(x, y - 1), u3 = at(x, y - z), lf = at(x - 1, y), dn = at(x, y + 1), d3 = at(x, y + z); if (!u3) q = mix(q, '#ffffff', .42); else if (up !== E || lf !== E) q = mix(q, '#ffffff', .2); else if (!d3) q = mix(q, '#20104a', .3); else if (dn !== E) q = mix(q, '#20104a', .16); } } k.fillStyle = q; k.fillRect(x + 3, y + 3, 1, 1); }
  return c; };
PP.sprite = (rows, pal, sc = 1) => sharp(rows, pal, sc > 1 ? 1 : 0);
{ const t = PP.tint, f = PP.flip; PP.tint = (a, c) => Object.assign(t(a, c), { u: a.u }); PP.flip = a => Object.assign(f(a), { u: a.u }); }
const IDLE = (() => {
  const I = {}; const W = 240, H = 400;
  const TOP = 26, SCENE_H = 164, TAB_Y = TOP + SCENE_H, PANEL_Y = TAB_Y + 17, PANEL_H = H - PANEL_Y;
  I.W = W; I.H = H; I.TOP = TOP; I.SCENE_H = SCENE_H; I.PANEL_Y = PANEL_Y; I.PANEL_H = PANEL_H;
  let cfg, S, tab = 0, scroll = {}, drag = null, modal = null, toasts = [], buyN = 1, saveT = 0;
  const MILES = [10, 25, 50, 100, 150, 200, 300, 400, 500, 750, 1000];
  I.S = () => S;
  const deflt = () => ({ c: 0, tot: 0, life: 0, g: {}, u: {}, goal: 0, pp: 0, last: Date.now(), t: 0, taps: 0, resets: 0, x: JSON.parse(JSON.stringify(cfg.state || {})) });
  /* ---------- economy ---------- */
  I.owned = id => S.g[id] || 0;
  I.has = id => !!S.u[id];
  I.gen = id => cfg.gens.find(g => g.id === id);
  I.cost = (g, n = 1) => { const o = I.owned(g.id), r = g.grow || 1.15; return g.cost * Math.pow(r, o) * (Math.pow(r, n) - 1) / (r - 1) * (cfg.costMult ? cfg.costMult(g, S) : 1); };
  I.maxBuy = g => { let n = 0; while (n < 1000 && I.cost(g, n + 1) <= S.c) n++; return n; };
  I.mile = g => { let m = 1; for (const t of MILES) if (I.owned(g.id) >= t) m *= 2; return m; };
  I.nextMile = g => MILES.find(t => t > I.owned(g.id));
  I.genMult = g => { let m = I.mile(g); for (const u of cfg.ups) if (S.u[u.id] && u.gen === g.id) m *= u.x || 2; if (cfg.genMult) m *= cfg.genMult(g, S); return m; };
  I.allMult = () => { let m = 1 + S.pp * ((cfg.pres && cfg.pres.per) || .1); for (const u of cfg.ups) if (S.u[u.id] && u.all) m *= u.all; if (cfg.mult) m *= cfg.mult(S); return m; };
  I.genRate = g => (g.rate || 0) * I.owned(g.id) * I.genMult(g) * I.allMult();
  I.rate = () => cfg.gens.reduce((a, g) => a + I.genRate(g), 0);
  I.tapValue = () => { let v = cfg.tap ? cfg.tap(S) : 1; for (const u of cfg.ups) if (S.u[u.id] && u.tap) v *= u.tap; let pct = 0; for (const u of cfg.ups) if (S.u[u.id] && u.tapPct) pct += u.tapPct; return (v + I.rate() * pct) * (cfg.tapAll === false ? 1 : I.allMult()); };
  I.earn = (v, x, y) => { S.c += v; S.tot += v; S.life += v; if (x !== undefined) P_float('+' + PP.fmt(v), x, y, cfg.color || '#ffd23f'); };
  const P_float = (s, x, y, c) => PP.floatText(s, x, y, c);
  I.spend = v => { if (S.c < v) return false; S.c -= v; return true; };
  I.toast = (t, c) => { toasts.push({ t, c: c || '#fff', life: 3 }); };
  I.close = () => { modal = null; }; // used by tests and cover shots
  I.modal = (title, lines, btns) => { modal = { title, lines, btns: btns || [{ t: 'OK' }] }; };
  I.save = () => { S.last = Date.now(); PP.save(cfg.key, S); };
  I.icon = (spr, x, y) => { if (spr) PP.x.drawImage(spr, x, y); };
  /* ---------- lists ---------- */
  /* rows: [{icon, title, sub, sub2, btn, dis, act, hi}]  drawn in the panel below an optional header height */
  const fit = (t, x, y, c, max) => { const w = String(t).length * 6; if (w <= max) PP.text(t, x, y, { c }); else { const g = PP.x; g.save(); g.translate(x, 0); g.scale(max / w, 1); PP.text(t, 0, y, { c }); g.restore(); } };
  I.list = (key, rows, top = 0, rowH = 32) => {
    const y0 = PANEL_Y + top, h = PANEL_H - top, total = rows.length * rowH, max = Math.max(0, total - h + 4);
    scroll[key] = PP.clamp(scroll[key] || 0, 0, max);
    /* first, so that even the quickest tap counts */ if (PP.ptr.hit && PP.inRect(PP.ptr, 0, y0, W, h)) drag = { key, y: PP.ptr.y, s: scroll[key], moved: false };
    lastKey = key; const g = PP.x; g.save(); g.beginPath(); g.rect(0, y0, W, h); g.clip();
    rows.forEach((r, i) => {
      const y = y0 + 2 + i * rowH - scroll[key]; if (y > H || y + rowH < y0) return;
      ART.panel(3, y, W - 6, rowH - 4, r.locked ? '#c4c8dc' : r.hi ? '#ffe88a' : (cfg.rowColor || '#fff4dc'));
      if (r.icon) { PP.box(6, y + 3, 24, 23, cfg.iconBg || '#ffd89a', '#1a1a2a', 'rgba(255,255,255,.6)'); const iw = r.icon.u ? r.icon.width * r.icon.u - 2 : r.icon.width, ih = r.icon.u ? r.icon.height * r.icon.u - 2 : r.icon.height; I.icon(r.icon, 6 + (24 - iw) / 2, y + 3 + (23 - ih) / 2); }
      const tx = r.icon ? 34 : 8;
      const mw = (r.btn ? W - 10 - (r.bw || 62) : W - 6) - tx; fit(r.title, tx, y + 3, '#1a1a2a', mw);
      if (r.sub) fit(r.sub, tx, y + 11.6, '#6b5536', mw);
      if (r.bar !== undefined) { ART.bar(tx, y + 20.6, 50, 5, r.bar, r.barc || '#5ac84a'); }
      if (r.sub2) fit(r.sub2, tx + (r.bar !== undefined ? 54 : 0), y + 19.6, r.sub2c || '#3f7a35', mw - (r.bar !== undefined ? 54 : 0));
      if (r.btn) {
        const bw = r.bw || 62, bx = W - 6 - bw - 2, by = y + 4, bh = rowH - 11;
        const press = PP.ptr.down && PP.inRect(PP.ptr, bx, by, bw, bh) && !(drag && drag.moved);
        { const f = r.dis ? '#a8aec8' : (r.btnc || '#ffc92b'), d = press ? 1.4 : 0; PP.rect(bx - 1, by - 1 + d, bw + 2, bh + 3.4 - d, '#1a1a2a'); PP.rect(bx, by + bh - 1, bw, 2.4, ART.mix(f, '#301050', .35)); PP.rect(bx, by + d, bw, bh - 1, f); PP.rect(bx, by + d, bw, 1.6, ART.mix(f, '#ffffff', .6)); }
        const ls = String(r.btn).split('\n');
        ls.forEach((l, j) => PP.text(l, bx + bw / 2, by + (press ? 1 : 0) + bh / 2 - ls.length * 4.5 + 1 + j * 9, { a: 'c', c: r.dis ? '#5a6080' : '#1a1a2a' }));
        if (PP.ptr.up && !(drag && drag.moved) && PP.inRect(PP.ptr, bx, by, bw, bh) && drag && drag.key === key) { if (r.dis) PP.sfx('tick'); else { r.act && r.act(); } }
      } else if (r.act && PP.ptr.up && !(drag && drag.moved) && PP.inRect(PP.ptr, 3, y, W - 6, rowH - 3) && drag && drag.key === key) r.act();
    });
    g.restore();
    if (max > 0) { const sh = h * h / (total + 4); PP.rect(W - 3, y0 + (h - sh) * (scroll[key] / max), 2, sh, 'rgba(0,0,0,.35)'); }
    if (drag && drag.key === key && PP.ptr.down) { const dy = PP.ptr.y - drag.y; if (Math.abs(dy) > 4) drag.moved = true; if (drag.moved) scroll[key] = drag.s - dy; }
  };
  addEventListener('wheel', e => { const k = curKey(); if (k && !modal) scroll[k] = (scroll[k] || 0) + e.deltaY * .3; }, { passive: true });
  let lastKey = null; const curKey = () => lastKey;
  /* ---------- standard tabs ---------- */
  const tabBuild = () => {
    PP.rect(0, PANEL_Y, W, 14, '#24285c'); PP.rect(0, PANEL_Y + 13, W, 1, '#1a1a2a');
    if (PP.button('BUY ' + (buyN === 0 ? 'MAX' : 'X' + buyN), 3, PANEL_Y + 1, 58, 12, { fill: '#9fd3ff', hover: '#c3e4ff', dark: '#5fa8e0' })) buyN = buyN === 1 ? 10 : buyN === 10 ? 0 : 1;
    PP.text(PP.fmt(I.rate()) + ' ' + (cfg.unit || '/SEC'), W - 6, PANEL_Y + 4, { a: 'r', c: '#ffd23f' });
    const rows = [];
    let lockShown = false;
    cfg.gens.forEach((g, i) => {
      const vis = i === 0 || I.owned(g.id) || I.owned(cfg.gens[i - 1].id) || S.tot >= g.cost * .5;
      if (!vis) { if (!lockShown) { rows.push({ title: '???', sub: 'Keep building to unlock', locked: true }); lockShown = true; } return; }
      if (g.need && !g.need(S)) { rows.push({ icon: g.icon, title: g.name, sub: g.needText || 'Locked', locked: true }); return; }
      const n = buyN === 0 ? Math.max(1, I.maxBuy(g)) : buyN, c = I.cost(g, n), nm = I.nextMile(g);
      rows.push({ icon: g.icon, title: g.name + '  ' + I.owned(g.id), sub: g.rate ? '+' + PP.fmt(g.rate * I.genMult(g) * I.allMult()) + ' ' + (cfg.unit || '/s') + ' each' + (g.desc ? ' - ' + g.desc : '') : (g.desc || ''), sub2: nm ? 'x2 at ' + nm : 'MAX', bar: nm ? I.owned(g.id) / nm : 1,
        btn: (n > 1 ? 'X' + n + ' ' : '') + PP.fmt(c), dis: S.c < c, act: () => { if (I.spend(c)) { const had = I.owned(g.id); S.g[g.id] = had + n; PP.sfx('coin'); if (cfg.onBuy) cfg.onBuy(g, n, S); if (MILES.some(m => m > had && m <= had + n)) I.toast(g.name + ' output x2!', '#ffd23f'); } } });
    });
    I.list('build', rows, 15);
  };
  const tabUps = () => {
    const av = cfg.ups.filter(u => !S.u[u.id] && (!u.req || u.req(S))).sort((a, b) => a.cost - b.cost).slice(0, 12);
    const rows = av.map(u => ({ icon: u.icon || (u.gen && I.gen(u.gen).icon) || cfg.upIcon, title: u.name, sub: u.desc, btn: PP.fmt(u.cost), dis: S.c < u.cost, act: () => { if (I.spend(u.cost)) { S.u[u.id] = 1; PP.sfx('power'); I.toast(u.name + '!', '#9fe870'); if (u.on) u.on(S); } } }));
    if (!rows.length) rows.push({ title: 'No upgrades right now', sub: 'Build more to unlock some.' });
    const done = Object.keys(S.u).length; PP.rect(0, PANEL_Y, W, 14, '#24285c'); PP.rect(0, PANEL_Y + 13, W, 1, '#1a1a2a'); PP.text('UPGRADES OWNED: ' + done, 6, PANEL_Y + 4, { c: '#ffd23f' });
    I.list('ups', rows, 15);
  };
  const tabGoals = () => {
    const goals = cfg.goals || []; const rows = [];
    PP.rect(0, PANEL_Y, W, 14, '#24285c'); PP.rect(0, PANEL_Y + 13, W, 1, '#1a1a2a'); PP.text('GOALS DONE: ' + S.goal + '/' + goals.length, 6, PANEL_Y + 4, { c: '#ffd23f' });
    for (let i = S.goal; i < Math.min(goals.length, S.goal + 4); i++) {
      const gl = goals[i], ok = i === S.goal && gl.test(S), rw = typeof gl.r === 'function' ? gl.r(S) : gl.r;
      rows.push({ icon: cfg.goalIcon, title: gl.t, sub: 'Reward: ' + (gl.rt || PP.fmt(rw) + ' ' + cfg.cur), hi: ok, btn: i === S.goal ? (ok ? 'CLAIM' : '...') : '', dis: !ok, act: () => { if (i === S.goal && gl.test(S)) { if (gl.give) gl.give(S); else I.earn(rw); S.goal++; PP.sfx('win'); I.toast('Goal complete!', '#9fe870'); } } });
    }
    if (S.goal >= goals.length) rows.push({ title: 'All goals done!', sub: 'You are a true master.' });
    I.list('goals', rows, 15);
  };
  const tabMore = () => {
    const pr = cfg.pres, rows = [];
    if (pr) {
      const gain = pr.gain(S);
      rows.push({ icon: pr.icon, title: pr.name, sub: 'Have ' + S.pp + ' ' + pr.cur + ': +' + Math.round(S.pp * (pr.per || .1) * 100) + '% to all', sub2: gain > 0 ? 'Reset now for +' + gain + ' ' + pr.cur : pr.lock || 'Earn ' + PP.fmt(pr.min) + ' this run to unlock', btn: gain > 0 ? pr.btn : 'LOCKED', dis: gain <= 0, bw: 70,
        act: () => I.modal(pr.name + '?', ['You will start over with', 'nothing built, but you gain', gain + ' ' + pr.cur + ' (+' + Math.round(gain * (pr.per || .1) * 100) + '% to all).'], [{ t: 'YES', f: () => { const keep = { pp: S.pp + gain, life: S.life, resets: S.resets + 1, t: S.t, taps: S.taps, goal: S.goal }; const x = cfg.keepX ? cfg.keepX(S) : {}; S = Object.assign(deflt(), keep); Object.assign(S.x, x); PP.sfx('win'); PP.shake(4); if (cfg.onReset) cfg.onReset(S); I.save(); } }, { t: 'NO' }]) });
    }
    rows.push({ title: 'Sound: ' + (PP.muted ? 'OFF' : 'ON'), sub: 'Press M to switch', btn: PP.muted ? 'TURN ON' : 'TURN OFF', act: () => PP.toggleMute() });
    rows.push({ title: 'Earned in total', sub: PP.fmt(S.life) + ' ' + cfg.cur });
    rows.push({ title: 'Time played', sub: Math.floor(S.t / 3600) + 'h ' + Math.floor(S.t / 60 % 60) + 'm  - ' + S.taps + ' taps' });
    rows.push({ title: 'Start over', sub: 'Wipe this save for good', btn: 'RESET', btnc: '#ff8a7a', act: () => I.modal('Wipe your save?', ['Everything will be lost,', 'including ' + (pr ? pr.cur : 'progress') + '.'], [{ t: 'WIPE', f: () => { S = deflt(); if (cfg.onReset) cfg.onReset(S); I.save(); } }, { t: 'KEEP' }]) });
    I.list('more', rows, 0);
  };
  /* ---------- main ---------- */
  I.start = (c) => {
    cfg = c; I.cfg = c; const G = ART.start(W, H, c.bg || '#1b120c'), di = G.drawImage.bind(G); G.drawImage = (a, ...p) => a.u && p.length === 2 ? di(a, p[0] - 1, p[1] - 1, a.width * a.u, a.height * a.u) : di(a, ...p);
    S = PP.load(c.key, deflt()); S.x = Object.assign(JSON.parse(JSON.stringify(c.state || {})), S.x || {});
    const tabs = [{ n: c.buildName || 'BUILD', f: tabBuild }, { n: 'UPGRADE', f: tabUps }].concat(c.tabs || []).concat([{ n: 'GOALS', f: tabGoals }, { n: 'MORE', f: tabMore }]);
    I.tabs = tabs;
    if (c.init) c.init(S);
    const away = Math.min((Date.now() - S.last) / 1000, (c.offlineCap || 8) * 3600);
    if (away > 60 && I.rate() > 0 && (!c.offline || c.offline(S, away) > 0)) { const v = c.offline ? c.offline(S, away) : I.rate() * away * (c.offlinePct || 1); /* paid straight away, so closing the page can't lose it */ I.earn(v); setTimeout(() => I.modal('Welcome back!', ['While you were away for', Math.floor(away / 3600) + 'h ' + Math.floor(away / 60 % 60) + 'm, you earned', PP.fmt(v) + ' ' + c.cur + '.'], [{ t: 'COLLECT', f: () => PP.sfx('coin') }]), 50); }
    else if (!S.tot && c.intro) setTimeout(() => I.modal(c.title, c.intro, [{ t: "LET'S GO" }]), 50);
    if (c.away && away > 60) c.away(S, away); if (away > 60) I.save();
    addEventListener('pagehide', I.save); document.addEventListener('visibilitychange', () => { if (document.hidden) I.save(); });
    PP.loop(dt => {
      if (modal) { return; }
      S.t += dt; const r = I.rate(); if (r && c.autoEarn !== false) I.earn(r * dt);
      if (c.update) c.update(dt, S);
      saveT += dt; if (saveT > 5) { saveT = 0; I.save(); }
      toasts.forEach(t => t.life -= dt); toasts = toasts.filter(t => t.life > 0);
    }, () => {
      const g = PP.x; ART.pace(); g.imageSmoothingEnabled = false; const live = PP.ptr.hit; if (modal) PP.ptr.hit = false; /* nothing behind a pop-up can be pressed */
      /* scene */
      g.save(); g.beginPath(); g.rect(0, TOP, W, SCENE_H); g.clip(); g.translate(0, TOP);
      c.scene(g, W, SCENE_H, S);
      g.restore();
      if (!modal && PP.ptr.hit && PP.inRect(PP.ptr, 0, TOP, W, SCENE_H)) { S.taps++; c.tapScene(PP.ptr.x, PP.ptr.y - TOP, S); }
      /* top bar */
      { const f = c.barColor || '#a85a2e'; PP.rect(0, 0, W, TOP, '#1a1a2a'); PP.rect(0, 0, W, TOP - 1.4, f); PP.rect(0, 0, W, 2, ART.mix(f, '#ffffff', .45)); PP.rect(0, TOP - 5, W, 3.6, ART.mix(f, '#1a1040', .3)); }
      if (c.curIcon) g.drawImage(c.curIcon, 5, 5);
      PP.text(PP.fmt(S.c), 26, 2, { s: 2, c: c.color || '#ffd23f', sh: '#1a1a2a' });
      PP.text(PP.fmt(I.rate()) + ' ' + (c.rateLabel || c.cur + ' / sec'), 26, 18, { c: '#ffffff' });
      if (PP.button(PP.muted ? '×' : '♪', W - 20, 5, 16, 15, { fill: '#ffe8b8' })) PP.toggleMute();
      if (c.topExtra) c.topExtra(g, S);
      /* toasts */
      toasts.slice(-2).forEach((t, i) => { const w = PP.tw(t.t) + 10, y = TOP + SCENE_H - 16 - i * 14; g.globalAlpha = Math.min(1, t.life * 2); ART.panel((W - w) / 2, y, w, 12, '#24285c'); PP.text(t.t, W / 2, y + 3, { a: 'c', c: t.c }); g.globalAlpha = 1; });
      PP.drawParts();
      /* tabs */
      PP.rect(0, TAB_Y, W, H - TAB_Y, c.panelColor || '#7a5230');
      const tw = W / tabs.length;
      tabs.forEach((t, i) => {
        const x = Math.round(i * tw), on = i === tab, badge = t.badge ? t.badge(S) : (t.n === 'UPGRADE' ? cfg.ups.some(u => !S.u[u.id] && (!u.req || u.req(S)) && S.c >= u.cost) : t.n === 'GOALS' ? (cfg.goals && cfg.goals[S.goal] && cfg.goals[S.goal].test(S)) : false);
        PP.rect(x, TAB_Y + (on ? 0 : 2), Math.round(tw), 17 - (on ? 0 : 2), '#1a1a2a'); PP.rect(x + 1, TAB_Y + (on ? 1 : 3), Math.round(tw) - 2, 16 - (on ? 0 : 3), on ? (c.panelColor || '#b8743c') : '#3a4088'); PP.rect(x + 1, TAB_Y + (on ? 1 : 3), Math.round(tw) - 2, 1.4, on ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.25)');
        PP.text(t.n.slice(0, Math.floor((tw - 4) / 6)), x + tw / 2, TAB_Y + 5, { a: 'c', c: on ? '#ffffff' : '#c8d0ff', sh: on ? '#1a1a2a' : null });
        if (badge) { ART.puff(x + tw - 5, TAB_Y + 4 + Math.sin(PP.time * 6) * .8, 3.4, '#1a1a2a'); ART.puff(x + tw - 5, TAB_Y + 4 + Math.sin(PP.time * 6) * .8, 2.4, '#ff4a5a'); }
        if (!modal && PP.tapped(x, TAB_Y, tw, 16)) { tab = i; PP.sfx('click'); }
      });
      if (!modal) tabs[tab].f(); else { const h = PP.ptr.hit, u = PP.ptr.up, d = PP.ptr.down; PP.ptr.hit = PP.ptr.up = PP.ptr.down = false; tabs[tab].f(); PP.ptr.hit = h; PP.ptr.up = u; PP.ptr.down = d; }
      /* modal */
      PP.ptr.hit = live;
      if (modal) {
        PP.rect(0, 0, W, H, 'rgba(22,24,72,.55)');
        const lines = modal.lines.flatMap(l => PP.wrap(l, 190)), h = 50 + lines.length * 10, y = (H - h) / 2;
        ART.panel(16, y, W - 32, h, '#fff4dc'); PP.rect(17, y + 1, W - 34, 16, '#24285c');
        PP.text(modal.title, W / 2, y + 5, { a: 'c', c: '#ffd23f' });
        lines.forEach((l, i) => PP.text(l, W / 2, y + 24 + i * 10, { a: 'c', c: '#1a1a2a' }));
        const bw = 70, n = modal.btns.length, bx0 = W / 2 - (n * bw + (n - 1) * 8) / 2;
        modal.btns.forEach((b, i) => { if (PP.button(b.t, bx0 + i * (bw + 8), y + h - 22, bw, 16)) { const m = modal; modal = null; drag = null; if (b.f) b.f(); } });
      }
      if (PP.ptr.up) drag = null;
    });
  };
  return I;
})();
