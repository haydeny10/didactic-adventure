/* Spell Duel - an original Pixel Pocket card battler */
const W = 320, H = 200;
PP.screen(W, H, '#2a1e44');
const g = PP.x, K = '#140e22';
const EL = { F: { c: '#ff6a3a', c2: '#ffd23f', n: 'FIRE' }, I: { c: '#4ab0ff', c2: '#c8f0ff', n: 'ICE' }, N: { c: '#4ac05a', c2: '#c8f08a', n: 'NATURE' }, S: { c: '#a87aff', c2: '#ffe08a', n: 'STORM' } };
const CARDS = {
  firebolt: { n: 'FIRE BOLT', e: 'F', c: 1, d: 'DEAL 6', f: s => hit(s, 6) },
  fireball: { n: 'FIRE BALL', e: 'F', c: 2, d: 'DEAL 13', f: s => hit(s, 13) },
  ember: { n: 'EMBER', e: 'F', c: 0, d: 'DEAL 3 BURN 2', f: s => { hit(s, 3); s.foe.burn += 2; } },
  inferno: { n: 'INFERNO', e: 'F', c: 3, d: 'DEAL 10 BURN 5', f: s => { hit(s, 10); s.foe.burn += 5; } },
  flare: { n: 'FLARE', e: 'F', c: 1, d: 'DEAL 4 X BURN', f: s => hit(s, 4 + s.foe.burn * 2), x: 'DEAL 4 +2 PER BURN' },
  shield: { n: 'FROST GUARD', e: 'I', c: 1, d: 'BLOCK 6', f: s => block(s, 6) },
  icewall: { n: 'ICE WALL', e: 'I', c: 2, d: 'BLOCK 14', f: s => block(s, 14) },
  icicle: { n: 'ICICLE', e: 'I', c: 1, d: 'DEAL 5 BLOCK 4', f: s => { hit(s, 5); block(s, 4); } },
  freeze: { n: 'DEEP FREEZE', e: 'I', c: 2, d: 'FOE SKIPS TURN', f: s => { s.foe.frozen = 1; }, ex: 1 },
  mirror: { n: 'ICE MIRROR', e: 'I', c: 1, d: 'BLOCK = FOE ATK', f: s => { const it = s.foe.intent; block(s, it.a === 'atk' ? it.v * (it.n || 1) : 3); } },
  heal: { n: 'HEAL', e: 'N', c: 1, d: 'HEAL 6', f: s => healMe(s, 6), ex: 1 },
  thorns: { n: 'THORNS', e: 'N', c: 1, d: 'POISON 4', f: s => { s.foe.poison += 4; fx(s, 'N'); } },
  vines: { n: 'VINES', e: 'N', c: 2, d: 'POISON 3 BLOCK 7', f: s => { s.foe.poison += 3; block(s, 7); } },
  bloom: { n: 'BLOOM', e: 'N', c: 2, d: 'HEAL 12', f: s => healMe(s, 12), ex: 1 },
  spores: { n: 'SPORES', e: 'N', c: 0, d: 'DOUBLE POISON', f: s => { s.foe.poison *= 2; fx(s, 'N'); }, ex: 1 },
  zap: { n: 'ZAP', e: 'S', c: 1, d: 'DEAL 3 TWICE', f: s => { hit(s, 3); hit(s, 3); } },
  chain: { n: 'CHAIN BOLT', e: 'S', c: 2, d: 'DEAL 4 X3', f: s => { hit(s, 4); hit(s, 4); hit(s, 4); } },
  insight: { n: 'INSIGHT', e: 'S', c: 0, d: 'DRAW 2', f: s => drawCards(s, 2) },
  surge: { n: 'SURGE', e: 'S', c: 0, d: '+2 MANA', f: s => { s.mana += 2; }, ex: 1 },
  tempest: { n: 'TEMPEST', e: 'S', c: 3, d: 'DEAL 2 PER CARD', f: s => hit(s, 2 * (s.deck.length + s.disc.length + s.hand.length + 1)), x: '2 X CARDS OWNED' } };
const FOES = [
  { n: 'SLIME MAGE', hp: 28, c: '#5ad06a', p: [['atk', 5], ['atk', 7], ['blk', 5]] },
  { n: 'GOBLIN SHAMAN', hp: 36, c: '#8ab04a', p: [['atk', 6], ['buf', 2], ['atk', 4, 2]] },
  { n: 'FROST WITCH', hp: 44, c: '#8ad8ff', p: [['blk', 8], ['atk', 9], ['atk', 5, 2]] },
  { n: 'MUSHROOM SAGE', hp: 50, c: '#d07a5a', p: [['psn', 4], ['atk', 8], ['blk', 7], ['atk', 10]] },
  { n: 'STORM IMP', hp: 52, c: '#a87aff', p: [['atk', 3, 4], ['buf', 2], ['atk', 12]] },
  { n: 'BONE MAGE', hp: 62, c: '#e8e0c8', p: [['atk', 11], ['heal', 8], ['atk', 7, 2], ['blk', 10]] },
  { n: 'CRYSTAL GOLEM', hp: 80, c: '#8affd0', p: [['blk', 16], ['atk', 16], ['buf', 3], ['atk', 9, 2]] },
  { n: 'DRAGON SORCERER', hp: 100, c: '#ff5a5a', p: [['atk', 12], ['psn', 5], ['atk', 6, 3], ['buf', 3], ['blk', 14], ['atk', 20]] }];
const STARTER = ['firebolt', 'firebolt', 'firebolt', 'firebolt', 'shield', 'shield', 'shield', 'shield', 'zap', 'heal'];
let save = PP.load('spell-duel', { wins: 0, best: 0 });
let state = 'menu', run = null, s = null, choice = [], anim = [], msg = '', msgT = 0, hover = -1, busy = 0, view = null;
function newRun() { run = { hp: 60, max: 60, deck: STARTER.slice(), stage: 0 }; startDuel(); }
function startDuel() { const F = FOES[run.stage]; s = { foe: { ...F, hp: F.hp, max: F.hp, blk: 0, str: 0, burn: 0, poison: 0, frozen: 0, step: 0, shake: 0 }, me: { blk: 0, poison: 0, shake: 0 }, deck: PP.shuffle(run.deck.slice()), hand: [], disc: [], ex: [], mana: 3, turn: 0 }; nextIntent(); startTurn(); state = 'duel'; }
function nextIntent() { const f = s.foe, p = f.p[f.step % f.p.length]; f.intent = { a: p[0], v: p[1] + (p[0] === 'atk' ? f.str : 0), n: p[2] || 1 }; f.step++; }
function drawCards(st, n) { for (let i = 0; i < n; i++) { if (!st.deck.length) { st.deck = PP.shuffle(st.disc); st.disc = []; } if (!st.deck.length || st.hand.length >= 7) return; st.hand.push(st.deck.pop()); } }
function startTurn() { s.turn++; s.mana = 3; s.me.blk = 0; if (s.me.poison > 0) { dmgMe(s.me.poison, true); s.me.poison--; } drawCards(s, 5); if (run.hp <= 0) lose(); }
function fx(st, e, big) { anim.push({ t: 0, e, big, kind: 'bolt' }); }
function hit(st, v) { const f = st.foe; const a = Math.min(f.blk, v); f.blk -= a; f.hp -= v - a; f.shake = .2; PP.floatText('-' + (v - a), 250, 60, '#fff'); fx(st, 'F'); PP.burst(250, 90, 6, ['#fff', '#ffd23f', '#ff6a3a'], 60, .4, 0); PP.sfx('hit'); }
function block(st, v) { st.me.blk += v; PP.floatText('+' + v + ' BLOCK', 70, 70, '#8ae0ff'); PP.sfx('power'); }
function healMe(st, v) { run.hp = Math.min(run.max, run.hp + v); PP.floatText('+' + v, 70, 60, '#8ad06a'); PP.sfx('coin'); PP.burst(70, 100, 10, ['#8ad06a', '#fff'], 40, .6, -40); }
function dmgMe(v, pierce) { const a = pierce ? 0 : Math.min(s.me.blk, v); s.me.blk -= a; run.hp -= v - a; s.me.shake = .25; if (v - a > 0) { PP.floatText('-' + (v - a), 70, 60, '#ff7a7a'); PP.shake(3); PP.sfx('hit'); } else PP.sfx('tick'); }
function play(i) { const id = s.hand[i], C = CARDS[id]; if (C.c > s.mana) { msg = 'NOT ENOUGH MANA'; msgT = 1; PP.sfx('lose'); return; } s.mana -= C.c; s.hand.splice(i, 1); C.f(s); (C.ex ? s.ex : s.disc).push(id); if (s.foe.hp <= 0) win(); }
function endTurn() { s.disc.push(...s.hand); s.hand = []; const f = s.foe; if (f.burn > 0) { f.hp -= f.burn; PP.floatText('BURN -' + f.burn, 250, 50, '#ff8a3a'); f.burn = Math.max(0, f.burn - 1); } if (f.poison > 0) { f.hp -= f.poison; PP.floatText('POISON -' + f.poison, 250, 40, '#8ad06a'); f.poison--; } if (f.hp <= 0) return win(); f.blk = 0;
  if (f.frozen) { f.frozen = 0; PP.floatText('FROZEN!', 250, 60, '#8ae0ff'); } else { const it = f.intent; if (it.a === 'atk') for (let k = 0; k < it.n; k++) dmgMe(it.v); else if (it.a === 'blk') f.blk += it.v; else if (it.a === 'buf') { f.str += it.v; PP.floatText('POWER UP', 250, 60, '#ffd23f'); } else if (it.a === 'psn') { s.me.poison += it.v; PP.floatText('POISONED', 70, 60, '#8ad06a'); } else if (it.a === 'heal') { f.hp = Math.min(f.max, f.hp + it.v); PP.floatText('+' + it.v, 250, 60, '#8ad06a'); } }
  if (run.hp <= 0) return lose(); nextIntent(); startTurn(); }
function win() { PP.sfx('win'); PP.burst(250, 90, 30, [s.foe.c, '#fff', '#ffd23f'], 100, .9, 60); run.stage++; if (run.stage >= FOES.length) { state = 'victory'; save.wins++; save.best = FOES.length; PP.save('spell-duel', save); return; } save.best = Math.max(save.best, run.stage); PP.save('spell-duel', save); const pool = Object.keys(CARDS).filter(k => !['firebolt', 'shield'].includes(k)); choice = []; while (choice.length < 3) { const k = PP.pick(pool); if (!choice.includes(k)) choice.push(k); } state = 'reward'; }
function lose() { state = 'lost'; PP.sfx('lose'); }
function cardRect(i, n) { const w = 46, gap = n > 1 ? Math.min(3, (W - 16 - n * w) / (n - 1)) : 0, tot = n * w + (n - 1) * gap, x0 = (W - tot) / 2; return { x: x0 + i * (w + gap), y: 138, w, h: 60 }; }
const MUS_G = PP.genSong('spell-duel', true);
function update(dt) { PP.playSong(MUS_G); if (msgT > 0) msgT -= dt; anim.forEach(a => a.t += dt); anim = anim.filter(a => a.t < .35); if (s) { s.foe.shake = Math.max(0, s.foe.shake - dt); s.me.shake = Math.max(0, s.me.shake - dt); }
  if (state === 'menu') { if (PP.tapped(110, 110, 100, 22)) { newRun(); PP.sfx('click'); } return; }
  if (state === 'lost' || state === 'victory') { if (PP.tapped(110, 160, 100, 20)) { state = 'menu'; PP.sfx('click'); } return; }
  if (state === 'reward') { choice.forEach((k, i) => { if (PP.tapped(52 + i * 74, 56, 66, 86)) { run.deck.push(k); afterReward(); PP.sfx('coin'); } }); if (PP.tapped(130, 156, 60, 16)) afterReward(); return; }
  if (state === 'camp') { if (PP.tapped(40, 70, 110, 60)) { run.hp = Math.min(run.max, run.hp + Math.round(run.max * .4)); PP.sfx('coin'); startDuel(); } if (PP.tapped(170, 70, 110, 60)) { state = 'remove'; PP.sfx('click'); } return; }
  if (state === 'remove') { const n = run.deck.length; run.deck.forEach((k, i) => { const x = 8 + (i % 8) * 38, y = 30 + Math.floor(i / 8) * 40; if (PP.tapped(x, y, 36, 38) && n > 5) { run.deck.splice(i, 1); PP.sfx('boom'); startDuel(); } }); if (PP.tapped(130, 180, 60, 16)) startDuel(); return; }
  if (state === 'deck') { if (PP.tapped(130, 180, 60, 16) || PP.hit('Escape')) state = 'duel'; return; }
  /* duel */ hover = -1; s.hand.forEach((id, i) => { const r = cardRect(i, s.hand.length); if (PP.inRect(PP.ptr.x, PP.ptr.y, r.x, r.y, r.w, r.h)) hover = i; });
  for (let i = s.hand.length - 1; i >= 0; i--) { const r = cardRect(i, s.hand.length); if (PP.tapped(r.x, r.y, r.w, r.h)) { play(i); return; } }
  for (let k = 1; k <= 7; k++) if (PP.hit('' + k) && s.hand[k - 1]) { play(k - 1); return; }
  if (PP.tapped(266, 124, 50, 12) || PP.hit('e', 'Enter')) { endTurn(); PP.sfx('click'); } if (PP.tapped(4, 124, 40, 12)) { state = 'deck'; PP.sfx('click'); } }
function afterReward() { if (run.stage === 3 || run.stage === 6) state = 'camp'; else startDuel(); }
function drawIcon(e, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); const E = EL[e]; g.fillStyle = E.c; if (e === 'F') { g.beginPath(); g.moveTo(0, -7); g.quadraticCurveTo(6, -1, 4, 5); g.lineTo(-4, 5); g.quadraticCurveTo(-6, -1, 0, -7); g.fill(); g.fillStyle = E.c2; g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(3, 1, 2, 5); g.lineTo(-2, 5); g.quadraticCurveTo(-3, 1, 0, -2); g.fill(); } else if (e === 'I') { for (let a = 0; a < 3; a++) { g.save(); g.rotate(a * Math.PI / 3); g.fillRect(-1, -7, 2, 14); g.fillRect(-3, -6, 6, 1); g.fillRect(-3, 5, 6, 1); g.restore(); } g.fillStyle = E.c2; g.fillRect(-1, -1, 2, 2); } else if (e === 'N') { g.beginPath(); g.ellipse(0, 0, 4, 7, .6, 0, 7); g.fill(); g.strokeStyle = E.c2; g.beginPath(); g.moveTo(-4, 5); g.lineTo(3, -4); g.stroke(); } else { g.beginPath(); g.moveTo(2, -7); g.lineTo(-4, 1); g.lineTo(0, 1); g.lineTo(-2, 7); g.lineTo(4, -1); g.lineTo(0, -1); g.fill(); } g.restore(); }
function drawCard(id, x, y, w, h, dim, big) { const C = CARDS[id], E = EL[C.e]; PP.rect(x + 1, y + 2, w, h, '#0008'); PP.box(x, y, w, h, dim ? '#3a3448' : E.c, K, '#ffffff55'); PP.rect(x + 3, y + 13, w - 6, h - 16, dim ? '#2a2438' : '#f4ecd8');
  g.fillStyle = K; g.beginPath(); g.arc(x + 7, y + 7, 5, 0, 7); g.fill(); PP.text('' + C.c, x + 7, y + 4, { a: 'c', c: '#4ae0ff' }); drawIcon(C.e, x + w - 9, y + 7, .7);
  let yy = y + 16; C.n.split(' ').forEach(t => { PP.text(t, x + w / 2, yy, { a: 'c', c: dim ? '#8a84a0' : K }); yy += 8; }); if (big) { drawIcon(C.e, x + w / 2, yy + 10, 1.4); yy += 22; } yy += 3;
  PP.wrap(C.x || C.d, w - 6).slice(0, 3).forEach((l, i) => PP.text(l, x + w / 2, yy + i * 8, { a: 'c', c: dim ? '#6a6478' : '#5a4a6a' })); if (C.ex) PP.text('ONCE', x + 14, y + 4, { c: dim ? '#8a84a0' : '#fff' }); }
function drawWizard(x, y, col, face, sc, sh) { g.save(); g.translate(x + (sh ? Math.sin(PP.time * 60) * 2 : 0), y); g.scale(face * sc, sc); const bob = Math.sin(PP.time * 2) * 1.5; g.fillStyle = K; g.beginPath(); g.moveTo(-12, 20); g.lineTo(12, 20); g.lineTo(7, -6 + bob); g.lineTo(-7, -6 + bob); g.fill(); g.fillStyle = col; g.beginPath(); g.moveTo(-11, 19); g.lineTo(11, 19); g.lineTo(6, -5 + bob); g.lineTo(-6, -5 + bob); g.fill(); g.fillStyle = '#00000033'; g.fillRect(-1, -4 + bob, 3, 23);
  g.fillStyle = '#ffcf9a'; g.fillRect(-5, -14 + bob, 10, 9); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-5, -6 + bob); g.lineTo(5, -6 + bob); g.lineTo(0, 6 + bob); g.fill(); g.fillStyle = K; g.fillRect(1, -11 + bob, 2, 2); g.fillStyle = col; g.beginPath(); g.moveTo(-9, -13 + bob); g.lineTo(9, -13 + bob); g.lineTo(2, -32 + bob); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(-1, -22 + bob, 2, 2);
  g.fillStyle = '#7a5a3a'; g.fillRect(10, -16 + bob, 2, 34); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(11, -18 + bob, 3, 0, 7); g.fill(); g.fillStyle = '#ffd23f44'; g.beginPath(); g.arc(11, -18 + bob, 6 + Math.sin(PP.time * 5), 0, 7); g.fill(); g.restore(); }
function intentText(it) { return it.a === 'atk' ? 'ATTACK ' + it.v + (it.n > 1 ? ' X' + it.n : '') : it.a === 'blk' ? 'BLOCK ' + it.v : it.a === 'buf' ? 'POWER UP' : it.a === 'psn' ? 'POISON ' + it.v : 'HEAL ' + it.v; }
function bar(x, y, w, v, m, col) { PP.rect(x, y, w, 6, K); PP.rect(x + 1, y + 1, (w - 2) * Math.max(0, v) / m, 4, col); PP.text(Math.max(0, v) + '/' + m, x + w / 2, y - 8, { a: 'c', c: '#fff' }); }
function bg() { g.fillStyle = '#2a1e44'; g.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { g.fillStyle = '#ffffff' + (i % 3 ? '22' : '44'); g.fillRect((i * 67) % W, (i * 31) % 110, 1, 1); } g.fillStyle = '#3a2a5a'; g.fillRect(0, 108, W, 92); g.fillStyle = '#4a3a6a'; for (let x = 0; x < W; x += 20) g.fillRect(x, 108, 18, 2); g.fillStyle = '#ffd23f22'; g.beginPath(); g.ellipse(70, 108, 30, 5, 0, 0, 7); g.ellipse(250, 108, 30, 5, 0, 0, 7); g.fill(); }
function draw() { bg();
  if (state === 'menu') { drawWizard(60, 84, '#4a6ae0', 1, 1.6); drawWizard(260, 84, '#d04a4a', -1, 1.6); PP.text('SPELL', W / 2, 26, { a: 'c', s: 4, c: '#ffd23f', sh: K }); PP.text('DUEL', W / 2, 58, { a: 'c', s: 4, c: '#c8a0ff', sh: K }); PP.button('NEW RUN', 110, 110, 100, 22, { fill: '#ffd23f' }); PP.text('BEST: ' + save.best + '/8 WIZARDS   CHAMPION X' + save.wins, W / 2, 140, { a: 'c', c: '#c8b8e8' }); ['firebolt', 'shield', 'thorns', 'zap'].forEach((k, i) => drawCard(k, 62 + i * 50, 150 + (i % 2) * 4, 46, 60, false)); return; }
  if (state === 'reward') { PP.text('VICTORY! PICK A NEW SPELL', W / 2, 20, { a: 'c', s: 1.5, c: '#ffd23f' }); PP.text('NEXT: ' + FOES[run.stage].n, W / 2, 36, { a: 'c', c: '#c8b8e8' }); choice.forEach((k, i) => drawCard(k, 52 + i * 74, 50, 66, 96, false, true)); PP.button('SKIP', 130, 156, 60, 16); PP.text('DECK ' + run.deck.length + ' CARDS   HP ' + run.hp + '/' + run.max, W / 2, 180, { a: 'c', c: '#fff' }); return; }
  if (state === 'camp') { PP.text('CAMPFIRE', W / 2, 20, { a: 'c', s: 2, c: '#ffb04a' }); const fl = Math.sin(PP.time * 10); g.fillStyle = '#ff8a3a'; g.beginPath(); g.moveTo(160, 40 + fl); g.lineTo(168, 58); g.lineTo(152, 58); g.fill(); PP.box(40, 70, 110, 60, '#3a5a3a', K); PP.text('REST', 95, 84, { a: 'c', s: 2, c: '#c8f08a' }); PP.text('HEAL 40% HP', 95, 108, { a: 'c', c: '#fff' }); PP.box(170, 70, 110, 60, '#5a3a3a', K); PP.text('FORGET', 225, 84, { a: 'c', s: 2, c: '#ffb0a0' }); PP.text('REMOVE A CARD', 225, 108, { a: 'c', c: '#fff' }); PP.text('HP ' + run.hp + '/' + run.max, W / 2, 150, { a: 'c', c: '#fff' }); return; }
  if (state === 'remove' || state === 'deck') { g.fillStyle = '#140e22ee'; g.fillRect(0, 0, W, H); const list = state === 'remove' ? run.deck : [...s.deck, ...s.hand, ...s.disc].sort(); PP.text(state === 'remove' ? 'TAP A CARD TO REMOVE IT' : 'YOUR DECK (' + list.length + ')', W / 2, 10, { a: 'c', s: 1.5, c: '#fff' }); list.forEach((k, i) => { const x = 8 + (i % 8) * 38, y = 30 + Math.floor(i / 8) * 40; const C = CARDS[k]; PP.box(x, y, 36, 38, EL[C.e].c, K); drawIcon(C.e, x + 18, y + 14, 1); PP.text(C.n.split(' ')[0].slice(0, 6), x + 18, y + 27, { a: 'c', c: K }); PP.text('' + C.c, x + 3, y + 3, { c: '#fff' }); }); PP.button(state === 'remove' ? 'SKIP' : 'BACK', 130, 180, 60, 16); return; }
  /* duel */ const f = s.foe; drawWizard(70, 82, '#4a6ae0', 1, 1.5, s.me.shake > 0); drawWizard(250, 82, f.c, -1, f.n === 'DRAGON SORCERER' || f.n === 'CRYSTAL GOLEM' ? 1.9 : 1.5, f.shake > 0);
  anim.forEach(a => { const p = a.t / .35, x = 80 + (240 - 80) * p, y = 64 - Math.sin(p * Math.PI) * 20; g.fillStyle = EL[a.e].c; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); });
  bar(30, 112, 80, run.hp, run.max, '#5ad06a'); const ms = []; if (s.me.blk) ms.push('BLOCK ' + s.me.blk); if (s.me.poison) ms.push('POISON ' + s.me.poison); if (ms.length) PP.text(ms.join(' '), 70, 122, { a: 'c', c: s.me.blk ? '#8ae0ff' : '#8ad06a' });
  bar(210, 112, 80, f.hp, f.max, '#ff5a5a'); PP.text(f.n, 250, 4, { a: 'c', c: '#fff' }); const st = []; if (f.blk) st.push(['BLOCK ' + f.blk, '#8ae0ff']); if (f.burn) st.push(['BURN ' + f.burn, '#ff8a3a']); if (f.poison) st.push(['POISON ' + f.poison, '#8ad06a']); if (f.str) st.push(['POWER +' + f.str, '#ffd23f']); let sx = 250 - PP.tw(st.map(t => t[0]).join(' ')) / 2; st.forEach(t => { PP.text(t[0], sx, 31, { c: t[1] }); sx += PP.tw(t[0] + ' '); });
  const it = f.intent; PP.box(206, 14, 88, 14, f.frozen ? '#4a8ad0' : '#00000066', it.a === 'atk' ? '#ff7a7a' : '#8ae0ff'); PP.text(f.frozen ? 'FROZEN' : intentText(it), 250, 18, { a: 'c', c: it.a === 'atk' ? '#ffb0b0' : '#c8f0ff' });
  PP.text('DUEL ' + (run.stage + 1) + '/8', 6, 4, { c: '#c8b8e8' }); for (let i = 0; i < 3; i++) { const on = i < s.mana, mx = 148 + i * 12, my = 114; g.fillStyle = K; g.beginPath(); g.moveTo(mx, my - 6); g.lineTo(mx + 5, my); g.lineTo(mx, my + 6); g.lineTo(mx - 5, my); g.fill(); g.fillStyle = on ? '#4ae0ff' : '#2a3a5a'; g.beginPath(); g.moveTo(mx, my - 5); g.lineTo(mx + 4, my); g.lineTo(mx, my + 5); g.lineTo(mx - 4, my); g.fill(); } if (s.mana > 3) PP.text('+' + (s.mana - 3), 184, 111, { c: '#4ae0ff' }); PP.text('MANA', 160, 124, { a: 'c', c: '#4ae0ff' });
  PP.button('END TURN', 266, 124, 50, 12, { fill: '#ffd23f' }); PP.button('DECK', 4, 124, 40, 12);
  s.hand.forEach((id, i) => { const r = cardRect(i, s.hand.length), up = hover === i ? 8 : 0; drawCard(id, r.x, r.y - up, r.w, r.h, CARDS[id].c > s.mana); });
  PP.drawParts(); if (msgT > 0) PP.text(msg, W / 2, 96, { a: 'c', c: '#ff8a8a', sh: K });
  if (state === 'lost' || state === 'victory') { g.fillStyle = '#000000cc'; g.fillRect(0, 0, W, H); PP.text(state === 'lost' ? 'DEFEATED...' : 'CHAMPION WIZARD!', W / 2, 50, { a: 'c', s: 2, c: state === 'lost' ? '#ff7a7a' : '#ffd23f', sh: K }); PP.text(state === 'lost' ? 'YOU REACHED DUEL ' + (run.stage + 1) + ' OF 8' : 'YOU BEAT ALL 8 WIZARDS!', W / 2, 90, { a: 'c', c: '#fff' }); PP.text('DECK: ' + run.deck.length + ' SPELLS', W / 2, 110, { a: 'c', c: '#c8b8e8' }); PP.button('MENU', 110, 160, 100, 20); } }
PP.loop(update, draw);
