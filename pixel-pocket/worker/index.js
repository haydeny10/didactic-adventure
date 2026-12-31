/* Pixel Pocket accounts: sign in with Google, players, and saved games. Answers /api/* only; every other address is a plain site file.
   Needs: DB (a D1 database), GOOGLE_CLIENT_ID (public). The tables are made the first time it runs.
   Kept about a person: Google's account number, nicknames, a picture choice and game saves. Never a name, email or photo. */
import { race, RaceRoom } from './race.js';
import { board, tidy } from './board.js';
export { RaceRoom };
const DAY = 864e5, SESSION = 180 * DAY, MAX_PLAYERS = 6, MAX_BODY = 1.6e6, MAX_VALUE = 9e5, MAX_TOTAL = 3e6, MAX_KEYS = 3000, DAILY_KEYS = 4000, FACES = 12;
const TABLES = [
  'CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY, google TEXT UNIQUE NOT NULL, seen INTEGER NOT NULL, day INTEGER NOT NULL DEFAULT 0, used INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, account TEXT NOT NULL, ends INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS sessions_account ON sessions(account)',
  'CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY, account TEXT NOT NULL, nick TEXT NOT NULL, face INTEGER NOT NULL, rev INTEGER NOT NULL DEFAULT 0)',
  'CREATE INDEX IF NOT EXISTS players_account ON players(account)',
  'CREATE TABLE IF NOT EXISTS saves(player TEXT NOT NULL, k TEXT NOT NULL, v TEXT, rev INTEGER NOT NULL, PRIMARY KEY(player, k)) WITHOUT ROWID'
];

class Stop extends Error { constructor(status, why) { super(why); this.status = status; } }
const enc = new TextEncoder();
const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const random = n => b64(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s))));
const cookieOf = (req, name) => { const m = (req.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(name + '=')); return m ? m.slice(name.length + 1) : ''; };
const cookie = (name, v, age, open) => `${name}=${v}; Path=/; Max-Age=${age}; Secure; SameSite=Lax${open ? '' : '; HttpOnly'}`;
const reply = (data, status = 200, cookies = []) => { const h = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); cookies.forEach(c => h.append('set-cookie', c)); return new Response(JSON.stringify(data), { status, headers: h }); };
const signedOut = () => [cookie('__Host-pps', '', 0), cookie('pp-in', '', 0, true)];

let ready;
const prepare = db => ready || (ready = db.batch(TABLES.map(t => db.prepare(t))).catch(e => { ready = null; throw e; }));

async function body(req) {
  if (+req.headers.get('content-length') > MAX_BODY) throw new Stop(413, 'too-big');
  const text = await req.text(); if (text.length > MAX_BODY) throw new Stop(413, 'too-big');
  let v; try { v = JSON.parse(text || '{}'); } catch (e) { throw new Stop(400, 'bad-request'); }
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Stop(400, 'bad-request'); return v;
}

/* Google's signed note says who signed in. Check the signature, who it is for, when it ends, and that it answers our own one-time number. */
let keys = { at: 0, list: [] };
async function googleKey(kid, env) {
  const find = () => keys.list.find(k => k.kid === kid);
  if ((!find() && Date.now() - keys.at > 6e4) || Date.now() - keys.at > 36e5) {
    const r = await fetch(env.GOOGLE_KEYS_URL || 'https://www.googleapis.com/oauth2/v3/certs'); if (!r.ok) throw new Stop(503, 'google-busy');
    keys = { at: Date.now(), list: (await r.json()).keys || [] };
  }
  return find();
}
async function checkGoogle(token, nonce, env) {
  const bad = () => new Stop(401, 'google-no'), part = String(token || '').split('.'); if (part.length !== 3 || token.length > 5000 || !nonce) throw bad();
  let head, who; try { head = JSON.parse(new TextDecoder().decode(unb64(part[0]))); who = JSON.parse(new TextDecoder().decode(unb64(part[1]))); } catch (e) { throw bad(); }
  if (head.alg !== 'RS256') throw bad(); const jwk = await googleKey(head.kid, env); if (!jwk) throw bad();
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  let ok = false; try { ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64(part[2]), enc.encode(part[0] + '.' + part[1])); } catch (e) { throw bad(); }
  const now = Date.now() / 1000;
  if (!ok || who.aud !== env.GOOGLE_CLIENT_ID || !['accounts.google.com', 'https://accounts.google.com'].includes(who.iss) || !(who.exp > now - 30) || !(who.iat < now + 300) || who.nonce !== nonce || typeof who.sub !== 'string' || !who.sub) throw bad();
  return who.sub;
}

async function signedIn(req, db) {
  const t = cookieOf(req, '__Host-pps'); if (!t) throw new Stop(401, 'signed-out');
  const hash = await sha(t), s = await db.prepare('SELECT s.account AS id, s.ends, a.seen, a.day, a.used FROM sessions s JOIN accounts a ON a.id = s.account WHERE s.hash = ?').bind(hash).first();
  if (!s || s.ends < Date.now()) throw new Stop(401, 'signed-out');
  s.hash = hash; if (s.seen < Date.now() - DAY) { await db.batch([db.prepare('UPDATE accounts SET seen = ? WHERE id = ?').bind(Date.now(), s.id), db.prepare('UPDATE sessions SET ends = ? WHERE hash = ?').bind(Date.now() + SESSION, hash)]); s.renew = t; }
  return s;
}
const players = async (db, account) => (await db.prepare('SELECT id, nick, face FROM players WHERE account = ? ORDER BY rowid').bind(account).all()).results;
const nickname = v => { const n = String(v || '').normalize('NFC').replace(/[^\p{L}\p{N} _\-!.]/gu, '').replace(/\s+/g, ' ').trim(); if (!n || [...n].length > 12) throw new Stop(400, 'nickname'); return n; };
const face = v => { if (!Number.isInteger(v) || v < 0 || v >= FACES) throw new Stop(400, 'bad-request'); return v; };
const own = async (db, account, id) => { const p = typeof id === 'string' && await db.prepare('SELECT id, rev FROM players WHERE id = ? AND account = ?').bind(id, account).first(); if (!p) throw new Stop(404, 'no-player'); return p; };

/* One round trip: take the saves this device changed, unless another device changed the same one since (then send that back so the device can choose), and send everything new. */
async function sync(db, me, b) {
  const p = await own(db, me.id, b.player), since = Number.isInteger(b.since) && b.since >= 0 ? b.since : 0, put = Array.isArray(b.put) ? b.put : [];
  if (put.length > MAX_KEYS || put.some(r => !Array.isArray(r) || typeof r[0] !== 'string' || !r[0] || r[0].length > 200 || !(r[1] === null || (typeof r[1] === 'string' && r[1].length <= MAX_VALUE)))) throw new Stop(400, 'bad-request');
  const fresh = db.prepare('SELECT k, v, rev FROM saves WHERE player = ? AND rev > ?').bind(p.id, since);
  if (!put.length) { const rows = (await fresh.all()).results; return { rev: Math.max(since, p.rev), put: 0, rows: rows.map(r => [r.k, r.v]) }; }
  const today = Math.floor(Date.now() / DAY), used = me.day === today ? me.used : 0; if (used + put.length > DAILY_KEYS) throw new Stop(429, 'slow-down');
  const sum = await db.prepare('SELECT COALESCE(SUM(LENGTH(v)), 0) AS size, COUNT(*) AS n FROM saves WHERE player = ?').bind(p.id).first();
  if (sum.size + put.reduce((n, r) => n + (r[1] || '').length, 0) > MAX_TOTAL + MAX_VALUE || sum.n + put.length > MAX_KEYS * 2) throw new Stop(413, 'full');
  const out = await db.batch([
    db.prepare('UPDATE players SET rev = rev + 1 WHERE id = ? RETURNING rev').bind(p.id),
    db.prepare("INSERT INTO saves(player, k, v, rev) SELECT ?1, json_extract(j.value, '$[0]'), json_extract(j.value, '$[1]'), (SELECT rev FROM players WHERE id = ?1) FROM json_each(?2) j WHERE true ON CONFLICT(player, k) DO UPDATE SET v = excluded.v, rev = excluded.rev WHERE saves.rev <= ?3").bind(p.id, JSON.stringify(put), since),
    fresh,
    db.prepare('UPDATE accounts SET day = ?, used = ? WHERE id = ?').bind(today, used + put.length, me.id)
  ]);
  const rev = out[0].results[0].rev, rows = out[2].results.filter(r => r.rev !== rev);
  return { rev, rows: rows.map(r => [r.k, r.v]) };
}
const wipePlayer = (db, id) => [db.prepare('DELETE FROM saves WHERE player = ?').bind(id), db.prepare('DELETE FROM players WHERE id = ?').bind(id)];
const wipeAccount = (db, id) => [db.prepare('DELETE FROM saves WHERE player IN (SELECT id FROM players WHERE account = ?)').bind(id), ...['players WHERE account', 'sessions WHERE account', 'accounts WHERE id'].map(t => db.prepare(`DELETE FROM ${t} = ?`).bind(id))];

async function api(req, env) {
  const url = new URL(req.url), way = req.method + ' ' + url.pathname.slice(4), db = env.DB;
  if (!db || !env.GOOGLE_CLIENT_ID) throw new Stop(503, 'not-set-up');
  /* only our own pages may ask: other sites cannot send this header or this origin */
  if (req.headers.get('x-pixel-pocket') !== '1') throw new Stop(403, 'not-here');
  const from = req.headers.get('origin'); if (from ? from !== url.origin : req.method !== 'GET') throw new Stop(403, 'not-here');
  if (way === 'POST /nonce') { const n = random(24); return reply({ nonce: await sha(n) }, 200, [cookie('__Host-ppn', n, 900)]); }
  await prepare(db);
  if (way === 'POST /login') {
    const b = await body(req), raw = cookieOf(req, '__Host-ppn'); if (b.adult !== true) throw new Stop(400, 'adult');
    const google = await checkGoogle(b.credential, raw && await sha(raw), env), token = random(32), now = Date.now();
    await db.prepare('INSERT INTO accounts(id, google, seen) VALUES(?, ?, ?) ON CONFLICT(google) DO UPDATE SET seen = excluded.seen').bind(random(12), google, now).run();
    const a = await db.prepare('SELECT id FROM accounts WHERE google = ?').bind(google).first();
    await db.batch([db.prepare('DELETE FROM sessions WHERE account = ? AND ends < ?').bind(a.id, now), db.prepare('INSERT INTO sessions(hash, account, ends) VALUES(?, ?, ?)').bind(await sha(token), a.id, now + SESSION)]);
    return reply({ players: await players(db, a.id) }, 200, [cookie('__Host-pps', token, SESSION / 1000), cookie('pp-in', '1', SESSION / 1000, true), cookie('__Host-ppn', '', 0)]);
  }
  if (way === 'POST /logout') { const t = cookieOf(req, '__Host-pps'); if (t) await db.prepare('DELETE FROM sessions WHERE hash = ?').bind(await sha(t)).run(); return reply({ ok: true }, 200, signedOut()); }
  const me = await signedIn(req, db), renew = me.renew ? [cookie('__Host-pps', me.renew, SESSION / 1000), cookie('pp-in', '1', SESSION / 1000, true)] : [];
  if (way === 'GET /me') return reply({ players: await players(db, me.id) }, 200, renew);
  const b = await body(req);
  if (way === 'POST /sync') return reply(await sync(db, me, b), 200, renew);
  if (way === 'POST /player') {
    const id = random(12), nick = nickname(b.nick), f = face(b.face);
    const r = await db.prepare('INSERT INTO players(id, account, nick, face) SELECT ?1, ?2, ?3, ?4 WHERE (SELECT COUNT(*) FROM players WHERE account = ?2) < ?5').bind(id, me.id, nick, f, MAX_PLAYERS).run();
    if (!r.meta.changes) throw new Stop(409, 'too-many'); return reply({ id, players: await players(db, me.id) }, 200, renew);
  }
  if (way === 'POST /player/edit') { const p = await own(db, me.id, b.player); await db.prepare('UPDATE players SET nick = ?, face = ? WHERE id = ?').bind(nickname(b.nick), face(b.face), p.id).run(); return reply({ players: await players(db, me.id) }, 200, renew); }
  if (way === 'POST /player/delete') { const p = await own(db, me.id, b.player); await db.batch(wipePlayer(db, p.id)); return reply({ players: await players(db, me.id) }, 200, renew); }
  if (way === 'POST /logout/all') { await db.prepare('DELETE FROM sessions WHERE account = ?').bind(me.id).run(); return reply({ ok: true }, 200, signedOut()); }
  if (way === 'POST /account/delete') { await db.batch(wipeAccount(db, me.id)); return reply({ ok: true }, 200, signedOut()); }
  throw new Stop(404, 'not-found');
}

export default {
  async fetch(req, env) {
    if (!new URL(req.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (new URL(req.url).pathname.startsWith('/api/race/')) { try { return await race(req, env); } catch (e) { console.error(e); return reply({ error: 'oops' }, 500); } }
    if (new URL(req.url).pathname.startsWith('/api/board/')) return board(req, env);
    try { return await api(req, env); }
    catch (e) { if (e instanceof Stop) return reply({ error: e.message }, e.status, e.message === 'signed-out' ? signedOut() : []); console.error(e); return reply({ error: 'oops' }, 500); }
  },
  /* once a week: forget ended sign-ins, and accounts nobody has used for two years */
  async scheduled(event, env) {
    if (!env.DB) return; await prepare(env.DB); const now = Date.now();
    await env.DB.prepare('DELETE FROM sessions WHERE ends < ?').bind(now).run();
    const old = (await env.DB.prepare('SELECT id FROM accounts WHERE seen < ? LIMIT 10').bind(now - 730 * DAY).all()).results; for (const a of old) await env.DB.batch(wipeAccount(env.DB, a.id));
    await tidy(env.DB);
  }
};
