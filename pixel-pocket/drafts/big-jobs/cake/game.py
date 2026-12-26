from looks import once
FILES=['../kit/aim.js','../lake/parts.js','../mud/parts.js','parts.js','cake.js']
OUT='Eat_the_Giant_Cake.html'
WORDS=dict(TITLE='Eat the Giant Cake',HEAD='Eat<small>the Giant Cake</small>',MAP='What is left of it',AGAIN='Bake another one',BUSY='Icing the cake',SEARCH='A cosy, silly 3D eating game. You are an ant, and there is a cake the size of a hill. Eat it all, growing from an ant to a ladybird, a mouse, a bilby, a wombat and an elephant, with toppings to crunch and things baked inside to find.')
COLOURS={'#17351a99':'#5a1a3aaa','#1c3a1a88':'#5a1a3a88','#1c3a1a':'#6a2044','#1f3a1bcc':'#6a2348d8','#1f3a1be0':'#6a2348e8','#1f3a1bf0':'#6a2348f4','--leaf:#2f5a2a':'--leaf:#a02c62','background:#a5dc4f':'background:#ff9ac4','background:#8fb46a':'background:#f4b8d0','#10240f':'#3a0f24','#12240f66':'#3a0f2466'}
CSS=''
def gl(s):
    s=once(s,'float h21(vec2 p)','''const float CH = 25.;
float ck(vec2 p) { vec2 u = p / (uHalf * 2.) + .5; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return 0.; return textureLod(uMap, u, 0.).g * CH; }
float corig(vec2 p) { float r = length(p), a = atan(p.y, p.x); float h = 0.; if (r < 30.) h = 9.; if (r < 20.) h = 17.; if (r < 11.) h = 24.; return h; }
float h21(vec2 p)''')
    s=once(s,'for (let i = -75; i <= 75; i++) l.push(i * 2.5);','for (let i = -118; i <= 118; i++) { const a = Math.abs(i), g = Math.sign(i); l.push(g * (a <= 100 ? a * .34 : 34 + (a - 100) * 8.2)); }')
    # sprinkles sit on the icing, and go when it is eaten
    s=once(s,'float on = smoothstep(.2, .3, L.r) * step(.5, L.b);','float cko = corig(aI.xy), ckh = ck(aI.xy); float on = cko > 0. ? step(cko - .5, ckh) : smoothstep(.2, .3, L.r) * step(.5, L.b);')
    s=once(s,'on *= smoothstep(46., 38., d) * smoothstep(.9, 1.7, d)','on *= smoothstep(64., 56., d) * (cko > 0. ? 1. : smoothstep(.9, 1.7, d))')
    s=once(s,'vec3(aI.x, ter(aI.xy), aI.y) + q','vec3(aI.x, ter(aI.xy) + ckh, aI.y) + q')
    s=once(s,'q.xz += vec2(.8, .35) * (g - .3) * H * .75 * t * t','q.xz += (cko > 0. ? 0. : 1.) * vec2(.8, .35) * (g - .3) * H * .75 * t * t')
    s=once(s,'vec3 p = vec3(aP.x, ter(aP), aP.y);','vec3 p = vec3(aP.x, ter(aP) + ck(aP), aP.y);')
    s=once(s,'float sh = shade(vW + N * .03);','''{ /* a red and white blanket, then a big blue-edged plate */ vec2 p = vW.xz; float bl = smoothstep(.3, .42, L.a) * smoothstep(.7, .58, L.a) * (1. - smoothstep(.35, .65, L.b)) * step(max(abs(p.x), abs(p.y)), 59.5); vec2 q = step(.5, fract(p / 6.)); vec3 k = mix(vec3(.93, .90, .84), vec3(.78, .10, .12), (q.x + q.y) * .5); k *= .93 + .07 * step(.5, fract((p.x + p.y) * 2.5)); c = mix(c, k * .8, bl); float rr = length(p); if (rr < 38. && bl < .5) { c = mix(vec3(.72, .76, .82), vec3(.14, .30, .66), smoothstep(34.6, 34.8, rr) * smoothstep(36.4, 36.2, rr)); c = mix(c, vec3(.14, .30, .66), smoothstep(.3, .25, abs(rr - 33.)) * step(.4, fract(atan(p.y, p.x) * 14.))); } }
 float ch = ck(vW.xz), rel = vW.y - ter(vW.xz), cm = smoothstep(.04, .16, rel) * step(length(vW.xz), 31.5), inner = 0.; if (cm > 0.) { vec2 p = vW.xz; float e = .34; vec2 gd = vec2(ck(p + vec2(e, 0)) - ck(p - vec2(e, 0)), ck(p + vec2(0, e)) - ck(p - vec2(0, e))) / (2. * e); N = normalize(vec3(-gd.x, 1., -gd.y)); float r = length(p), a = atan(p.y, p.x), o = corig(p * (1. + .25 / max(r, 1.))), n1, n2, n3 = vn(vec2(a * r, rel) * 3.5);
   vec2 uv = N.y > .75 ? p : abs(N.x) > abs(N.z) ? vec2(p.y, rel) : vec2(p.x, rel); n1 = vn(uv * 2.1); n2 = vn(uv * 5.5);
   float edge = min(abs(r - 30.), min(abs(r - 20.), abs(r - 11.))); float wall = smoothstep(1.3, .9, edge) * step(N.y, .8); float topy = r > 25. ? 9. : r > 15.5 ? 17. : 24.; bool up = rel > corig(p) - .42 && N.y > .5; float drip = topy - 1.3 - 1.9 * vn(vec2(a * r * .55, topy)) ; bool side = wall > .5 && rel < topy + .3;
   vec3 ic = r > 20.5 ? vec3(.99, .52, .66) : r > 11.5 ? vec3(.98, .95, .86) : vec3(.62, .86, .90); vec3 sp = topy < 10. ? vec3(.99, .93, .84) : topy < 20. ? vec3(.98, .72, .80) : vec3(.99, .95, .88);
   float base = rel < 9. ? 0. : rel < 17. ? 9. : 17.; float ly = fract((rel - base) / 2.7); vec3 sponge = rel < 9. ? vec3(.30, .14, .07) : rel < 17. ? vec3(.93, .72, .34) : vec3(.93, .50, .56); sponge *= .80 + .36 * n1; sponge *= mix(1., .62, smoothstep(.66, .72, n2)); vec3 fill = rel < 9. ? vec3(.97, .90, .78) : vec3(.75, .05, .12); vec3 fil2 = vec3(.98, .94, .86); float w = (n1 - .5) * .05; vec3 ins = ly > .84 + w ? (ly > .92 + w ? fil2 : fill) : sponge;
   vec3 k = ins; inner = 1.; if (up) { k = ic * (.94 + .08 * n1); inner = 0.; k = mix(k, vec3(1.), .5 * smoothstep(.55, .5, edge) * step(.35, fract(a * r * .5))); } else if (side) { float cb = abs(fract(rel * 1.6 + .12 * n1) - .5) * 2., pl = length(vec2(fract(a * r * .42) - .5, (rel - topy + 3.9) * .42)); k = rel > drip ? ic : sp * (.80 + .13 * smoothstep(0., .5, cb) + .05 * n3); k = mix(k, ic * 1.02, smoothstep(.3, .27, pl)); k = mix(k, ic * .72, smoothstep(.34, .3, pl) * smoothstep(.27, .3, pl)); inner = 0.; } c = mix(c, k, cm); if (inner > .5) N = normalize(N + (vec3(n2, vn(p * 6. + 9. + rel), n1) - .5) * .7); }
 float sh = shade(vW + N * .03);''')
    s=once(s,'c *= lit * mix(.62, 1., max(cut, 1. - L.b)) ;','if (uLk == 1 && cm > .5) { float l1 = max(dot(N, uSun), 0.); lit = uSunC * (.30 + .28 * smoothstep(.1, .16, l1) + .2 * smoothstep(.55, .6, l1)) * mix(.72, 1., sh) + mix(uGnd, uSky, .6) * .55; } c *= lit * mix(.62, 1., max(max(cut, 1. - L.b), cm)); if (cm > .5 && inner < .5) { vec3 vv = normalize(uCam - vW), hh = normalize(vv + uSun); c += uSunC * pow(max(dot(N, hh), 0.), 50.) * .22; }')
    # no real shadows from a cake that keeps changing: a soft round one is worked out instead
    s=once(s,'float shade(vec3 w) {','float ck(vec2 p); float ter(vec2 p);\nfloat cksh(vec3 w) { float s = 1.; vec2 d = uSun.xz / uSun.y; for (int i = 1; i < 9; i++) { float t = float(i) * float(i) * .42 + .3; vec2 q = w.xz + d * t; float y = w.y + t; s = min(s, 1. - smoothstep(0., 1.2, ck(q) + ter(q) - y)); } return s; }\nfloat shade(vec3 w) { if (length(w.xz) < 62. && uSun.y > 0.) { float cs = cksh(w); if (cs < .99) return cs; }')
    s=once(s,'uOwn: t.own ? 1 : 0','uOwn: t.own ? 1 : .3')
    s=once(s,'if (gls > 1.5) { /* water','if (gls > 2.5) { c = vC * 2.2; } else if (gls > 1.5) { /* water')
    s=once(s,'[-.28, -1, .28, -1, .12, 1, -.28, -1, .12, 1, -.12, 1]','[-.8, -.7, .8, -.8, .7, .8, -.8, -.7, .7, .8, -.7, .6]')
    s=once(s,'tone(fog(aK.rgb * l, w)), 1.)','tone(fog(aK.rgb * l, w)), uLk == 0 ? 1. : .0)')
    return s
