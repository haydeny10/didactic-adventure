import looks
from looks import once
def gl(s):
    s=looks.gl(s)
    s=once(s,'const float DOM = 160.;','const float DOM = 400.;')
    s=once(s,'const n = 321, h','const n = 401, h'); s=once(s,'(i + .5) / n * 160 - 80, (j + .5) / n * 160 - 80','(i + .5) / n * 400 - 200, (j + .5) / n * 400 - 200')
    s=once(s,'const R = G.half * 1.5 + 5, e = E.sun.map(v => v * 60); E.lp = M4.mul(M4.ortho(R, R, 5, 120)','const R = G.half * 1.18, e = E.sun.map(v => v * 190); E.lp = M4.mul(M4.ortho(R, R, 20, 380)')
    s=once(s,'s.z -= .0018;','s.z -= .0011;')
    a=s.index('const v = [], ix = [], l = []; for (let i = -56;'); b=s.index('const n = l.length;',a)
    s=s[:a]+'const v = [], ix = [], l = []; for (let i = -75; i <= 75; i++) l.push(i * 2.5); '+s[b:]
    s=once(s,'.06, 260), vm)','.06, 440), vm)'); s=once(s,'(260.06 - (textureLod(uD, u, 0.).r * 2. - 1.) * 259.94) / 31.2','(440.06 - (textureLod(uD, u, 0.).r * 2. - 1.) * 439.94) / 52.8')
    # flowers are kept in squares, so only those near by are drawn
    s=once(s,"G.flowers.forEach(f => (kinds[f.k] = kinds[f.k] || []).push(f));","const near = {}; G.flowers.forEach(f => { const k = f.k + '|' + Math.floor(f.x / 24) + '|' + Math.floor(f.z / 24); (kinds[k] = kinds[k] || []).push(f); });")
    s=once(s,'const m = FLOWER[k](), a','const nm = k.split("|"), m = near[nm[0]] = near[nm[0]] || FLOWER[nm[0]](), a')
    s=once(s,'n: m.i.length, c: kinds[k].length }','n: m.i.length, c: kinds[k].length, x: (+nm[1] + .5) * 24, z: (+nm[2] + .5) * 24 }')
    s=once(s,'for (const f of bufs.flw) {','for (const f of bufs.flw) { if (Math.hypot(f.x - cam.p[0], f.z - cam.p[2]) > 64) continue;')
    return s
def audio(s):
    s=once(s,"kind === 'rider' ? [38, 420, .075]","kind === 'rider' ? [38, 420, .075] : kind === 'tractor' ? [30, 360, .085] : kind === 'monster' ? [24, 330, .1]")
    s=once(s,"if (k === 'tap')","if (k === 'snip') { tone(2600, t, .035, .05, 'square', 1500); tone(3400, t + .05, .03, .035, 'square', 2100); } if (k === 'turbo') [523, 784, 1047, 1568].forEach((f, i) => tone(f, t + i * .05, .2, .09, 'triangle')); if (k === 'tap')")
    return s
