/* Live canoe race rooms: one Durable Object per room code. Answers /api/race/*.
   Nothing about a person is kept: names are picked from lists by number, there is no typing, and a room is wiped a few hours after its last player leaves.
   The race lives in memory only while it runs; the rest of the time the room sleeps with its sockets open and costs nothing. */
import { DurableObject } from 'cloudflare:workers';
import { sail, when, phase, LIMIT } from './race-rules.js';
const ABC = 'BCDFGHJKMNPQRTVWXYZ2346789', SEATS = 4, ADJ = 24, ANI = 24, FACES = 8, CHEERS = 6, HOURS = 3;
const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const int = (v, n) => Number.isInteger(v) && v >= 0 && v < n;

export async function race(req, env) {
  const url = new URL(req.url), from = req.headers.get('origin'); if (from && from !== url.origin) return json({ error: 'other-site' }, 403);
  if (!env.RACE) return json({ error: 'closed' }, 503);
  if (url.pathname === '/api/race/new' && req.method === 'POST') {
    for (let i = 0; i < 4; i++) { const code = [...crypto.getRandomValues(new Uint8Array(5))].map(b => ABC[b % ABC.length]).join(''); if (await env.RACE.get(env.RACE.idFromName(code)).open(code)) return json({ code }); }
    return json({ error: 'busy' }, 503);
  }
  const m = url.pathname.match(/^\/api\/race\/([A-Z0-9]{5})$/); if (!m || [...m[1]].some(c => !ABC.includes(c))) return json({ error: 'no-room' }, 404);
  if (req.headers.get('upgrade') !== 'websocket') return json({ error: 'socket-only' }, 426);
  return env.RACE.get(env.RACE.idFromName(m[1])).fetch(req);
}

export class RaceRoom extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.race = null; this.busy = new Map(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('k', 'k')); }
  async open(code) { if (await this.ctx.storage.get('code')) return false; await this.ctx.storage.put('code', code); await this.ctx.storage.setAlarm(Date.now() + HOURS * 36e5); return true; }
  async alarm() { if (this.crew().length) await this.ctx.storage.setAlarm(Date.now() + HOURS * 36e5); else { for (const w of this.ctx.getWebSockets()) w.close(1000, 'bye'); await this.ctx.storage.deleteAll(); } }
  async fetch() {
    const { 0: mine, 1: ws } = new WebSocketPair(), code = await this.ctx.storage.get('code'); this.ctx.acceptWebSocket(ws);
    if (!code) { this.tell(ws, { a: 'none' }); ws.close(4004, 'no-room'); } else if (this.ctx.getWebSockets().length > SEATS * 3) { this.tell(ws, { a: 'full' }); ws.close(4003, 'full'); }
    return new Response(null, { status: 101, webSocket: mine });
  }
  who(ws) { return ws.deserializeAttachment(); }
  crew() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && this.who(w)).sort((a, b) => this.who(a).lane - this.who(b).lane); }
  tell(ws, d) { try { ws.send(JSON.stringify(d)); } catch (e) { /* it has gone */ } }
  all(d) { const s = JSON.stringify(d); for (const w of this.crew()) try { w.send(s); } catch (e) { /* it has gone */ } }
  list(skip) { const l = this.crew().filter(w => w !== skip).map(w => { const p = this.who(w); return { id: p.id, lane: p.lane, n: p.n, f: p.f }; }); for (const w of this.crew()) if (w !== skip) this.tell(w, { a: 'room', me: this.who(w).id, list: l, on: !!this.race }); }
  start() { const r = this.race; return { a: 'go', at: r.at, now: Date.now(), crew: r.crew.map(({ k, ...c }) => c) }; }

  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > 300) return ws.close(4000, 'bad');
    const now = Date.now(), b = this.busy.get(ws) || { s: 0, n: 0 }; if (now - b.s > 2000) { b.s = now; b.n = 0; } this.busy.set(ws, b); if (++b.n > 40) return ws.close(4000, 'too fast');
    let m; try { m = JSON.parse(text); } catch (e) { return ws.close(4000, 'bad'); } if (!m || typeof m !== 'object') return ws.close(4000, 'bad');
    const me = this.who(ws), r = this.race;
    if (m.a === 'ping') return this.tell(ws, { a: 'pong', c: +m.c || 0, s: now });
    if (m.a === 'hi') {
      if (me) return; if (typeof m.k !== 'string' || !/^[a-z0-9]{12,32}$/.test(m.k) || !Array.isArray(m.n) || !int(m.n[0], ADJ) || !int(m.n[1], ANI) || !int(m.f, FACES)) return ws.close(4000, 'bad');
      /* the same phone coming back takes its old seat again */
      let id, lane; for (const w of this.crew()) { const o = this.who(w); if (o.k === m.k) { id = o.id; lane = o.lane; w.serializeAttachment(null); w.close(4001, 'moved'); } }
      const seat = r && r.crew.find(c => c.k === m.k); if (id === undefined && seat) { id = seat.id; lane = seat.lane; }
      const used = new Set(this.crew().map(w => this.who(w).lane)); if (lane === undefined || used.has(lane)) { lane = [0, 1, 2, 3].find(l => !used.has(l) && !(r && r.crew.some(c => c.lane === l && !c.bot))); if (lane === undefined) lane = [0, 1, 2, 3].find(l => !used.has(l)); id = crypto.getRandomValues(new Uint32Array(1))[0]; }
      if (lane === undefined) { this.tell(ws, { a: 'full' }); return ws.close(4003, 'full'); }
      ws.serializeAttachment({ id, lane, k: m.k, n: [m.n[0], m.n[1]], f: m.f }); this.list(); if (r) this.tell(ws, this.start()); return;
    }
    if (!me) return;
    if (m.a === 'cheer') { if (int(m.i, CHEERS) && now - (b.cheer || 0) > 900) { b.cheer = now; this.all({ a: 'cheer', id: me.id, i: m.i }); } return; }
    if (m.a === 'go' && !r) return this.begin(now);
    if (m.a === 's' && r) {
      const c = r.crew.find(c => c.id === me.id && !c.bot), t = +m.t, real = (now - r.at) / 1000;
      if (!c || !(t >= 0) || t > real + .25 || t < real - 1.5 || t <= (c.st[c.st.length - 1] || 0) + .09 || c.st.length > 400 || sail(c.st, t).done) return this.tell(ws, { a: 'no', t: m.t });
      c.st.push(t); for (const w of this.crew()) if (w !== ws) this.tell(w, { a: 's', id: me.id, t });
    }
  }
  begin(now) {
    const crew = this.crew().map(w => { const p = this.who(w); return { id: p.id, lane: p.lane, n: p.n, f: p.f, k: p.k, st: [] }; }), full = new Set(crew.map(c => c.lane));
    let b = 0; for (let l = 0; l < SEATS; l++) if (!full.has(l)) { crew.push({ id: -1 - b, lane: l, bot: b, st: this.robot(.2 + Math.random() * .45) }); b++; }
    this.race = { at: now + 4200, crew }; this.all(this.start()); clearInterval(this.clock); this.clock = setInterval(() => this.look(), 200);
  }
  /* a computer paddler's whole race, thought up at the start */
  robot(skill) { const st = []; for (let n = 0; when(n) < LIMIT; n++) { const q = Math.random(); if (q > .97) continue; st.push(+when(n + (q < skill ? .86 + Math.random() * .08 : q < .93 ? .73 + Math.random() * .1 : .5)).toFixed(3)); } return st; }
  look() {
    const r = this.race; if (!r) return clearInterval(this.clock); const t = (Date.now() - r.at) / 1000, here = new Set(this.crew().map(w => this.who(w).id)); if (t < 0 && here.size) return;
    const people = r.crew.filter(c => !c.bot && c.bot !== 0 && here.has(c.id)), late = Math.max(0, t - .4);
    if (people.length && t < LIMIT && !people.every(c => sail(c.st, late).done)) return;
    clearInterval(this.clock); this.race = null;
    const res = r.crew.map(c => { const s = sail(c.st, LIMIT); const ok = s.done && (c.bot !== undefined || s.done <= t); return { id: c.id, t: ok ? +s.done.toFixed(2) : 0, x: Math.round(sail(c.st, Math.max(0, t)).x) }; }).sort((a, b) => (a.t || 1e6 - a.x) - (b.t || 1e6 - b.x));
    this.all({ a: 'end', res }); this.list();
  }
  webSocketClose(ws) { this.busy.delete(ws); try { ws.close(); } catch (e) { /* already shut */ } this.list(ws); }
  webSocketError(ws) { this.busy.delete(ws); this.list(ws); }
}
