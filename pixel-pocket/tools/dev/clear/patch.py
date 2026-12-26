import base64,shutil
O='/home/claude/didactic-adventure/pixel-pocket/originals/';D='/tmp/cp/originals/'
s=open(O+'kit.js').read();f=base64.b64encode(open('/tmp/cp/f.woff2','rb').read()).decode()
def once(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
once("P.c = c; P.x = c.getContext('2d'); detail(3);","P.c = c; P.x = c.getContext('2d'); detail(Math.max(3, Math.min(5, Math.ceil(Math.min(innerWidth / w, innerHeight / h) * Math.min(3, devicePixelRatio || 1) - .3))));")
once("image-rendering:pixelated;image-rendering:crisp-edges;display:block","display:block")
once("  P.tw = (s, sc = 1) =>",open('/tmp/cp/clear.js').read().replace('@FONT@',f)+"  P.tw = (s, sc = 1) =>")
i=s.index("    if (o.sh && sc >= 2) { const d"); j=s.index("  const lc = {}, lighter")
s=s[:i]+'''    const g = P.x, c = o.c || '#fff', al = o.a || 'l'; g.save(); g.lineJoin = 'round';
    if (o.sh) { g.strokeStyle = o.sh; g.lineWidth = sc * 1.5; word(g, s, x0, y + sc * (sc >= 2 ? .75 : .3), sc, 1, al); if (sc >= 2) word(g, s, x0, y, sc, 1, al); }
    g.fillStyle = c; if (o.sh && sc >= 2 && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c)) { const q = lighter(c); if (q) { const gr = g.createLinearGradient(0, -7 * sc, 0, 0); gr.addColorStop(0, q); gr.addColorStop(.42, q); gr.addColorStop(.6, c); gr.addColorStop(1, c); g.fillStyle = gr; } }
    word(g, s, x0, y, sc, 0, al, c); g.restore();
  };
'''+s[j:]
once("    return cv;\n  };\n  P.flip","    return P.still(cv);\n  };\n  P.flip")
once("g.scale(-1, 1); g.drawImage(cv, 0, 0); return f; };","g.scale(-1, 1); g.drawImage(cv, 0, 0); return P.still(f); };")
i=s.index("  const pxText ="); print(s[i:i+700])
open(D+'kit.js','w').write(s)
s=open(O+'sprites.js').read()
once("const blit = (g, c, x, y, k = 1, o = {}) => { g.save();","const blit = (g, c, x, y, k = 1, o = {}) => { if (typeof PP !== 'undefined' && PP.still) PP.still(c); g.save();")
open(D+'sprites.js','w').write(s)
