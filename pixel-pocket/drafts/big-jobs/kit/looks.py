"""Turns the mowing game into the 'pick a look' test: the same garden drawn six ways. Run by build.py on the text of gl.js, models.js and game.js."""
def once(s,a,b,n=1):
    assert s.count(a)>=1,('missing',a[:90]); return s.replace(a,b) if n==0 else s.replace(a,b,n)
def gl(s):
    s=once(s,'uniform float uT, uHalf','uniform int uLk; uniform float uT, uHalf')
    # finishing colours, light in steps
    s=once(s,'vec3 tone(vec3 c) {','''vec3 sat(vec3 c, float k) { return mix(vec3(dot(c, vec3(.3, .59, .11))), c, k); }
vec3 tone(vec3 c) { if (uLk > 0) { c *= uLk == 1 ? .62 : uLk == 2 ? .66 : uLk == 3 ? .68 : uLk == 4 ? .66 : .62; c = c / (1. + .13 * c * c); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); if (uLk == 1) c = sat(c, 1.12); if (uLk == 2) c = mix(c, vec3(1., .95, .9), .04); if (uLk == 2) c = sat(c, 1.22); if (uLk == 3) c = sat(c, 1.22); if (uLk == 4) c = mix(sat(c, 1.18), vec3(1., .97, .9), .06); if (uLk == 5) c = sat(c, 1.15); return clamp(c, 0., 1.); }''')
    s=once(s,'float gust(vec2 p)','''float bands(float l) { return uLk == 1 ? .3 + .45 * smoothstep(.16, .2, l) + .3 * smoothstep(.55, .59, l) : uLk == 2 ? .3 + .7 * pow(l * .8 + .2, 1.2) : l; }
float hard(float s) { return uLk == 1 || uLk == 5 ? smoothstep(.42, .58, s) : uLk == 2 || uLk == 3 ? mix(.24, 1., s) : s; }
float gust(vec2 p)''')
    s=once(s,'r += texture(uSh, s + vec3(-o * .4, o, 0)); return r * .25;','r += texture(uSh, s + vec3(-o * .4, o, 0)); return hard(r * .25);')
    s=s.replace('float shade(vec3 w)','float hard(float s);\nfloat shade(vec3 w)',1)
    # grass: how wide, how tall, what shape
    s=once(s,'H = mix(H, .035 + .035 * k.z, cut);','if (uLk == 2) H *= .74; if (uLk == 3) H *= .9; H = mix(H, (.035 + .035 * k.z) * (uLk == 0 ? 1. : uLk == 2 ? 1.5 : 1.25), cut);')
    s=once(s,'* (1. - t * t * .92); vec3 P3','* (uLk == 0 ? 1. - t * t * .92 : uLk == 1 ? 2.5 * (1. - t * t * .95) : uLk == 2 ? 3.3 * sqrt(max(0., 1. - pow(t, 3.2))) : uLk == 3 ? 4.6 * (1. - t) : uLk == 4 ? 2.1 * (1. - t * t) : 2.6 * (1. - t * t)); if (uLk > 0) w *= mix(1., .55, cut); vec3 P3')
    s=once(s,'g *= .82 + .36 * k2.z;','if (uLk == 1) { g = mix(uG0, uG1, smoothstep(.12, .3, t)); g = mix(g, uG2, smoothstep(.62, .68, t + big * .12)); g *= .94 + .12 * step(.5, k2.z); } else if (uLk == 2) { g = mix(uG0, mix(uG1, uG2, smoothstep(.35, .7, big)), smoothstep(0., .7, t)); g *= .92 + .16 * k2.z; } else if (uLk == 3) { g = mix(uG0, mix(uG1, uG2, smoothstep(.3, .75, big)), .35 + .65 * t); g *= .72 + .56 * k2.z; } else g *= .82 + .36 * k2.z;')
    s=once(s,'mown = mix(uG1, uG2, .5) * (.88 + .24 * k2.z) * (1. + s * .3); g = mix(g,','mown = mix(uG1, uG2, .5) * (uLk == 1 ? 1. : .88 + .24 * k2.z) * (1. + (uLk == 1 ? sign(s) * .16 : s * .3)); g = mix(g,')
    s=once(s,'float n = vn(vW.xz * 7.)','float n = uLk == 1 || uLk == 2 ? .5 : vn(vW.xz * 7.)')
    s=once(s,'n2 = vn(vW.xz * 31.)','n2 = uLk == 1 || uLk == 2 ? .5 : vn(vW.xz * 31.)')
    s=once(s,'(1. + stripe(L.g, vW) * .3); vec3 wild','(1. + (uLk == 1 ? sign(stripe(L.g, vW)) * .16 : stripe(L.g, vW) * .3)); vec3 wild')
    s=once(s,'vec3 N = terN(vW.xz); float d','vec3 N = uLk == 3 ? normalize(cross(dFdy(vW), dFdx(vW))) : terN(vW.xz); if (N.y < 0.) N = -N; float d')
    # solid things
    s=once(s,'bool leaf = vX > 3.5;','bool leaf = vX > 3.5; if (uLk == 3) { N = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(N, v) < 0.) N = -N; }')
    s=once(s,'if (leaf) { l = .25','if (uLk > 0 && uLk < 4) { l = bands(leaf && uLk != 1 ? clamp(l * .8 + .2, 0., 1.) : l); } else if (leaf) { l = .25')
    s=once(s,'gls * sh * .8; float f = pow(','gls * sh * (uLk == 2 ? .25 : .8); float f = pow(')
    for a in ('o = vec4(tone(fog(vC, vW)), 1.);','c *= 1. - .45 * smoothstep(uTool.w, uTool.w * .3, td); o = vec4(tone(fog(c, vW)), 1.);'):
        s=once(s,a,a.replace(', 1.);',', 0.);'))
    s=once(s,'mix(uGnd, uSky, .8)); o = vec4(tone(fog(c, vW)), 1.);','mix(uGnd, uSky, .8)); o = vec4(tone(fog(c, vW)), uLk == 0 ? 1. : 0.);')
    s=once(s,'o = vec4(tone(c), 1.); }`;','if (uLk > 0) { c = mix(uFog, uZen, smoothstep(0., .62, pow(y, .8))) * 1.7; float s2 = max(dot(d, uSun), 0.); c += uSunC * (uLk == 3 ? .5 * smoothstep(.972, .974, s2) + .2 * pow(s2, 8.) : pow(s2, 24.) * .16); if (d.y > .02 && uLk != 3) { vec2 p = d.xz / (d.y + .22) * 1.25 + uT * .008; float f = vn(p) * .62 + vn(p * 2.1 + 4.) * .28 + vn(p * 4.3) * .1; float e = uLk == 1 || uLk == 5 ? .012 : uLk == 2 ? .05 : .14; float m = smoothstep(.56, .56 + e, f) * smoothstep(.03, .12, d.y); float m2 = smoothstep(.63, .63 + e, f + .02); c = mix(c, mix(vec3(1.35, 1.5, 1.7), vec3(1.9), m2), m * (uLk == 4 ? .75 : 1.)); } } o = vec4(tone(c), 0.); }`;')
    s=once(s,'p.xz *= aK.w;','float big = uLk == 1 || uLk == 2 ? 1.9 : uLk == 3 ? 2.2 : uLk == 5 ? 2.1 : uLk == 4 ? 1.6 : 1.; p.xz *= aK.w * big;')
    s=once(s,'H + (p.y - 1.) * aK.w :','H * (uLk == 2 ? .9 : 1.) + (p.y - 1.) * aK.w * big :')
    # the finishing pass
    post=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'post.js'),encoding='utf8').read()
    s=once(s,'  const prog = (v, f) =>',post+'\n  const prog = (v, f) =>')
    s=once(s,'sky: prog(KV, KF) };','sky: prog(KV, KF), post: prog(XV, XF) };')
    s=once(s,'const G = garden, L = G.look, fw','const G = garden, L = palette(G.look), fw')
    s=once(s,'uVP: vp, uLP: E.lp,','uLk: E.lk, uVP: vp, uLP: E.lp,')
    s=once(s,'gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST);','stage(); gl.enable(gl.DEPTH_TEST);')
    s=once(s,'gl.bindVertexArray(null); E.vp = vp; };','gl.bindVertexArray(null); E.vp = vp; finish(); };')
    s=once(s,'bladesN(g.b.n, E.dens)','bladesN(g.b.n, E.dens * [1, .72, .62, .5, .8, .7][E.lk])')
    return s
def game(s):
    s=once(s,"KEY = 'kookaburra-mowing-v1'","KEY = 'kookaburra-looks-v1'")
    s=once(s,"let S = fresh();","let S = fresh(); S.up.ride = 1; S.tip = 1; JOBS.forEach(j => S.jobs[j.id] = { s: 3, n: 1 });")
    s=once(s,"window.READY = 1;","startLooks(); window.READY = 1;")
    s=once(s,"const k = p + w; if" if "const k = p + w; if" in s else "k = p + w; if","k = p + w + GL.lk; if")
    s=once(s,"MODEL.k = k; }","MODEL.k = k; }\n"+open(__import__('os').path.join(__import__('os').path.dirname(__file__),'pick.js'),encoding='utf8').read())
    return s
