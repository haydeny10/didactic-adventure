from looks import once
FILES=['../lake/parts.js','parts.js','world.js','mud.js']
OUT='Mud_Clean_Up.html'
WORDS=dict(TITLE='Mud Clean Up',HEAD='Mud<small>Clean Up</small>',MAP='The town',AGAIN='Send another mudslide',BUSY='Pouring out the mud',SEARCH='A cosy first-person 3D washing game. A mudslide has buried a whole town. Scrub, hose and blast it clean street by street, from a scrubbing brush to a giant water balloon cannon, and get everyone back into their homes.')
COLOURS={'#17351a99':'#3a2412aa','#1c3a1a88':'#3a241288','#1c3a1a':'#3a2412','#1f3a1bcc':'#4a2f1bd8','#1f3a1be0':'#4a2f1be8','#1f3a1bf0':'#4a2f1bf4','--leaf:#2f5a2a':'--leaf:#7a4520','background:#a5dc4f':'background:#6fd3f2','background:#8fb46a':'background:#a98a68','#10240f':'#2a190c','#12240f66':'#2a190c66'}
CSS='#aim{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px;border-radius:50%;border:2.5px solid #ffffffc0;box-shadow:0 0 0 1.5px #0004;opacity:.8}'
def gl(s):
    s=once(s,'uniform int uLk;','uniform int uLk; uniform float uBow;')
    s=once(s,'float h21(vec2 p)','''float mud(vec2 p) { vec2 u = p / (uHalf * 2.) + .5; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return 0.; return textureLod(uMap, u, 0.).g; }
float h21(vec2 p)''')
    s=once(s,'vec3 fog(vec3 c, vec3 w)','''float mudh(vec2 p) { float m = mud(p); return m * m * (.2 + .32 * vn(p * .55)); }
vec3 mudC(vec2 p, float m) { float a = vn(p * .7), b = vn(p * 3.1); vec3 k = mix(vec3(.17, .085, .036), vec3(.30, .165, .07), a * .7 + b * .3); if (uLk == 1 || uLk == 2) k = mix(vec3(.19, .095, .04), vec3(.27, .145, .06), smoothstep(.45, .5, a * .6 + b * .4)); return k * mix(1.25, .92, m); }
vec3 fog(vec3 c, vec3 w)''')
    s=once(s,'const n = 401, h','const n = 401, h')
    s=once(s,'for (let i = -75; i <= 75; i++) l.push(i * 2.5);','for (let i = -100; i <= 100; i++) { const a = Math.abs(i), g = Math.sign(i); l.push(g * (a <= 82 ? a * 1. : 82 + (a - 82) * 6)); }')
    # grass only stands where the mud has gone
    s=once(s,'on = step(.5, L.b);','on = step(.5, L.b) * (1. - smoothstep(.06, .2, mud(p)));')
    s=once(s,'float on = smoothstep(.2, .3, L.r) * step(.5, L.b);','float on = smoothstep(.2, .3, L.r) * step(.5, L.b) * (1. - smoothstep(.06, .2, mud(aI.xy)));')
    s=once(s,'vec3 p = vec3(aP.x, ter(aP), aP.y);','vec3 p = vec3(aP.x, ter(aP) + mudh(aP), aP.y);')
    s=once(s,'float sh = shade(vW + N * .03);','''{ vec2 p = vW.xz; float road = smoothstep(.3, .42, L.a) * smoothstep(.7, .58, L.a) * (1. - smoothstep(.35, .65, L.b)); vec3 k = vec3(.16, .165, .19) * (.9 + .14 * n + .1 * n2); c = mix(c, k, road); float slab = (1. - road) * (1. - smoothstep(.35, .65, L.b)) * step(.7, L.a); vec2 q = abs(fract(p * .62) - .5); float hs = h21(floor(p * .62) + 3.); vec3 tint = mix(vec3(.93, .9, .86), vec3(.80, .60, .47), step(.72, hs)); tint = mix(tint, vec3(.66, .68, .72), step(hs, .2)); c = mix(c, tint * (.72 + .16 * n), slab * .62); c *= 1. - slab * .28 * smoothstep(.465, .49, max(q.x, q.y)) * smoothstep(40., 14., d); }
 float md = mud(vW.xz), mv = smoothstep(.02, .3, md + (vn(vW.xz * 2.7) - .5) * .22 * step(.004, md)); if (mv > 0.) { vec2 p = vW.xz; float e = .22; vec2 gm = vec2(mudh(p + vec2(e, 0)) - mudh(p - vec2(e, 0)), mudh(p + vec2(0, e)) - mudh(p - vec2(0, e))) / (2. * e); vec2 rg = vec2(vn(p * 1.9 + vec2(.2, 0)) - vn(p * 1.9 - vec2(.2, 0)), vn(p * 1.9 + vec2(0, .2)) - vn(p * 1.9 - vec2(0, .2))); vec3 N2 = normalize(N - vec3(gm.x * 1.5 + rg.x * .5, 0., gm.y * 1.5 + rg.y * .5)); N = normalize(mix(N, N2, mv)); c = mix(c, mudC(p, md), mv); }
 float sh = shade(vW + N * .03);''')
    s=once(s,'c *= lit * mix(.62, 1., max(cut, 1. - L.b)) ;','c *= lit * mix(mix(.62, 1., max(cut, 1. - L.b)), 1., mv); if (mv > 0.) { vec3 vv = normalize(uCam - vW), hh = normalize(vv + uSun); float g1 = pow(max(dot(N, hh), 0.), 50.); if (uLk == 1) g1 = smoothstep(.35, .5, g1); c += mv * (uSunC * g1 * .22 * sh + uSky * .16 * pow(1. - max(dot(N, vv), 0.), 3.)); }')
    # everything standing in it is covered too
    s=once(s,'vec3 c = vC * lit; if (gls > 1.5)','vec3 al = vC; if (uOwn < .2) { vec2 q = vW.xz + N.xz * .55; float md = mud(q), rel = vW.y - ter(vW.xz); if (md > .004) { float n1 = vn(vW.xz * 1.3 + vW.y * 1.1) * .6 + vn(vec2(vW.x + vW.z, vW.y) * 3.1) * .4; float cv = smoothstep(.1, .3, md * (1.2 - rel * .035) + (n1 - .5) * .75); if (leaf) cv *= .72; al = mix(al, mudC(vW.xz + vW.y, .8) * (.85 + .3 * n1), cv); gls = mix(gls, .12, smoothstep(.3, .6, cv)); } } vec3 c = al * lit; if (gls > 1.5)')
    s=once(s,'uOwn: t.own ? 1 : 0','uOwn: t.own ? 1 : .3')
    s=once(s,'[-.28, -1, .28, -1, .12, 1, -.28, -1, .12, 1, -.12, 1]','[0, 1, 2, 3, 4, 5, 6, 7].flatMap(k => [0, 0, Math.cos(k / 8 * TAU) * .8, Math.sin(k / 8 * TAU) * .8, Math.cos((k + 1) / 8 * TAU) * .8, Math.sin((k + 1) / 8 * TAU) * .8])'); s=once(s,'gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, np)','gl.drawArraysInstanced(gl.TRIANGLES, 0, 24, np)'); s=once(s,'tone(fog(aK.rgb * l, w)), 1.)','tone(fog(aK.rgb * l, w)), uLk == 0 ? 1. : .0)')
    # a rainbow, for when a corner of town is finished
    s=once(s,'o = vec4(tone(c), 0.); }`;','''if (uBow > 0.) { vec3 ax = normalize(vec3(-uSun.x, .12, -uSun.z)); float a = acos(clamp(dot(d, ax), -1., 1.)), t = (a - .68) / .11; if (t > 0. && t < 1. && d.y > 0.) { vec3 r = t > .83 ? vec3(1., .2, .2) : t > .67 ? vec3(1., .55, .12) : t > .5 ? vec3(1., .9, .2) : t > .33 ? vec3(.25, .85, .35) : t > .17 ? vec3(.2, .55, 1.) : vec3(.6, .3, .9); c = mix(c, r * 1.7, uBow * .62 * smoothstep(0., .1, d.y)); } } o = vec4(tone(c), 0.); }`;''')
    return s
