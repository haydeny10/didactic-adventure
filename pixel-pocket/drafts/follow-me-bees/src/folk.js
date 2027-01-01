/* Toy People in a walk-around game. Needs people.js, and from the game: feet(o, dt, k, w), gy(x, z), T, lite, cam, A4, mm, tp3.
   person(o, c, q, dt, k)   o: {x, z, a, v}   c: from TOY.look
   q.seat: a place to sit (at the hips)   q.hands / q.foot: what to hold and stand on   q.carry: a basket in front   q.wave   q.still: no steps
   q.lean, q.look, q.nod, q.face. Gives back a place at the middle of the body, for baskets and packs; o.L and o.R are the hands (the palm is at 0, -.36, .05) */
const person = (o, c, q = {}, dt = .016, k = 1.06) => { const v = o.v || 0, go = v > .15, sz = k * .98, f = q.foot || q.seat || q.still ? null : feet(o, dt, k * .82, .13 * sz), y0 = q.seat ? 0 : f ? (f[0].p[1] + f[1].p[1]) / 2 : o.y || 0; o.hy = o.hy === undefined || q.seat || !f ? y0 : mix(o.hy, y0, min(1, dt * 10));
  const B = q.seat ? mm(q.seat, A4(0, -.55, 0, 0, 0, 0, .98)) : A4(o.x, o.hy, o.z, o.a, 0, 0, sz), run = min(1, v / 6), s = [-1, 1], m = mm(B, A4(0, .74, 0)), near = hypot(B[12] - cam.p[0], B[13] - cam.p[1], B[14] - cam.p[2]) < (lite ? 13 : 19);
  let hands = q.hands; if (q.carry) hands = s.map(i => tp3(m, i * .2, .2, .4));
  const g = toy(B, c, { t: T + (o.i || 0) * 1.7, walk: go ? clamp(v / 4.5, .4, 1.05) : 0, ph: ((o.ph || 0) - .2) * TAU, pose: q.seat ? 'sit' : q.wave && !go ? 'wave' : go ? 'walk' : 'stand', hands, feet: q.foot ? q.foot.map(p => [p[0], p[1] - .1, p[2]]) : f ? f.map(e => [e.p[0], e.p[1] + e.up, e.p[2]]) : null, lean: (q.lean || 0) + run * .05, look: q.look || 0, nod: q.nod || 0, face: q.face || (q.wave ? 'grin' : 'smile'), lo: q.lo === undefined ? !near : q.lo, still: q.seat && !go });
  o.L = g.L; o.R = g.R; return mm(g.U, A4(0, .74, 0)); };
