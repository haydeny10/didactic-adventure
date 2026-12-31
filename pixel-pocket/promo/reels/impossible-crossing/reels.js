/* the six Impossible Crossing reels. Every run is really played in the game: t0 is the moment on the clock, routes come from routes.json */
const c_ = (a, b, t, s) => [a, b, t, s];
/* a loss: level, clock, how long until the bonk, seconds shown after it */
const lose = (n, t0, td, after, o = {}) => { const sp = o.sp || 1, from = o.from || 0; return { n, t0, from, spd: sp, d: (td - from) / sp + after, want: 'lose', ...o }; };
const win_ = (n, after, o = {}) => { const w = RT.win[n], sp = o.sp || 1, from = o.from || 0; return { n, from, spd: sp, d: (w.t - from) / sp + after, want: 'win', ...o }; };
const END = (n, ask, o = {}) => ({ n, stand: [480, 325], wide: 1, nostamp: 1, d: 3, end: 1, ask, run() { player.dead = 1e9; }, ...o });
/* stand still until the cat wakes, wait a moment, then run for the nearest safe place */
const flee = t => { const cat = hazards.find(h => h.t === 'c'); if (t < .03) SH.w = 0; if (cat.state === 'chase' && !SH.w) { SH.w = t; say('catmeow'); const T = clk0 + t; SH.tg = [...lv.pockets.map(r => () => pocketRect(r, clk0 + simT)), ...lv.checks.map(r => () => r), () => lv.start].map(g => { const r = g(); return [Math.hypot(r[0] + r[2] / 2 - SH.stand[0], r[1] + r[3] / 2 - SH.stand[1]), g]; }).sort((a, b) => a[0] - b[0])[0][1]; } if (!SH.w || t <= SH.w + .4) return [0, 0]; const r = SH.tg(), dx = r[0] + r[2] / 2 - player.x, dy = r[1] + r[3] / 2 - player.y, d = Math.hypot(dx, dy); return d < 5 ? [0, 0] : [dx / d, dy / d]; };
const slow = (a, b, k) => () => tau > a && tau < b ? k : 1;
/* seconds of film for a run that slows down */
const len_ = (T, from, bits) => T - from + bits.reduce((q, [a, b, k]) => q + (b - a) / k - (b - a), 0);
const near = (n, t0, td, o = {}) => { const a = td - .55, from = o.from ?? Math.max(0, td - 2); return { n, t0, from, spd: () => tau > a && tau < td + .02 ? .4 : 1, d: len_(td, from, [[a, td, .4]]) + 1.05, want: 'lose', stamp: 'SO CLOSE!', z: () => 1.5 + .5 * ez(cl((tau - a) / .5)), ...o }; };
const roast = (n, t0, td, line, o = {}) => ({ ...lose(n, t0, td, 2.35, { from: Math.max(0, td - 1.15), bk: .8, z: 1.5, ...o }), gone: .45, over(t) { if (D_) bubble(line, t - D_.f - .45); } });
const trail = () => { const P = SH.P, m = Math.min(P.length - 1, Math.max(0, tau) / .048); X2.save(); X2.lineJoin = X2.lineCap = 'round'; for (const [w, c] of [[17, '#1d1020'], [10, '#ffd45a']]) { X2.beginPath(); for (let i = 0; i <= m; i++) X2.lineTo(...scr(...P[i])); X2.lineWidth = w; X2.strokeStyle = c; X2.globalAlpha = .85; X2.stroke(); } X2.restore(); };
const tries = [[8.15, 2.18, 1], [26.15, 1.51, 2], [14.95, 2.16, 5, 1], [29.55, 1.51, 9, .8], [11.55, 2.11, 14, 1.4], [22.75, 1.51, 19, .9], [18.35, 3.17, 26, 1.9]];
/* real losses on level 1: the moment on the clock, and how long until the bonk */
const L1 = [[18.95, 3.17], [6.55, 3.02], [19.15, 2.78]];
const REEL = {
  /* 1. can you beat level 1 */
  levels: { col: '#ffc845', song: 'boss', shots: [
    lose(1, L1[0][0], L1[0][1], .75, { from: Math.max(0, L1[0][1] - 2.1), z: 1.55, caps: [c_(0, 4, 'Can you beat|*level 1*?', 140)] }),
    lose(1, L1[1][0], L1[1][1], .6, { from: Math.max(0, L1[1][1] - 1.2), z: 1.6, caps: [c_(0, 1.2, 'Again!', 140), c_(1.2, 3, 'Nope.', 160)] }),
    lose(1, L1[2][0], L1[2][1], .6, { from: Math.max(0, L1[2][1] - 1.1), z: 1.65, caps: [c_(0, 1.1, 'AGAIN!', 150), c_(1.1, 3, '*Still* nope.', 140)] }),
    win_(1, .8, { from: 1.3, stars: 1, z: 1.55, caps: [c_(0, 2.6, 'Come on...', 130), c_(2.6, 4, '*YES!*', 170)] }),
    lose(30, 10.75, 2.88, .8, { z: 1.4, caps: [c_(0, 1.9, 'That was|the *easy* one', 130), c_(1.9, 4, '*Level 30*', 160)] }),
    lose(30, 54.35, 2.83, .5, { from: 1.75, z: 1.55, caps: [c_(0, 2, '*Good luck*', 150)] }),
    END(30, 'Can you|finish it?')] },
  /* 2. how many tries */
  tries: { col: '#ff8a5c', song: 'racing', shots: [
    ...tries.map(([t0, td, n, from], i) => lose(28, t0, td, i ? .5 : .7, { from, tries: n, z: 1.5, caps: i ? [c_(0, 9, `Try *${n}*`, 170)] : [c_(0, 1.95, 'Is this the|*hardest*|game ever?', 140), c_(1.95, 9, 'Try *1*', 170)] })),
    win_(28, 1.05, { sp: 1.3, tries: 34, z: 1.4, caps: [c_(0, 9, 'Try *34*', 170)] }),
    END(28, 'Can you|finish it?', { sub: 'Get on the leaderboard' })] },
  /* 3. the sleeping cat */
  cat: { col: '#ffa24a', song: 'spooky', shots: [
    { n: 1, t0: 0, stand: [659.5, 111.1], drive: flee, d: 6.1, z: t => t < 1.9 ? 1.75 : 1.75 - .45 * ez(cl((t - 1.9) / .6)), caps: [c_(0, 1.5, 'Can you get|past the *cat*?', 136), c_(1.5, 1.95, 'Shhh...', 130), c_(1.98, 2.9, '*Too late!*', 140), c_(2.9, 4.5, '*RUN!*', 170), c_(4.75, 6.1, 'Phew. *Safe.*')] },
    { n: 8, t0: 9.6, stand: [389.5, 109.9], from: 1.2, drive: flee, d: 4.3, z: 1.3, want: 'lose', stamp: 'CAUGHT!', caps: [c_(0, 1.4, 'Level 8.|*Worse.*', 130), c_(1.4, 2.5, 'Go go go!'), c_(2.5, 3.35, 'The *gate* is shut!'), c_(3.42, 4.3, 'Oh dear.')] },
    { n: 30, P: null, t0: 9.9, wait: .2, from: 0, wide: 1, stand: [480, 325], d: 2.7, nostamp: 1, run() { player.dead = 1e9; }, caps: [c_(0, 2.7, 'Level 30|has *three*', 136)], over(t) { cats_().forEach((h, i) => { const k = popq(t - .5 - i * .3); if (k <= 0) return; const [x, y] = scr(h.x, h.y); X2.lineWidth = 12; X2.strokeStyle = '#1d1020'; X2.beginPath(); X2.arc(x, y, 62 * k, 0, 7); X2.stroke(); X2.lineWidth = 7; X2.strokeStyle = '#ffd45a'; X2.stroke(); }); } },
    END(8, 'Can you|outrun him?', { endsnd: 'catmeow' })] },
  /* 4. level 30, one go, no bonks */
  perfect: { col: '#ffd45a', song: 'finalboss', shots: [
    { n: 30, stand: [480, 325], wide: t => 1 - .25 * ez(cl(t / 2.1)), z: 1.1, d: 2.1, nostamp: 1, run() { player.dead = 1e9; }, caps: [c_(0, 2.1, 'Can *anyone*|finish this?', 140)] },
    win_(30, .9, { wait: .36, stars: 3, z: 1.45, caps: [c_(0, 1.6, 'The *last* level', 130), c_(1.9, 3.3, '*One* go', 140), c_(4.4, 5.7, "Don't blink", 130)] }),
    win_(30, .7, { sp: 2.2, wide: 1, nohud: 1, nostamp: 1, under: trail, caps: [c_(0, 4.4, 'It *can*|be done', 136)] }),
    END(30, 'Can you|finish it?')] },
  /* 5. the cat's remarks */
  roast: { col: '#8fd0ff', song: 'circus', shots: [
    roast(13, 4.65, 1.46, 'Ten points for enthusiasm. Zero for steering.', { caps: [c_(0, 3.5, 'The hardest game|*laughs* at you', 130)] }),
    roast(9, 6.05, 2.45, 'That gadget sends its regards. And a receipt.', { caps: [c_(0, 3.5, 'Every')] }),
    roast(19, 11.45, 2.11, "Have you tried... not doing that? Asking for a friend.", { caps: [c_(0, 3.5, 'Single')] }),
    roast(24, 10.65, 2.9, 'The vacuums are doing a victory lap. Can you blame them?', { caps: [c_(0, 3.5, 'Time')] }),
    { ...win_(20, 2.6, { from: 2.7, nostamp: 0, stars: 1 }), nostamp: 1, caps: [c_(0, 1.3, 'And if you win?')], over(t) { if (W_) { W_.f ??= t; bubble('Cleared! I never doubted you. (I doubted you constantly.)', t - W_.f - .3); } } },
    END(19, 'Make him|eat his hat')] },
  /* 6. so close */
  close: { col: '#8ef0b0', song: 'pirates', shots: [
    near(12, 24.05, 2.76, { from: .6, caps: [c_(0, 2.9, 'Can you|*finish it*?', 150)] }),
    near(10, 9.65, 4.06, { from: 2.1, caps: [c_(0, 2.6, 'So close...', 130)] }),
    near(2, 11.85, 4.61, { from: 2.7, caps: [c_(0, 2.6, 'One *step* away', 130)] }),
    near(3, 48.45, 4.75, { from: 2.9, stamp: 'NOOO!', caps: [c_(0, 2.5, 'This is *brutal*', 130)] }),
    win_(3, 1.1, { from: 2.6, stars: 1, z: 1.4, caps: [c_(0, 2.2, '*Please*', 150)] }),
    END(3, 'Think you|can do it?')] },
};
