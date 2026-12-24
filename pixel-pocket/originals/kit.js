/* Pixel Pocket kit: shared helpers for Pixel Pocket original games. */
const PP = (() => {
  const P = {};
  /* ---------- canvas ---------- */
  P.W = 320; P.H = 180;
  /* the picture is drawn three times finer than the pixel art, so things glide and turn smoothly */
  let Z = 3, slow = 0; const fine = v => Math.round(v * Z) / Z, detail = z => { Z = z; P.c.width = P.W * Z; P.c.height = P.H * Z; P.x.setTransform(Z, 0, 0, Z, 0, 0); P.x.imageSmoothingEnabled = false; };
  P.screen = (w, h, bg) => {
    P.W = w; P.H = h;
    document.body.style.cssText = 'margin:0;height:100vh;overflow:hidden;display:flex;align-items:center;justify-content:center;background:' + (bg || '#111') + ';touch-action:none;user-select:none;-webkit-user-select:none';
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.style.cssText = 'image-rendering:pixelated;image-rendering:crisp-edges;display:block;touch-action:none';
    document.body.appendChild(c);
    const fit = () => { const s = Math.min(innerWidth / w, innerHeight / h); c.style.width = Math.floor(w * s) + 'px'; c.style.height = Math.floor(h * s) + 'px'; };
    addEventListener('resize', fit); fit();
    P.c = c; P.x = c.getContext('2d'); detail(3);
    bindPointer(c);
    return P.x;
  };
  /* ---------- font (5x7) ---------- */
  const G = {
    A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],
    F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],
    K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,17,25,21,19,17,17],O:[14,17,17,17,17,17,14],
    P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
    U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],
    Z:[31,1,2,4,8,16,31],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[31,2,4,2,1,17,14],
    4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],
    ' ':[0,0,0,0,0,0,0],'.':[0,0,0,0,0,12,12],',':[0,0,0,0,12,4,8],'!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],':':[0,12,12,0,12,12,0],
    ';':[0,12,12,0,12,4,8],'-':[0,0,0,31,0,0,0],'+':[0,4,4,31,4,4,0],'/':[1,1,2,4,8,16,16],"'":[4,4,8,0,0,0,0],'"':[10,10,0,0,0,0,0],
    '(':[2,4,8,8,8,4,2],')':[8,4,2,2,2,4,8],'%':[24,25,2,4,8,19,3],'$':[4,15,20,14,5,30,4],'=':[0,0,31,0,31,0,0],'÷':[0,4,0,31,0,4,0],'<':[2,4,8,16,8,4,2],
    '>':[8,4,2,1,2,4,8],'*':[0,4,21,14,21,4,0],'#':[10,10,31,10,31,10,10],'&':[12,18,20,8,21,18,13],'_':[0,0,0,0,0,0,31],
    '♥':[0,10,31,31,14,4,0],'←':[0,4,8,31,8,4,0],'→':[0,4,2,31,2,4,0],'↑':[4,14,21,4,4,4,0],'↓':[0,4,4,4,21,14,4],
    '★':[4,4,31,14,14,27,17],'●':[0,14,31,31,31,14,0],'×':[0,17,10,4,10,17,0],'·':[0,0,0,12,12,0,0],'♪':[6,5,4,4,12,28,8],
    '^':[4,10,17,0,0,0,0],'↻':[13,19,23,16,17,17,14],'↺':[22,25,29,1,17,17,14],
    '[':[14,8,8,8,8,8,14],']':[14,2,2,2,2,2,14],'@':[14,17,23,21,23,16,14]
  };
  const fc = {};
  const glyphs = (color) => {
    if (fc[color]) return fc[color];
    const keys = Object.keys(G), cv = document.createElement('canvas'); cv.width = keys.length * 6; cv.height = 7;
    const g = cv.getContext('2d'); g.fillStyle = color; const map = {};
    keys.forEach((k, i) => { map[k] = i * 6; G[k].forEach((row, y) => { for (let x = 0; x < 5; x++) if (row & (16 >> x)) g.fillRect(i * 6 + x, y, 1, 1); }); });
    return fc[color] = { cv, map };
  };
  P.tw = (s, sc = 1) => (String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').length * 6 - 1) * sc;
  /* text(str, x, y, {c:color, s:scale, a:'l'|'c'|'r', sh:shadow color}) */
  P.text = (s, x, y, o = {}) => {
    s = String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); const sc = o.s || 1, x0 = o.a === 'c' ? x - P.tw(s, sc) / 2 : o.a === 'r' ? x - P.tw(s, sc) : x;
    /* big words get a chunky outline and a bright top half, small ones a plain shadow */
    if (s === 'LOCKED' && o.a === 'c' && sc <= 1.5) { padlock(x, y + 3.5, 1); return; }
    if (o.sh && sc >= 2) { const d = Math.max(.67, sc * .34); for (const [a, b] of [[-d, 0], [d, 0], [0, -d], [-d, d * 2.6], [d, d * 2.6], [0, d * 3], [-d, d], [d, d]]) P.text(s, x0 + a, y + b, { c: o.sh, s: sc }); }
    else if (o.sh) P.text(s, x0 + sc, y + sc, { c: o.sh, s: sc });
    const f = glyphs(o.c || '#fff'), g = P.x;
    for (let i = 0; i < s.length; i++) { const p = f.map[s[i]]; if (p === undefined) continue; g.drawImage(f.cv, p, 0, 5, 7, fine(x0 + i * 6 * sc), fine(y), 5 * sc, 7 * sc); }
    if (o.sh && sc >= 2 && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(o.c || '#fff')) { const c = lighter(o.c || '#fff'); if (c) { const h = glyphs(c); for (let i = 0; i < s.length; i++) { const p = h.map[s[i]]; if (p !== undefined) g.drawImage(h.cv, p, 0, 5, 3, fine(x0 + i * 6 * sc), fine(y), 5 * sc, 3 * sc); } } }
  };
  const lc = {}, lighter = c => { if (lc[c] !== undefined) return lc[c]; const f = c.length === 4 ? [1, 2, 3].map(i => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return lc[c] = Math.min(...f) > 235 ? '' : '#' + f.map(v => Math.round(v + (255 - v) * .42).toString(16).padStart(2, '0')).join(''); };
  /* wrap text to width (pixels at scale 1) */
  P.wrap = (s, w, sc = 1) => { const out = []; let line = ''; for (const word of String(s).split(' ')) { const t = line ? line + ' ' + word : word; if (P.tw(t, sc) > w && line) { out.push(line); line = word; } else line = t; } if (line) out.push(line); return out; };
  /* ---------- sprites ---------- */
  P.sprite = (rows, pal, sc = 1) => {
    const h = rows.length, w = Math.max(...rows.map(r => r.length)), cv = document.createElement('canvas'); cv.width = w * sc; cv.height = h * sc;
    const g = cv.getContext('2d');
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const col = pal[r[x]]; if (col) { g.fillStyle = col; g.fillRect(x * sc, y * sc, sc, sc); } } });
    return cv;
  };
  P.flip = (cv) => { const f = document.createElement('canvas'); f.width = cv.width; f.height = cv.height; const g = f.getContext('2d'); g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(cv, 0, 0); return f; };
  P.tint = (cv, color) => { const f = document.createElement('canvas'); f.width = cv.width; f.height = cv.height; const g = f.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, f.width, f.height); return f; };
  /* ---------- sound ---------- */
  let ac = null, master = null; P.muted = false;
  try { P.muted = localStorage.getItem('pp-muted') === '1'; } catch (e) {}
  const audio = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .35; master.connect(ac.destination); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
  P.toggleMute = () => { P.muted = !P.muted; try { localStorage.setItem('pp-muted', P.muted ? '1' : '0'); } catch (e) {} };
  /* tone({f:start Hz, e:end Hz, d:seconds, w:wave, v:volume, n:noise 0-1, at:delay}) */
  P.tone = (o) => {
    if (P.muted || !audio()) return; const t = ac.currentTime + (o.at || 0), d = o.d || .1, v = o.v || .3;
    const gn = ac.createGain(); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(v, t + Math.min(.01, d / 4)); gn.gain.exponentialRampToValueAtTime(.001, t + d); gn.connect(master);
    if (o.n) {
      const len = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, len, ac.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(); s.buffer = b; const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(o.f || 2000, t); if (o.e) fl.frequency.exponentialRampToValueAtTime(o.e, t + d);
      s.connect(fl); fl.connect(gn); s.start(t); s.stop(t + d);
    } else {
      const os = ac.createOscillator(); os.type = o.w || 'square'; os.frequency.setValueAtTime(o.f || 440, t); if (o.e) os.frequency.exponentialRampToValueAtTime(o.e, t + d);
      os.connect(gn); os.start(t); os.stop(t + d);
    }
  };
  const SFX = {
    coin: () => { P.tone({ f: 988, d: .06, v: .2 }); P.tone({ f: 1319, d: .18, v: .2, at: .06 }); },
    click: () => P.tone({ f: 600, e: 300, d: .05, v: .15, w: 'triangle' }),
    jump: () => P.tone({ f: 300, e: 700, d: .15, v: .2 }),
    hit: () => { P.tone({ f: 200, e: 60, d: .15, v: .3, w: 'sawtooth' }); P.tone({ n: 1, f: 3000, e: 300, d: .12, v: .2 }); },
    boom: () => P.tone({ n: 1, f: 1500, e: 60, d: .5, v: .5 }),
    power: () => [523, 659, 784, 1047].forEach((f, i) => P.tone({ f, d: .1, v: .15, at: i * .06 })),
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => P.tone({ f, d: .15, v: .18, at: i * .1, w: 'triangle' })),
    lose: () => [392, 330, 262, 196].forEach((f, i) => P.tone({ f, d: .2, v: .18, at: i * .14, w: 'triangle' })),
    shoot: () => P.tone({ f: 900, e: 200, d: .08, v: .12 }),
    pop: () => P.tone({ f: 400, e: 900, d: .07, v: .15, w: 'sine' }),
    tick: () => P.tone({ f: 1200, d: .03, v: .08, w: 'sine' }),
    engine: (p) => P.tone({ f: 60 + p * 80, d: .06, v: .05, w: 'sawtooth' }),
  };
  P.sfx = (name, arg) => { if (SFX[name]) SFX[name](arg); };
  /* ---------- input ---------- */
  const held = {}, hits = {}, ups = {}; P.keysHeld = held;
  addEventListener('keydown', e => { if (!held[e.code]) hits[e.code] = 1; held[e.code] = 1; audio(); if (e.code === 'KeyM' && !P.noMuteKey) P.toggleMute(); if (/Arrow|Space/.test(e.code)) e.preventDefault(); });
  addEventListener('keyup', e => { held[e.code] = 0; ups[e.code] = 1; });
  addEventListener('blur', () => { for (const k in held) held[k] = 0; });
  const norm = c => c === ' ' ? 'Space' : c === 'Shift' ? 'ShiftLeft' : /^[a-z]$/i.test(c) ? 'Key' + c.toUpperCase() : /^[0-9]$/.test(c) ? 'Digit' + c : c;
  const isOn = (m, v, c) => { const n = norm(c); return m[n] || m[c] || (c === 'Shift' && m.ShiftRight) || v[c] || v[n]; };
  P.down = (...k) => k.some(c => isOn(held, vheld, c));
  P.hit = (...k) => k.some(c => isOn(hits, vhits, c));
  P.released = (...k) => k.some(c => isOn(ups, {}, c));
  const L = ['ArrowLeft', 'KeyA'], R = ['ArrowRight', 'KeyD'], U = ['ArrowUp', 'KeyW'], D = ['ArrowDown', 'KeyS'];
  P.K = { L, R, U, D, A: ['Space', 'KeyZ', 'KeyJ', 'Enter'], B: ['KeyX', 'KeyK', 'ShiftLeft'] };
  P.left = () => P.down(...L); P.right = () => P.down(...R); P.up = () => P.down(...U); P.dn = () => P.down(...D);
  P.ptr = { x: -99, y: -99, down: false, hit: false, up: false, touch: false };
  /* phones start in touch mode, so the first screen already says TAP and shows touch controls */
  P.isTouch = !!(window.matchMedia && matchMedia('(pointer:coarse) and (hover:none)').matches);
  /* Touches that start in the empty space around the game:
     P.wide = 'in'    any spot works; the touch is moved into the middle of the game (hold, swipe, drag-from-anywhere games)
     P.wide = 'free'  real position, which can be outside 0..W / 0..H (aim or walk towards the finger)
     unset            ignored (board, card and tap-a-thing games)
     P.tapped() never fires for these touches, so they can't press a button by accident. */
  P.wide = '';
  const pts = {}; let own = null; /* own: the finger that drives P.ptr */
  const toGame = (e) => { const r = P.c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * P.W, y: (e.clientY - r.top) / r.height * P.H }; };
  function bindPointer(c) {
    const at = (e, q) => { const p = toGame(e); p.id = e.pointerId; if (q) { p.cx = e.clientX; p.cy = e.clientY; p.dk = q.dk; p.pd = q.pd; p.ax = q.ax; p.ay = q.ay; p.out = q.out; p.ox = q.ox; p.oy = q.oy; p.x += p.ox || 0; p.y += p.oy || 0; } return p; };
    addEventListener('pointerdown', e => {
      const touch = e.pointerType !== 'mouse', on = e.target === c; if (!on && !touch) return; audio(); try { window.focus(); } catch (_) {} if (touch) P.isTouch = true;
      const q = { ox: 0, oy: 0 }; if (!on) { e.preventDefault(); if (padOn) { padPress(q, e.clientX, e.clientY); q.dk = true; hinted = true; } else q.dk = !!deckHit(e.clientX, e.clientY, 14); if (!q.dk) { if (!P.wide) return; q.out = true; if (P.wide === 'in') { const r = toGame(e); if (r.y < 0 || r.y > P.H) q.oy = P.H * .65 - r.y; if (r.x < 0) q.ox = P.W * .12 - r.x; if (r.x > P.W) q.ox = P.W * .88 - r.x; } } }
      const p = pts[e.pointerId] = at(e, q); if (q.dk) return; if (q.out) { ring(e, true); hinted = true; }
      if (own === null || !pts[own]) own = e.pointerId; P.taps.push(p); if (own === e.pointerId) { Object.assign(P.ptr, { x: p.x, y: p.y, touch, out: !!q.out, down: true, hit: true }); }
      try { c.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); }, { passive: false });
    addEventListener('pointermove', e => { const q = pts[e.pointerId]; if (!q) { if (e.pointerType === 'mouse' && e.target === c) { const p = toGame(e); P.ptr.x = p.x; P.ptr.y = p.y; P.ptr.out = false; } return; } const p = pts[e.pointerId] = at(e, q); if (q.out) ring(e); if (own === e.pointerId) { P.ptr.x = p.x; P.ptr.y = p.y; } });
    const end = e => { if (!pts[e.pointerId]) return; if (pts[e.pointerId].out) ring(e, false, true); delete pts[e.pointerId]; if (own === e.pointerId) { own = null; P.ptr.down = false; P.ptr.up = true; } };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    document.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); /* never scroll the page instead of steering */
    addEventListener('contextmenu', e => { if (e.target === c || P.isTouch) e.preventDefault(); });
  }
  /* a soft ring under a finger that is outside the game picture */
  const rings = {}; const ring = (e, start, stop) => { let r = rings[e.pointerId]; if (stop) { if (r) { r.a.remove(); r.b.remove(); delete rings[e.pointerId]; } return; }
    if (start) { const mk = (z, css) => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;pointer-events:none;border-radius:50%;width:' + z + 'px;height:' + z + 'px;margin:-' + z / 2 + 'px 0 0 -' + z / 2 + 'px;' + css; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; document.body.appendChild(d); return d; }; r = rings[e.pointerId] = { a: mk(84, 'border:3px solid rgba(255,255,255,.28);box-sizing:border-box'), b: mk(40, 'background:rgba(255,255,255,.3)') }; }
    if (r) { r.b.style.left = e.clientX + 'px'; r.b.style.top = e.clientY + 'px'; } };
  P.taps = []; /* every pointer press this frame (multi-touch) */
  P.pointers = () => Object.values(pts).filter(p => !p.dk);
  P.inRect = (p, x, y, w, h) => p.x >= x && p.x < x + w && p.y >= y && p.y < y + h;
  P.tapped = (x, y, w, h) => P.ptr.hit && !P.ptr.out && P.inRect(P.ptr, x, y, w, h);
  /* on-screen buttons for touch: [{k:'ArrowLeft', x, y, w, h, label}] */
  let vbtn = [], vheld = {}, vhits = {};
  P.vbuttons = (list) => { vbtn = list || []; };
  P.axis = { x: 0, y: 0, on: false }; const repT = {};
  const keysOf = b => Array.isArray(b.k) ? b.k : [b.k];
  const updV = () => {
    const now = {};
    if (!P.isTouch) { vheld = {}; return; }
    P.axis.on = false; P.axis.x = P.axis.y = 0;
    if (padOn) for (const p of Object.values(pts)) { if (p.pd === 'm') { const dx = p.cx - p.ax, dy = p.cy - p.ay, d = Math.hypot(dx, dy); if (d < 9) continue; const m = Math.max(d, 32), ux = dx / d, uy = dy / d, f = padOn.grid; P.axis.on = true; P.axis.x = dx / m; P.axis.y = dy / m;
        if (f ? Math.abs(ux) > Math.abs(uy) : Math.abs(ux) > .38) now[ux < 0 ? 'ArrowLeft' : 'ArrowRight'] = 1; if (f ? Math.abs(uy) >= Math.abs(ux) : Math.abs(uy) > .38) now[uy < 0 ? 'ArrowUp' : 'ArrowDown'] = 1; } else if (p.pd >= 0 && padOn.b && padOn.b[p.pd]) now[padOn.b[p.pd][1]] = 1; }
    for (const p of Object.values(pts)) { if (p.pd !== undefined) continue; if (p.dk) { const b = deckHit(p.cx, p.cy, 30); if (b && vbtn.some(v => String(v.k) === String(b.k))) keysOf(b).forEach(k => now[k] = 1); } else if (!deck.length && !padOn) for (const b of vbtn) if (P.inRect(p, b.x, b.y, b.w, b.h)) keysOf(b).forEach(k => now[k] = 1); }
    for (const k in now) { const t = performance.now(); if (!vheld[k]) { vhits[k] = 1; repT[k] = t + 300; } else if (padOn && padOn.grid === 2 && /Arrow/.test(k) && t > repT[k]) { vhits[k] = 1; repT[k] = t + 170; } }
    vheld = now;
  };
  /* Button deck: when a phone leaves empty space under the game, the touch buttons move down there and get bigger. */
  let deck = [], deckEl = null, deckKey = '', deckUsed = false;
  const deckHit = (x, y, m) => { let best = null, bd = m; for (const b of deck) { const d = Math.hypot(Math.max(b.X - x, 0, x - b.X - b.WW), Math.max(b.Y - y, 0, y - b.Y - b.HH)); if (d < bd) { bd = d; best = b; } } return best; };
  const layDeck = () => {
    const r = P.c.getBoundingClientRect(), free = innerHeight - r.bottom, s = r.width / P.W; if (free < 84 || !vbtn.length) return [];
    const side = [vbtn.filter(b => b.x + b.w / 2 < P.W / 2), vbtn.filter(b => b.x + b.w / 2 >= P.W / 2)].map(l => l.length ? { l, x: Math.min(...l.map(b => b.x)), y: Math.min(...l.map(b => b.y)), r: Math.max(...l.map(b => b.x + b.w)), b: Math.max(...l.map(b => b.y + b.h)) } : null).filter(Boolean);
    const wide = side.reduce((a, q) => a + q.r - q.x, 0), tall = Math.max(...side.map(q => q.b - q.y)), big = Math.max(...vbtn.map(b => Math.max(b.w, b.h)));
    const f = Math.min((innerWidth - 24 - (side.length > 1 ? 18 : 0)) / wide, (free - 24) / tall, 104 / big); if (f < s * .95) return [];
    return side.flatMap(q => { const left = q.x + q.r < P.W, w = (q.r - q.x) * f, h = (q.b - q.y) * f, X = left ? 12 : innerWidth - 12 - w, Y = r.bottom + (free - h) / 2; return q.l.map(b => ({ k: b.k, label: b.label, X: X + (b.x - q.x) * f, Y: Y + (b.y - q.y) * f, WW: b.w * f, HH: b.h * f })); });
  };
  const ARW = { '<': '←', '>': '→', '^': '↑', v: '↓', V: '↓' }, KARW = { U: '↑', D: '↓', L: '←', R: '→' };
  const showDeck = () => {
    if (!deckUsed) deck = []; deckUsed = false; const key = deck.map(b => [b.k, b.label, b.X | 0, b.Y | 0, b.WW | 0, b.HH | 0]).join('|');
    if (key !== deckKey) { deckKey = key; if (!deckEl) { deckEl = document.createElement('div'); deckEl.style.cssText = 'position:fixed;inset:0;pointer-events:none'; document.body.appendChild(deckEl); } deckEl.textContent = '';
      const isArw = b => { const l = b.label || ''; return !l || !!ARW[l] || /^[←→↑↓↺↻]$/.test(l); }, half = b => b.X + b.WW / 2 < innerWidth / 2; deck.forEach(b => { b.act = isArw(b) && (half(b) || deck.filter(c => isArw(c) && half(c) === half(b)).length > 1 || /^(Arrow(Left|Right)|lt|rt|VR|right)$/.test(keysOf(b)[0])) ? 0 : 2; }); [true, false].forEach(h => { const l = deck.filter(b => b.act && half(b) === h).sort((a, c) => c.WW * c.HH - a.WW * a.HH || c.X - a.X); if (l.length && (!h || !deck.some(b => b.act && !half(b)) || vbtn.some(b => /2/.test(keysOf(b)[0])))) l[0].act = 1; });
      for (const b of deck) { const d = b.el = document.createElement('div'), gp = Math.min(4, b.WW * .05); d.style.cssText = 'position:absolute;box-sizing:border-box;border-radius:' + (b.act ? 28 : 16) + 'px;' + (b.act ? 'box-shadow:0 4px 0 rgba(0,0,0,.45);' : '') + 'border:2px solid rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;left:' + (b.X + gp / 2) + 'px;top:' + (b.Y + gp / 2) + 'px;width:' + (b.WW - gp) + 'px;height:' + (b.HH - gp) + 'px';
        const m = /^(?:P?\d?)([UDLR])\d?$/.exec(keysOf(b)[0]), raw = b.label || (m ? KARW[m[1]] : ''), lines = String(raw).split('\n').map(l => ARW[l] || l), cv = document.createElement('canvas'), w = Math.max(5, ...lines.map(l => P.tw(l))); cv.width = w; cv.height = lines.length * 9 - 2; const keep = P.x; P.x = cv.getContext('2d'); lines.forEach((l, i) => P.text(l, w / 2, i * 9, { a: 'c', c: '#fff' })); P.x = keep;
        const z = Math.max(1, Math.min(w < 8 ? 5 : 3, Math.floor((b.WW - gp - 10) / w * 2) / 2)); cv.style.cssText = 'image-rendering:pixelated;width:' + w * z + 'px;height:' + cv.height * z + 'px'; d.appendChild(cv); deckEl.appendChild(d); } deckEl.L = deck; }
    if (deckEl && deckEl.L) for (const b of deckEl.L) { const on = keysOf(b).some(k => vheld[k]); if (b.el && b.on !== on) { b.on = on; b.el.style.background = b.act ? (b.act === 1 ? '#d8402e' : '#c9781c') : on ? 'rgba(255,255,255,.55)' : 'rgba(16,20,36,.5)'; b.el.style.filter = on && b.act ? 'brightness(1.4)' : ''; } }
  };
  /* Direction pad + red button(s) in the empty space on phones. Call every frame while playing: P.pad(state === 'play' && { b: [['FIRE', 'Space']], move: 'DRIVE' })
     The pad holds down the arrow keys (and fills P.axis with the exact direction), a button holds down its key, so a game with keyboard controls needs nothing else.
     b: 0, 1 or 2 buttons [label, key]; grid: 1 = one direction at a time, 2 = that plus key repeat for games that only use P.hit. Nothing shows without room below the game.
     Other P.wide games get a short note until the space is used once. */
  let padOn = null, padEl = null, hinted = false, gd = null, gdEl = null, gdKey = ''; P.pad = (o) => { gd = o || null; };
  const roomBelow = () => innerHeight - P.c.getBoundingClientRect().bottom >= 96;
  const padPress = (q, x, y) => { const E = padEl; q.pd = 'm'; if (!E) return; let bi = -1, bd = 1e9; E.b.forEach((b, i) => { const d = Math.hypot(x - b.x, y - b.y) - b.r; if (d < bd) { bd = d; bi = i; } }); const inPad = Math.hypot(x - E.x, y - E.y) < E.r * 1.2;
    if (bi >= 0 && !inPad && (bd < 16 || x > innerWidth / 2)) q.pd = bi; else { q.ax = inPad ? E.x : x; q.ay = inPad ? E.y : y; } };
  const pxText = (lines, z) => { const cv = document.createElement('canvas'), w = Math.max(...lines.map(l => P.tw(l))); cv.width = w; cv.height = lines.length * 10 - 3; const keep = P.x; P.x = cv.getContext('2d'); lines.forEach((l, i) => P.text(l, w / 2, i * 10, { a: 'c', c: '#fff' })); P.x = keep; cv.style.cssText = 'image-rendering:pixelated;filter:drop-shadow(0 1px 1px #000a);width:' + w * z + 'px;height:' + cv.height * z + 'px'; return cv; };
  const showGuide = () => {
    const r = P.c.getBoundingClientRect(), up = r.top, dn = innerHeight - r.bottom, o = P.isTouch && gd && dn >= 96 ? gd : null; gd = null; padOn = o; const note = !o && P.wide && !hinted, B = o && o.b || [];
    const key = !P.isTouch || !(o || note) ? '' : [!!o, o && o.move, B.join(), hinted, deck.length > 0, up | 0, dn | 0, innerWidth].join('|');
    if (key !== gdKey) { gdKey = key; padEl = null;
      if (!gdEl) { gdEl = document.createElement('div'); gdEl.style.cssText = 'position:fixed;inset:0;pointer-events:none'; document.body.appendChild(gdEl); } gdEl.textContent = '';
      const put = (x, y, w, h, css, kid) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;left:' + (x - w / 2) + 'px;top:' + (y - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px;' + css; if (kid) d.appendChild(kid); gdEl.appendChild(d); return d; };
      if (o) { const W = Math.min(innerWidth, 520), L = (innerWidth - W) / 2, n = B.length, z = Math.min(150, dn - 16, W * (n > 1 ? .37 : .42)), x = L + W * (n > 1 ? .22 : n ? .26 : .5), y = r.bottom + dn / 2; padEl = { x, y, r: z / 2, b: [] };
        put(x, y, z, z, 'border-radius:50%;border:3px solid rgba(255,255,255,.55);background:rgba(16,20,36,.5)'); [['↑', 0, -1], ['↓', 0, 1], ['←', -1, 0], ['→', 1, 0]].forEach(a => put(x + a[1] * z * .36, y + a[2] * z * .36, 24, 24, '', pxText([a[0]], 2.5))); padEl.knob = put(x, y, z * .3, z * .3, 'border-radius:50%;background:rgba(255,255,255,.45)');
        B.forEach((b, i) => { const m = Math.min(z, n > 1 ? (i ? W * .22 : W * .29) : 122), bx = L + W * (n > 1 ? (i ? .56 : .83) : .75), t = b[0].split('\n'), tw = Math.max(...t.map(l => P.tw(l))), k = Math.min(3, Math.floor((m - 16) / tw * 2) / 2); padEl.b.push({ x: bx, y: y, r: m / 2, el: put(bx, y, m, m, 'border-radius:50%;border:3px solid rgba(255,255,255,.7);' + (i || b[0] === 'UNDO' ? 'background:#c9781c;box-shadow:0 5px 0 #6e3f0c' : 'background:#d8402e;box-shadow:0 5px 0 #7a1e14'), pxText(t, k)) }); });
        if (up >= 60 && !hinted) put(innerWidth / 2, up / 2, innerWidth, 40, 'opacity:.6', pxText([n ? 'LEFT SIDE ' + (o.move || 'MOVE') + ' - RIGHT SIDE ' + B[0][0].replace('\n', ' ') : 'DRAG TO ' + (o.move || 'MOVE'), 'WORKS UP HERE TOO'], 1.5)); }
      if (note && dn >= 60 && !deck.length) put(innerWidth / 2, r.bottom + dn / 2, innerWidth, 40, 'opacity:.75', pxText(['WHILE PLAYING', 'TOUCH HERE TOO'], 2));
      if (note && up >= 60) put(innerWidth / 2, up / 2, innerWidth, 40, 'opacity:.6', pxText(['WHILE PLAYING', 'TOUCH HERE TOO'], 2)); }
    if (padEl) { const E = padEl; E.knob.style.transform = 'translate(' + P.axis.x * E.r * .62 + 'px,' + P.axis.y * E.r * .62 + 'px)'; E.b.forEach((b, i) => { const on = Object.values(pts).some(p => p.pd === i); if (b.on !== on) { b.on = on; b.el.style.filter = on ? 'brightness(1.4)' : ''; b.el.style.transform = on ? 'translateY(3px)' : ''; } }); }
  };
  P.drawV = () => {
    if (!P.isTouch || (gd && roomBelow())) return; const g = P.x; deck = layDeck(); deckUsed = true; if (deck.length) return;
    for (const b of vbtn) { const on = keysOf(b).some(k => vheld[k]); g.globalAlpha = on ? .55 : .3; g.fillStyle = '#fff'; P.rrect(b.x, b.y, b.w, b.h); g.globalAlpha = 1; if (b.label) P.text(b.label, b.x + b.w / 2, b.y + b.h / 2 - 3, { a: 'c', c: '#222' }); }
  };
  /* ---------- drawing helpers ---------- */
  P.rect = (x, y, w, h, c) => { P.x.fillStyle = c; P.x.fillRect(fine(x), fine(y), Math.round(w), Math.round(h)); }; const plainRect = P.rect;
  P.rrect = (x, y, w, h) => { const g = P.x; x = Math.round(x); y = Math.round(y); g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2); };
  P.box = (x, y, w, h, fill, border, light) => { P.x.fillStyle = border || '#000'; P.rrect(x, y, w, h); P.x.fillStyle = fill; P.rrect(x + 1, y + 1, w - 2, h - 2); if (light) { P.rect(x + 2, y + 1, w - 4, 1, light); } };
  const padlock = (x, y, k) => { const g = P.x, b = (a, c, w, h, f) => { g.fillStyle = f; g.fillRect(fine(x + a * k), fine(y + c * k), w * k, h * k); }; b(-3.5, -6, 7, 6, '#1a1a2a'); b(-2.5, -5, 5, 5, '#a8b0c8'); b(-1.2, -3.6, 2.4, 4, '#1a1a2a'); b(-5, -1.5, 10, 7.6, '#1a1a2a'); b(-4, -.6, 8, 5.8, '#ffc22b'); b(-4, -.6, 8, 1.4, '#ffe48a'); b(-4, 4, 8, 1.2, '#c8860a'); b(-.8, 1.2, 1.6, 2.6, '#5a3a08'); };
  /* button: draws and returns true when tapped this frame */
  P.button = (label, x, y, w, h, o = {}) => {
    const over = P.inRect(P.ptr, x, y, w, h) && !P.ptr.touch, press = P.ptr.down && P.inRect(P.ptr, x, y, w, h), dis = o.disabled;
    const fill = dis ? (!o.off || /^#[56]{3}([56]{3})?$/.test(o.off) ? '#4c5470' : o.off) : press ? (o.dark || '#c47a00') : over ? (o.hover || '#ffd75e') : (o.fill || '#ffc22b');
    const yy = press && !dis ? y + 1 : y;
    const g = P.x; g.fillStyle = 'rgba(0,0,0,.28)'; P.rrect(x + 1, y + 3, w, h); if (!press || dis) P.box(x, y + 1, w, h, o.shade || '#000', o.shade || '#000');
    P.box(x, yy, w, h, fill, o.border || '#000', null);
    if (!dis) { g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 1, yy + 1, w - 2, Math.max(1, (h - 2) * .46)); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + 1, yy + h - Math.min(3, h * .18), w - 2, Math.min(3, h * .18) - 1); g.fillStyle = o.light || 'rgba(255,255,255,.6)'; g.fillRect(x + 2, yy + 1, w - 4, 2 / 3); g.fillRect(x + 1, yy + 2, 2 / 3, h - 5); }
    else { g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(x + 1, yy + 1, w - 2, (h - 2) * .46); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 1, yy + h - 3, w - 2, 2); if (/^(LOCKED|-|\?+)$/i.test(label) && w > 12 && h > 9) { padlock(x + w / 2, yy + h / 2, Math.min(1.5, h / 17, w / 15)); label = ''; } }
    const lines = String(label).split('\n'), sc = o.s || 1;
    lines.forEach((l, i) => P.text(l, x + w / 2, yy + h / 2 - (lines.length * 9 * sc) / 2 + 1 + i * 9 * sc, { a: 'c', c: dis ? '#aaa' : (o.color || '#2a1a00'), s: sc }));
    const t = P.tapped(x, y, w, h) && !dis; if (t) P.sfx('click'); return t;
  };
  /* ---------- particles & shake ---------- */
  P.parts = [];
  P.burst = (x, y, n, cols, sp = 60, life = .6, grav = 120) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = sp * (.3 + Math.random()); P.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - sp * .3, t: life * (.5 + Math.random() * .5), c: cols[i % cols.length], g: grav, sz: Math.random() < .3 ? 2 : 1 }); } };
  P.floatText = (s, x, y, c = '#fff') => P.parts.push({ x, y, vx: 0, vy: -30, t: .9, c, g: 0, txt: s });
  const updParts = (dt) => { for (const p of P.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; if (p.l0 === undefined) p.l0 = p.t + dt; } P.parts = P.parts.filter(p => p.t > 0); };
  /* sparks shrink away and tumble; words pop up, hold, then fade */
  P.drawParts = () => { const g = P.x; for (const p of P.parts) { const l = p.l0 || p.t, k = Math.min(1, p.t / l), age = l - p.t;
    if (p.txt) { const sc = age < .1 ? .5 + age * 8 : age < .18 ? 1.3 - (age - .1) * 3.75 : 1, w = P.tw(p.txt) / 2 + 2, x = w * 2 < P.W ? Math.max(w, Math.min(P.W - w, p.x)) : p.x; g.save(); g.globalAlpha *= Math.min(1, p.t * 4); g.translate(x, p.y + 3.5); g.scale(sc, sc); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1.6], [-1, 1.6]]) P.text(p.txt, a * .8, -3.5 + b * .8, { a: 'c', c: '#000' }); P.text(p.txt, 0, -3.5, { a: 'c', c: p.c }); g.restore(); continue; }
    const z = ((p.sz || p.s || 1) + .9) * (k > .6 ? 1 : .25 + k * 1.25); g.fillStyle = p.c; if ((p.sz || p.s) > 1) { g.fillRect(fine(p.x - z / 2), fine(p.y - z * .22), z, z * .44); g.fillRect(fine(p.x - z * .22), fine(p.y - z / 2), z * .44, z); g.fillRect(fine(p.x - z * .34), fine(p.y - z * .34), z * .68, z * .68); } else g.fillRect(fine(p.x - z / 2), fine(p.y - z / 2), z, z); } };
  let shk = 0; P.shake = (a) => { shk = Math.max(shk, a); };
  /* ---------- loop ---------- */
  P.time = 0;
  /* ---------- music: P.playSong({sc:[midi scale], m:['16-step bars, digits index sc, . rest'], b:[bass root per bar], w, st, tr, v, drums}) ---------- */
  let song = null, mT = 0, mS = 0; const NF = n => 440 * Math.pow(2, (n - 69) / 12);
  P.genSong = (seed, calm) => { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const r = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296, pick = a => a[Math.floor(r() * a.length)];
    const minor = r() < (calm ? .35 : .5), iv = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], root = pick(calm ? [57, 60, 62, 65] : [57, 59, 60, 62, 64]), sc = []; for (let i = 0; i < 10; i++) sc.push(root + iv[i % 7] + 12 * Math.floor(i / 7));
    const prog = pick(minor ? [[0, 5, 6, 4], [0, 3, 4, 0], [0, 6, 5, 4], [0, 5, 3, 4]] : [[0, 5, 3, 4], [0, 3, 4, 0], [0, 4, 5, 3], [0, 3, 0, 4]]);
    const RH = calm ? ['x...x...x.x.x...', 'x...x.x.x.......', 'x.....x.x...x...', 'x...x...x...x.x.'] : ['x.x.x.x.x.x.x...', 'x.xxx.x.x...x.x.', 'x..x..x.x.x.x...', 'xx.x.x.x.x..x...', 'x.x.xx.xx.x.x...'];
    const r1 = pick(RH), r2 = pick(RH), bar = (rh, deg, end) => { let n = Math.min(9, deg + pick([0, 2, 4])), o = ''; const xs = [...rh].map((c, i) => c === 'x' ? i : -1).filter(i => i >= 0); for (let i = 0; i < 16; i++) { if (rh[i] !== 'x') { o += '.'; continue; } if (end && i === xs[xs.length - 1]) n = pick([0, 7]); o += n; n = Math.max(0, Math.min(9, n + pick([-2, -1, -1, 1, 1, 2, 0]))); } return o; };
    const b1 = bar(r1, prog[0]), m = [b1, bar(r2, prog[1]), b1, bar(r2, prog[3], true)];
    return { sc, m, b: prog.map(d => root - 24 + iv[d]), w: calm ? 'triangle' : pick(['square', 'square', 'triangle']), st: calm ? .17 + r() * .04 : .11 + r() * .03, drums: calm ? 0 : 1, v: calm ? .8 : 1 }; };
  P.playSong = (s) => { if (s !== song) { song = s; mT = 0; mS = 0; } };
  const musTick = (dt) => { if (!song) return; const s = song, st = s.st || .13, v = s.v || 1, tr = s.tr || 0; mT += dt; while (mT >= st) { mT -= st; const k = mS % 16, bar = Math.floor(mS / 16) % s.m.length, ch = s.m[bar][k];
      if (ch && ch !== '.') { const f = NF(s.sc[parseInt(ch, 36)] + tr); P.tone({ f, d: st * .85, w: s.w || 'square', v: .035 * v }); if ((s.w || '') === 'triangle') P.tone({ f: f * 2, d: st * .6, w: 'sine', v: .014 * v, at: st * 2 }); }
      if (k % 4 === 0 || k % 8 === 6) P.tone({ f: NF(s.b[bar % s.b.length] + tr + (k % 8 === 6 ? 7 : 0)), d: st * 1.6, w: 'triangle', v: .085 * v });
      if (s.drums !== 0) { if (k % 8 === 0) P.tone({ f: 90, e: 40, d: .09, w: 'sine', v: .11 * v }); if (k % 4 === 2) P.tone({ n: 1, f: 6000, d: .03, v: .022 * v }); }
      mS++; } };
  const MENU = /^(menu|title|levels?|select|map|home|worlds?|stages?|shop|garage|over|results?)$/, stateNow = () => { try { return typeof state === 'string' ? state : ''; } catch (e) { return ''; } };
  P.loop = (update, draw) => {
    let last = performance.now(), was = last, dip = 1, wasSt;
    const f = (now) => {
      const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000)); last = now;
      updV(); update(dt); musTick(dt); updParts(dt); P.time += dt; shk = Math.max(0, shk - dt * 20);
      const g = P.x; g.save(); if (shk > 0) g.translate(fine((Math.random() - .5) * shk), fine((Math.random() - .5) * shk));
      draw(); g.restore();
      /* a quick dip to dark when a menu opens or closes */ const st = stateNow(); if (st !== wasSt) { if (wasSt !== undefined && (MENU.test(st) || MENU.test(wasSt))) dip = 1; wasSt = st; } if (dip > 0) { g.fillStyle = 'rgba(16,16,30,' + dip * .85 + ')'; g.fillRect(0, 0, P.W, P.H); dip = Math.max(0, dip - dt * 5.5); }
      /* a phone that can't keep up gets a coarser, faster picture */ if (P.rect === plainRect && now - was < 200) { slow = Math.max(0, slow + (now - was > 21 ? 1 : -1)); if (slow > 70 && Z > 1) { detail(Z - 1); slow = 0; } } was = now; showDeck(); showGuide();
      for (const k in hits) delete hits[k]; for (const k in ups) delete ups[k]; vhits = {}; P.ptr.hit = false; P.ptr.up = false; P.taps.length = 0;
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  /* ---------- save ---------- */
  P.load = (k, def) => { try { const v = localStorage.getItem('pp-' + k); const d = JSON.parse(JSON.stringify(def === undefined ? null : def)); return v ? d === null ? JSON.parse(v) : Object.assign(d, JSON.parse(v)) : JSON.parse(JSON.stringify(def)); } catch (e) { return JSON.parse(JSON.stringify(def)); } };
  P.save = (k, v) => { try { localStorage.setItem('pp-' + k, JSON.stringify(v)); } catch (e) {} };
  /* ---------- maths ---------- */
  P.rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  P.ri = (a, b) => Math.floor(P.rnd(a, b + 1));
  P.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  P.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  P.lerp = (a, b, t) => a + (b - a) * t;
  P.dist = (a, b, c, d) => Math.hypot(c - a, d - b);
  P.shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const U2 = ['', 'K', 'M', 'B', 'T', 'QA', 'QI', 'SX', 'SP', 'OC', 'NO', 'DC'];
  P.fmt = (n) => { if (n < 10 && n % 1 && n > 0) return (Math.floor(n * 10) / 10).toString(); n = Math.floor(n); if (n < 1000) return String(n); let i = 0; while (n >= 1000 && i < U2.length - 1) { n /= 1000; i++; } return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + U2[i]; };
  P.fmtTime = (s) => { s = Math.max(0, s); const m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + String(r).padStart(2, '0'); };
  return P;
})();
