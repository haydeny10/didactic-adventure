import looks, pad
from looks import once
def gl(s, extra=None):
    s=pad.gl(s)
    s=once(s,'uTint: E.tint };','uTint: E.tint, ...E.U };')
    s=once(s,'gl.bindVertexArray(null); E.vp = vp; finish(); };','E.over && E.over(use, set, P, quad, cam, U); gl.bindVertexArray(null); E.vp = vp; finish(); };')
    s=once(s,'const E = { q: 1,','const E = { U: {}, q: 1,')
    s=once(s,'const prog = (v, f) =>','const prog = E.prog = (v, f) =>')
    s=once(s,'900 * 32, gl.DYNAMIC','1000 * 32, gl.DYNAMIC'); s=once(s,'new Float32Array(900 * 8)','new Float32Array(1000 * 8)')
    s=once(s,'E.init = c => {','E.COMMON = COMMON; E.P = () => P; E.mapTex = () => map; E.init = c => {')
    if extra: s=extra(s)
    return s
def audio(s):
    s=pad.audio(s)
    s=once(s,"kind === 'monster' ?","kind === 'suck' ? [70, 700, .05] : kind === 'pump' ? [46, 520, .08] : kind === 'monster' ?")
    s=once(s,"  A.play = k =>","""  const hiss = (t, d, v, f, f2, q = 1) => { const n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); n.buffer = noise; n.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .15); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(b); b.connect(g); g.connect(fx); n.start(t, Math.random()); n.stop(t + d + .05); };
  A.play = k =>""")
    s=once(s,"if (k === 'snip')","if (k === 'scoop') { hiss(t, .22, .22, 700, 1900); tone(300 + Math.random() * 120, t + .04, .1, .06, 'sine', 620); } if (k === 'splash') hiss(t, .45, .2, 2400, 500, .7); if (k === 'pop') tone(420, t, .09, .12, 'sine', 980); if (k === 'thud') { hiss(t, .16, .16, 420, 160, .8); tone(150, t, .12, .14, 'sine', 70); } if (k === 'boom') { hiss(t, .6, .34, 520, 70, .6); tone(95, t, .45, .26, 'sine', 34); } if (k === 'munch') { hiss(t, .07, .16, 1500, 700, 1.2); hiss(t + .09, .08, .13, 1200, 500, 1.2); } if (k === 'gulp') { tone(190, t, .16, .16, 'sine', 420); tone(260, t + .13, .16, .13, 'sine', 560); } if (k === 'snip')")
    return s
