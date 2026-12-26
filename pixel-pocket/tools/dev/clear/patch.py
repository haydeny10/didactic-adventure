"""History: this put the clear look into the shared kits on 26 Dec 2026. Do not run it again, edit the kits instead.
import base64,os,sys
H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'..','..','..','originals','')
s=''
def once(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rd=lambda f:open(O+f,encoding='utf-8').read()
def wr(f): open(O+f,'w',encoding='utf-8').write(s)
# ---------- kit.js
s=rd('kit.js');f=base64.b64encode(open(H+'/f.woff2','rb').read()).decode()
once("let Z = 3, slow = 0;","let Z = 3, slow = 0; /* big sharp phones get a picture twice as fine again, unless this phone found it too much before */ P.best = (w, h) => { try { if (localStorage.getItem('ppc-lite')) return 3; } catch (e) {} return Math.min(innerWidth / w, innerHeight / h) * Math.min(3, window.devicePixelRatio || 1) >= 4.2 && w * h <= 80000 ? 6 : 3; }; /* a phone that cannot keep up gets a coarser, faster picture; if that does not help (low power mode), the fine one comes back */ P.tuner = (z, put) => { let slow = 0, avg = 17, was = 0, prev = 0, n = 0, done = false; return ms => { if (done || ms > 200 || ++n < 60) return; avg += (ms - avg) * .05; if (was) { if (n > 160) { if (avg > was * .85) { done = true; z = prev; put(z); try { localStorage.removeItem('ppc-lite'); } catch (e) {} } was = 0; slow = 0; n = 60; } return; } slow = Math.max(0, slow + (ms > 21 ? 1 : -1)); if (slow > 70 && z > 2) { prev = z; was = avg; n = 60; z = z > 3 ? 3 : 2; if (prev > 3) try { localStorage.setItem('ppc-lite', '1'); } catch (e) {} put(z); } }; }; let tune = null;")
once("P.x.imageSmoothingEnabled = false; };\n  P.screen","P.x.imageSmoothingEnabled = false; P.x.hd = 1; };\n  P.screen")
once("P.c = c; P.x = c.getContext('2d'); detail(3);","P.c = c; P.x = c.getContext('2d'); detail(P.best(w, h));")
once("image-rendering:pixelated;image-rendering:crisp-edges;display:block","display:block")
once("  P.tw = (s, sc = 1) =>",open(H+'/clear.js',encoding='utf-8').read().replace('@FONT@',f)+"  P.tw = (s, sc = 1) =>")
i=s.index("    if (o.sh && sc >= 2) { const d"); j=s.index("  const lc = {}, lighter")
old=s[i:j]; old=old[:old.rindex('  };')]
s=s[:i]+'''    const g = P.x, c = o.c || '#fff', al = o.a || 'l'; if (g.hd) { g.save(); g.lineJoin = 'round';
      if (o.sh) { g.strokeStyle = o.sh; g.lineWidth = sc * 1.5; word(g, s, x0, y + sc * (sc >= 2 ? .75 : .3), sc, 1, al); if (sc >= 2) word(g, s, x0, y, sc, 1, al); }
      g.fillStyle = c; if (o.sh && sc >= 2 && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c)) { const q = lighter(c); if (q) { const gr = g.createLinearGradient(0, -7 * sc, 0, 0); gr.addColorStop(0, q); gr.addColorStop(.42, q); gr.addColorStop(.6, c); gr.addColorStop(1, c); g.fillStyle = gr; } }
      word(g, s, x0, y, sc, 0, al, c); g.restore(); return; }
    /* a plain small picture that is not finer: the old dot letters stay sharper there */
'''+old.replace("const f = glyphs(o.c || '#fff'), g = P.x;","const f = glyphs(o.c || '#fff');")+"  };\n"+s[j:]
once("    return cv;\n  };\n  P.flip","    if (sc > 1) cv.one = P.sprite(rows, pal, 1); return P.still(cv);\n  };\n  P.flip")
once("P.flip = (cv) => { const f","P.flip = (cv) => { const f",1)
once("g.scale(-1, 1); g.drawImage(cv, 0, 0); return f; };","g.scale(-1, 1); g.drawImage(cv, 0, 0); return cv.hq || cv.one ? P.redo(f, k => { k.translate(cv.width, 0); k.scale(-1, 1); k.drawImage(cv, 0, 0); }) : P.still(f); };")
once("g.fillRect(0, 0, f.width, f.height); return f; };","g.fillRect(0, 0, f.width, f.height); return cv.hq || cv.one ? P.redo(f, k => { k.drawImage(cv, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = color; k.fillRect(0, 0, f.width, f.height); }) : P.still(f); };")
# labels outside the picture (buttons, pad, notes) are drawn 4 times finer
once("cv.width = w; cv.height = lines.length * 10 - 3; const keep = P.x; P.x = cv.getContext('2d'); lines.forEach","const hh = lines.length * 10 - 3; cv.width = w * 6; cv.height = hh * 6; const keep = P.x; P.x = cv.getContext('2d'); P.x.scale(6, 6); P.x.hd = 1; lines.forEach")
once("cv.style.cssText = 'image-rendering:pixelated;filter:drop-shadow(0 1px 1px #000a);width:' + w * z + 'px;height:' + cv.height * z + 'px'; return cv;","cv.style.cssText = 'filter:drop-shadow(0 1px 1px #000a);width:' + w * z + 'px;height:' + hh * z + 'px'; return cv;")
once("cv.width = w; cv.height = lines.length * 9 - 2; const keep = P.x; P.x = cv.getContext('2d'); lines.forEach","const hh = lines.length * 9 - 2; cv.width = w * 6; cv.height = hh * 6; const keep = P.x; P.x = cv.getContext('2d'); P.x.scale(6, 6); P.x.hd = 1; lines.forEach")
once("cv.style.cssText = 'image-rendering:pixelated;width:' + w * z + 'px;height:' + cv.height * z + 'px'; d.appendChild(cv)","cv.style.cssText = 'width:' + w * z + 'px;height:' + hh * z + 'px'; d.appendChild(cv)")
once("if (P.rect === plainRect && now - was < 200) { slow = Math.max(0, slow + (now - was > 21 ? 1 : -1)); if (slow > 70 && Z > 1) { detail(Z - 1); slow = 0; } } was = now;","if (P.rect === plainRect) { tune = tune || P.tuner(Z, detail); tune(now - was); } else if (P.pace) P.pace(now - was); was = now;")
# rounder boxes and buttons
once("P.rrect = (x, y, w, h) => { const g = P.x; x = Math.round(x); y = Math.round(y);","P.rrect = (x, y, w, h) => { const g = P.x; x = Math.round(x); y = Math.round(y); if (g.hd && g.roundRect && w > 5 && h > 5) { g.beginPath(); g.roundRect(x, y, w, h, Math.min(2.4, h * .2)); g.fill(); return; }")
wr('kit.js')
# ---------- learn.js: true curves on fine pictures
s=rd('learn.js')
once("c.width = w; c.height = h; f(c.getContext('2d')); arts[key] = c; }","c.width = w; c.height = h; f(c.getContext('2d')); arts[key] = c; if (PP.redo) /ImageData|setTransform|\\.canvas/.test(f) ? PP.still(c) : PP.redo(c, f); }")
once("const el = E.el = (c, x, y, rx, ry, f) => { c.fillStyle = f;","const el = E.el = (c, x, y, rx, ry, f) => { c.fillStyle = f; if (c.hd) { if (rx < 0 || ry < 0) return; c.beginPath(); c.ellipse(x + .5, y + .5, rx + .45, ry + .45, 0, 0, 7); c.fill(); return; }")
once("const ys = a.map(p => p[1]), y0","if (c.hd) { c.fillStyle = f; c.beginPath(); for (const p of a) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); return; } const ys = a.map(p => p[1]), y0")
once("const line = E.line = (c, x0, y0, x1, y1, f, w = 1) => {","const line = E.line = (c, x0, y0, x1, y1, f, w = 1) => { if (c.hd) { const s = c.strokeStyle, l = c.lineWidth, q = c.lineCap; c.strokeStyle = f; c.lineWidth = w; c.lineCap = w < 2 ? 'square' : 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + (x0 === x1 && y0 === y1 ? .01 : 0), y1); c.stroke(); c.strokeStyle = s; c.lineWidth = l; c.lineCap = q; return; }")
once("const W = 240, H = 320, K = '#1a1a2a', Z = 3, E","let Z = PP.best(240, 320); const W = 240, H = 320, K = '#1a1a2a', E")
once("PP.c.width = W * Z; PP.c.height = H * Z; g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = false; const q","const size = z => { Z = z; PP.c.width = W * Z; PP.c.height = H * Z; g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = false; }; size(Z); PP.pace = PP.tuner(Z, size); const q")
once("PP.tw(t, z) / 2 + k * 6 * z, yy","PP.tw(t, z) / 2 + PP.lx(t, k, z), yy")
wr('learn.js')
s=rd('tycoon.js'); once("const T = {}, W = 240, H = 320, Z = 3,","let Z = PP.best(240, 320); const T = {}, W = 240, H = 320,"); once("PP.c.width = W * Z; PP.c.height = H * Z; g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = false; const q","const size = z => { Z = z; PP.c.width = W * Z; PP.c.height = H * Z; g.setTransform(Z, 0, 0, Z, 0, 0); g.imageSmoothingEnabled = false; }; size(Z); PP.pace = PP.tuner(Z, size); const q"); once("PP.tw(t, z) / 2 + k * 6 * z, yy","PP.tw(t, z) / 2 + PP.lx(t, k, z), yy"); wr('tycoon.js')
# ---------- art.js
s=rd('art.js')
once("g = PP.screen(w, h, bg); set(3);","g = PP.screen(w, h, bg); set(PP.best ? PP.best(w, h) : 3);")
once("if (d > 200) return; slow = Math.max(0, slow + (d > 21 ? 1 : -1)); if (slow > 70 && Z > 1) { set(Z - 1); slow = 0; } };","tune = tune || PP.tuner(Z, set); tune(d); }; let tune = null;")
once("x.fillRect(0, 0, c.width, c.height); whites.set(a, c); }","x.fillRect(0, 0, c.width, c.height); if (a.hq && PP.redo) PP.redo(c, k => { k.drawImage(a, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fff'; k.fillRect(0, 0, a.width, a.height); }); whites.set(a, c); }")
once("c.width = W; c.height = H; f(c.getContext('2d')); }","const q = /ImageData|setTransform|\\.canvas/.test(f) ? 1 : 3; c.width = W * q; c.height = H * q; const k = c.getContext('2d'); if (q > 1) { k.scale(q, q); k.hd = 1; } f(k); }")
once("A.sky = (c, x, y, w, h, a, b, n = 12) => {","A.sky = (c, x, y, w, h, a, b, n = 12) => { if (c.hd) { const s = c.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, a); s.addColorStop(1, b); c.fillStyle = s; c.fillRect(x, y, w, h + 1); return; }")
once("PP.tw(s, z) / 2 + k * 6 * z, yy","PP.tw(s, z) / 2 + PP.lx(s, k, z), yy")
wr('art.js')
# ---------- sprites.js: every picture is a list of shapes, so it can be painted at any size
s=rd('sprites.js')
fine='''  /* the same shapes painted finer, with true curves: k times bigger, same colours, light from the top left, an even outline all round */
  function makeFine(src, W0, k) { let W = W0 || 48; const m0 = /^#(\\d+) /.exec(src); if (m0) { W = +m0[1]; src = src.slice(m0[0].length); } const cv = document.createElement('canvas'); cv.width = cv.height = Math.round(W * k); k = cv.width / W; const g = cv.getContext('2d'); g.scale(k, k); const css = a => `rgb(${a.join()})`;
    const paint = (trace, bx, c, flat) => { const P = (x, y) => { const p = new Path2D(); trace(p, x, y); return p; }, base = P(0, 0); if (c === 'x') { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(base); g.globalCompositeOperation = 'source-over'; return; } const x0 = Math.max(0, Math.floor(bx[0])), y0 = Math.max(0, Math.floor(bx[1])), x1 = Math.min(W - 1, Math.ceil(bx[2])), y1 = Math.min(W - 1, Math.ceil(bx[3])), q = Math.min(x1 - x0, y1 - y0), s = q > 15 ? 2.6 : q > 8 ? 1.7 : .9, K = col(c); if (flat || q <= 3) { g.fillStyle = css(K); g.fill(base); return; } g.fillStyle = css(mx(K, [30, 10, 70], .26)); g.fill(base); g.save(); g.clip(P(-s, -s)); g.clip(P(0, -s)); g.fillStyle = css(mx(K, [255, 255, 240], .34)); g.fill(base); g.clip(P(s * .8, s * .8)); g.fillStyle = css(K); g.fill(base); g.restore(); };
    const op = (tk, mir) => { let t = tk[0], v = tk.slice(1); const c = v.pop(); v = v.map(Number); const flat = t !== t.toLowerCase(); t = t.toLowerCase(); if (v.some(n => !Number.isFinite(n))) return; if (mir) { if (t === 'e') v[0] = W - v[0]; if (t === 'r') v[0] = W - v[0] - v[2]; if (t === 't') v = v.map((n, i) => i % 2 ? n : W - n); if (t === 'l') { v[0] = W - v[0]; v[2] = W - v[2]; } }
      if (t === 'e') { const [x, y, rx, ry] = v; if (rx <= 0 || ry <= 0) return; paint((p, a, b) => p.ellipse(x + a, y + b, rx * 1.02, ry * 1.02, 0, 0, 7), [x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1], c, flat); }
      else if (t === 'r') { const [x, y, w, h] = v; if (w <= 0 || h <= 0) return; paint((p, a, b) => { if (flat && w <= 2 && h <= 2) p.ellipse(x + a + w / 2, y + b + h / 2, w * .62, h * .62, 0, 0, 7); else p.rect(x + a, y + b, w, h); }, [x, y, x + w, y + h], c, flat); }
      else if (t === 'l') { const [x, y, X, Y, w] = v; if (w <= 0) return; const r = w / 2 + .08, n = Math.atan2(Y - y, X - x); paint((p, a, b) => { p.arc(x + a, y + b, r, n + Math.PI / 2, n + Math.PI * 1.5); p.arc(X + a, Y + b, r, n - Math.PI / 2, n + Math.PI / 2); p.closePath(); }, [Math.min(x, X) - w, Math.min(y, Y) - w, Math.max(x, X) + w, Math.max(y, Y) + w], c, flat || w < 5); }
      else if (t === 't') { const xs = v.filter((_, i) => i % 2 === 0), ys = v.filter((_, i) => i % 2); paint((p, a, b) => { for (let i = 0; i < v.length; i += 2) p.lineTo(v[i] + a, v[i + 1] + b); p.closePath(); }, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], c, flat); } };
    const run = s => s.split(';').forEach(o => { o = o.trim(); if (!o) return; const mir = o.startsWith('m '), tk = (mir ? o.slice(2) : o).split(/\\s+/); op(tk, false); if (mir) op(tk, true); }), [base, over] = src.split('|'); run(base);
    if (W0 !== 32) { const o = document.createElement('canvas'); o.width = o.height = cv.width; const h = o.getContext('2d'); h.drawImage(cv, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = PAL.k; h.fillRect(0, 0, o.width, o.width); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 16; i++) g.drawImage(o, Math.cos(i * Math.PI / 8) * k * 1.05, Math.sin(i * Math.PI / 8) * k * 1.05); g.restore(); } if (over) run(over); return cv; }
  const redo = (c, f) => { if (typeof PP !== 'undefined' && PP.redo) PP.redo(c, f); return c; };

  const S = {}, cats = {}, T = {}, cache = {};'''
once("\n  const S = {}, cats = {}, T = {}, cache = {};",fine)
once("x.putImageData(im, 0, 0); return cv; }","x.putImageData(im, 0, 0); cv.hq = k => makeFine(src0, W0, k); return cv; }")
once("function make(src, W0) { let W = W0 || 48;","function make(src, W0) { const src0 = src; let W = W0 || 48;")
once("c.width = c.height = 64; g.translate(32, pose === 'sleep' ? 41 : 32); g.rotate(pose === 'sleep' ? -Math.PI / 2 : Math.PI / 2); g.drawImage(out, -32, -32); out = c; }","c.width = c.height = 64; const o1 = out, lay = g => { g.translate(32, pose === 'sleep' ? 41 : 32); g.rotate(pose === 'sleep' ? -Math.PI / 2 : Math.PI / 2); g.drawImage(o1, -32, -32); }; lay(g); out = redo(c, lay); }")
once("c.width = c.height = 96; g.drawImage(beast(b, pose, f), 16, 32); g.drawImage(hero(kind, 'sit', 0), 14 - (q.neck ? 4 : 2), Math.round(32 + topY + 6 - 57)); return cache[key] = c; };","c.width = c.height = 96; const both = g => { g.drawImage(beast(b, pose, f), 16, 32); g.drawImage(hero(kind, 'sit', 0), 14 - (q.neck ? 4 : 2), Math.round(32 + topY + 6 - 57)); }; both(g); return cache[key] = redo(c, both); };")
once("return cache[k] || (cache[k] = v(f)); };","if (!cache[k]) { cache[k] = v(f); if (typeof PP !== 'undefined' && PP.still) PP.still(cache[k]); } return cache[k]; };")
once("const blit = (g, c, x, y, k = 1, o = {}) => { g.save();","const blit = (g, c, x, y, k = 1, o = {}) => { if (!c.hq && typeof PP !== 'undefined' && PP.still) PP.still(c); g.save();")
wr('sprites.js')
# ---------- places.js: smooth hills, skies and clouds
s=rd('places.js')
once("const BAY =","const Q = typeof PP !== 'undefined' && PP.redo ? 3 : 1, big = (w, h) => { const c = cv(w * Q, h * Q), g = c.getContext('2d'); g.scale(Q, Q); if (Q > 1) g.hd = 1; return c; }, oval = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }, BAY =") if "const BAY =" in s else None
once("const grad = (g, x0, y0, w, h, cs) => {","const grad = (g, x0, y0, w, h, cs) => { if (g.hd) { const s = g.createLinearGradient(0, y0, 0, y0 + h); cs.forEach((c, i) => s.addColorStop(i / Math.max(1, cs.length - 1), P(c))); g.fillStyle = s; g.fillRect(x0, y0, w, h); return; }")
once("g.fillStyle = P(col); g.fillRect(0, 0, c.width, c.height); } return hz[k] = c; };","g.fillStyle = P(col); g.fillRect(0, 0, c.width, c.height); } if (Q > 1 && s.hq) PP.redo(c, g => { g.drawImage(s, 0, 0); if (a) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = P(col); g.fillRect(0, 0, c.width, c.height); } }); else if (Q > 1) PP.still(c); return hz[k] = c; };")
once("hills: (y, amp, k, o = {}) => { const q = b.line(y, amp, o.s || 1, o.rough || 0);","""hills: (y, amp, k, o = {}) => { const q = b.line(y, amp, o.s || 1, o.rough || 0); if (g.hd) { const at = x => { let s = 0; for (let i = -4; i <= 4; i++) s += q[(x + i + W) % W]; return s / 9; }, edge = d => { g.beginPath(); g.moveTo(-1, at(0) + d); for (let x = 0; x <= W; x += 4) g.lineTo(x, at(x % W) + d); }; edge(0); g.lineTo(W, H + 1); g.lineTo(-1, H + 1); g.closePath(); g.fillStyle = P(k); g.fill(); if (o.low) { const s = g.createLinearGradient(0, y + 12, 0, y + 50), c = hex(o.low); s.addColorStop(0, `rgba(${c},0)`); s.addColorStop(1, `rgba(${c},.95)`); g.fillStyle = s; g.fill(); } if (o.top) { edge(0); for (let x = W; x >= 0; x -= 4) g.lineTo(x, at(x % W) + (o.th || 3) + (Math.sin(x * .55) + 1) * .7); g.closePath(); g.fillStyle = P(o.top); g.fill(); } return q; }""")
once("const cx = (i + .5 + (r() - .5) * .6) * W / n, ht = h * (.55 + r() * .45), w = ht * (o.w || 1.1), z = []; let j = 0;","const cx = (i + .5 + (r() - .5) * .6) * W / n, ht = h * (.55 + r() * .45), w = ht * (o.w || 1.1), z = []; let j = 0; if (g.hd) { const J = []; for (let v = 0; v < ht; v++) { j += (r() - .5) * 1.6; J.push(j); } const tri = (a, c) => { g.fillStyle = P(c); for (const d of [0, -W, W]) { g.beginPath(); for (const p of a) g.lineTo(p[0] + d, p[1]); g.closePath(); g.fill(); } }, ty = y - ht, rd = J.filter((_, v) => v % 5 === 0).map((v, i2) => [cx + v, ty + i2 * 5]); tri([[cx, ty], [cx + w, y], [cx - w, y]], k); tri([...rd, [cx + (J[J.length - 1] || 0), y], [cx + w, y]], sh); if (o.snow) { const m = ht * o.snow, zig = []; for (let i3 = 0; i3 <= 6; i3++) { const u = i3 / 6 * 2 - 1, v = m + (i3 % 2 ? 5 : -1); zig.push([cx + u * w * v / ht, ty + v]); } tri([[cx, ty], ...zig.slice().reverse()], '#ffffff'); tri([[cx, ty], ...rd.filter(p => p[1] < ty + m).slice(1), ...zig.slice(3)], '#c8d8f0'); } continue; }")
once("blob: (x, y, rx, ry, k) => {","blob: (x, y, rx, ry, k) => { if (g.hd) { g.fillStyle = P(k); for (const d of [0, -W, W]) oval(g, x + d, y + .5, Math.max(.5, rx), ry + .5); return; }")
once("wave: (y, k, len = 14, gap = 40) => {","wave: (y, k, len = 14, gap = 40) => { if (g.hd) { g.fillStyle = P(k); for (let x = r() * 30; x < W; x += gap * (.6 + r() * .9)) { const Y = y + r() * 2, l = len * (.5 + r()); oval(g, x + l / 2, Y + .5, l / 2, .75); } return; }")
once("const c = cv(W, H), b = brush(","const c = big(W, H), b = brush(")
once("const keep = cv(W, H), kg = keep.getContext('2d'); kg.drawImage(c, 0, 0); kg","const keep = big(W, H), kg = keep.getContext('2d'); kg.drawImage(c, 0, 0, W, H); kg")
once("b.g.drawImage(keep, 0, 0); b.g","b.g.drawImage(keep, 0, 0, W, H); b.g")
once("const s = S[n], c = cv(w, h), g = c.getContext('2d'), r = rnd(n.length * 3 + 5)","const s = S[n], c = big(w, h), g = c.getContext('2d'), r = rnd(n.length * 3 + 5)")
once("const disc = (x, y, q, a) => {","const disc = (x, y, q, a) => { if (g.hd) { g.fillStyle = a; oval(g, x, y + .5, q + .3, q + .3); return; }")
once("g.drawImage(sky(n, w, h, time), 0, 0);","g.drawImage(sky(n, w, h, time), 0, 0, w, h);")
once("const C = CL[time];","const C = CL[time]; if (g.hd) { for (const [c, d] of [[1, 1.6], [0, 0]]) { g.fillStyle = C[c]; for (const [dx, dy, rx, ry] of [[-14, 3, 9, 4.6], [-5, -1, 9.5, 7.6], [7, -3, 10.5, 8.6], [16, 3, 8, 4.6], [1, 4, 21, 4.2]]) oval(g, cx + dx * q, cy + dy + d, rx * q, ry); } continue; }")
once("g.drawImage(L.c, q, h - H);","g.drawImage(L.c, q, h - H, W, H);")
once("g.drawImage(L.c, 0, 0, W, 12, q, y - m, W, m);","g.drawImage(L.c, 0, 0, W * Q, 12 * Q, q, y - m, W, m);")
wr('places.js')
