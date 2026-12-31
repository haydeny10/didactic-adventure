/* Leaderboards: /api/board/<game>. Kept about a player: a made-up name, their best tries and times, and the last day they played.
   A device proves a name is its own with a random key; only the key's fingerprint is kept. No address, email or account is stored. */
import { bad, clean } from './names.js';
const DAY = 864e5, TOP = 20, DAILY = 400, REPORTS = 3;
/* least: the shortest time each level could take (ms), so impossible scores are refused. bonk: time lost by each failed try */
const GAMES = { 'impossible-crossing': { bonk: 440, mask: 'Mystery Mouse', least: [2394,3289,2714,1947,3289,6673,2299,6099,3321,1947,3416,1564,3480,1947,4342,3257,4055,5045,3416,2139,2299,3321,1884,3608,5109,4278,2107,3800,3257,2937] } };
const TABLES = [
  'CREATE TABLE IF NOT EXISTS board_names(id TEXT PRIMARY KEY, game TEXT NOT NULL, hash TEXT UNIQUE NOT NULL, name TEXT NOT NULL, low TEXT NOT NULL, seen INTEGER NOT NULL, day INTEGER NOT NULL DEFAULT 0, used INTEGER NOT NULL DEFAULT 0, done INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 0, ms INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0, UNIQUE(game, low))',
  'CREATE INDEX IF NOT EXISTS board_all ON board_names(game, done DESC, tries, ms)',
  'CREATE TABLE IF NOT EXISTS board_runs(who TEXT NOT NULL, game TEXT NOT NULL, level INTEGER NOT NULL, a_tries INTEGER NOT NULL, a_ms INTEGER NOT NULL, b_tries INTEGER NOT NULL, b_ms INTEGER NOT NULL, PRIMARY KEY(who, level)) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS board_tries ON board_runs(game, level, a_tries, a_ms)',
  'CREATE INDEX IF NOT EXISTS board_time ON board_runs(game, level, b_ms, b_tries)',
  'CREATE TABLE IF NOT EXISTS board_flags(who TEXT NOT NULL, by TEXT NOT NULL, PRIMARY KEY(who, by)) WITHOUT ROWID'
];
/* at most 40 requests a minute from one address, counted in memory only and forgotten every minute, never stored. (Cloudflare's own "ratelimits" setting was in wrangler.jsonc when the release of 31 Dec 2026 failed.) */
let minute = 0, seen = new Map();
const busy = ip => { const m = Math.floor(Date.now() / 6e4); if (m !== minute) { minute = m; seen = new Map(); } const n = (seen.get(ip) || 0) + 1; seen.set(ip, n); return n > 40; };
class No extends Error { constructor(status, why) { super(why); this.status = status; } }
const b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sha = async s => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
const reply = (v, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const whole = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
let ready; const prepare = db => ready || (ready = db.batch(TABLES.map(t => db.prepare(t))).catch(e => { ready = null; throw e; }));

/* one list, best first. level 0 is the whole game */
async function list(db, game, G, level, by, me) {
  const q = !level ? ['SELECT id, name, hidden, done, tries, ms FROM board_names WHERE game = ?1 AND done > 0 ORDER BY done DESC, tries, ms LIMIT ' + TOP, [game]]
    : by === 'time' ? ['SELECT n.id, n.name, n.hidden, r.b_tries AS tries, r.b_ms AS ms FROM board_runs r JOIN board_names n ON n.id = r.who WHERE r.game = ?1 AND r.level = ?2 ORDER BY r.b_ms, r.b_tries LIMIT ' + TOP, [game, level]]
    : ['SELECT n.id, n.name, n.hidden, r.a_tries AS tries, r.a_ms AS ms FROM board_runs r JOIN board_names n ON n.id = r.who WHERE r.game = ?1 AND r.level = ?2 ORDER BY r.a_tries, r.a_ms LIMIT ' + TOP, [game, level]];
  const rows = (await db.prepare(q[0]).bind(...q[1]).all()).results.map(r => ({ id: r.id, name: r.hidden ? G.mask : r.name, done: r.done, tries: r.tries, ms: r.ms, me: !!me && r.id === me.id }));
  let mine = null;
  if (me) { // counts at most 1000 better players, so a full board stays cheap
    const s = level ? await db.prepare('SELECT * FROM board_runs WHERE who = ? AND level = ?').bind(me.id, level).first() : me.done ? me : null;
    if (s) {
      const c = !level ? db.prepare('SELECT COUNT(*) AS n FROM (SELECT 1 FROM board_names WHERE game = ?1 AND (done > ?2 OR (done = ?2 AND (tries, ms) < (?3, ?4))) LIMIT 1000)').bind(game, s.done, s.tries, s.ms)
        : by === 'time' ? db.prepare('SELECT COUNT(*) AS n FROM (SELECT 1 FROM board_runs WHERE game = ?1 AND level = ?2 AND (b_ms, b_tries) < (?3, ?4) LIMIT 1000)').bind(game, level, s.b_ms, s.b_tries)
        : db.prepare('SELECT COUNT(*) AS n FROM (SELECT 1 FROM board_runs WHERE game = ?1 AND level = ?2 AND (a_tries, a_ms) < (?3, ?4) LIMIT 1000)').bind(game, level, s.a_tries, s.a_ms);
      mine = { rank: (await c.first()).n + 1, done: s.done, tries: !level ? s.tries : by === 'time' ? s.b_tries : s.a_tries, ms: !level ? s.ms : by === 'time' ? s.b_ms : s.a_ms };
    }
  }
  return { rows, mine, name: me ? me.name : null };
}
const wipe = (db, id) => ['board_runs WHERE who', 'board_flags WHERE who', 'board_names WHERE id'].map(t => db.prepare(`DELETE FROM ${t} = ?`).bind(id));

async function answer(req, env) {
  const url = new URL(req.url), [game, act = ''] = url.pathname.slice(11).split('/'), G = Object.hasOwn(GAMES, game) && GAMES[game], db = env.DB;
  if (!G) throw new No(404, 'not-found'); if (!db) throw new No(503, 'not-set-up');
  if (req.headers.get('x-pixel-pocket') !== '1') throw new No(403, 'not-here');
  const from = req.headers.get('origin'); if (from ? from !== url.origin : req.method !== 'GET') throw new No(403, 'not-here');
  if (busy(req.headers.get('cf-connecting-ip') || 'x')) throw new No(429, 'slow-down');
  await prepare(db);
  const key = req.headers.get('x-board-key') || ''; if (key && !/^[\w-]{20,64}$/.test(key)) throw new No(400, 'bad-request');
  const hash = key && await sha(game + ':' + key), me = hash ? await db.prepare('SELECT * FROM board_names WHERE hash = ?').bind(hash).first() : null;
  if (req.method === 'GET' && !act) { const l = +(url.searchParams.get('level') || 0); if (!whole(l, 0, G.least.length)) throw new No(400, 'bad-request'); return reply(await list(db, game, G, l, url.searchParams.get('by'), me)); }
  if (req.method !== 'POST') throw new No(404, 'not-found'); if (!hash) throw new No(400, 'bad-request');
  const text = await req.text(); if (text.length > 5000) throw new No(413, 'too-big'); let b; try { b = JSON.parse(text); } catch (e) {} if (!b || typeof b !== 'object') throw new No(400, 'bad-request');
  const now = Date.now(), today = Math.floor(now / DAY);
  if (act === 'name') {
    const name = clean(b.name), why = bad(name); if (why) throw new No(400, why); const low = name.toLowerCase().replace(/[ _]/g, '');
    if (me && me.name === name) return reply({ name });
    const used = me && me.day === today ? me.used : 0; if (used + 20 > DAILY) throw new No(429, 'slow-down');
    try {
      if (me) await db.batch([db.prepare('UPDATE board_names SET name = ?, low = ?, seen = ?, hidden = 0, day = ?, used = ? WHERE id = ?').bind(name, low, now, today, used + 20, me.id), db.prepare('DELETE FROM board_flags WHERE who = ?').bind(me.id)]);
      else await db.prepare('INSERT INTO board_names(id, game, hash, name, low, seen) VALUES(?, ?, ?, ?, ?, ?)').bind(b64(crypto.getRandomValues(new Uint8Array(9))), game, hash, name, low, now).run();
    } catch (e) { if (/UNIQUE/i.test(e.message)) throw new No(409, 'taken'); throw e; }
    return reply({ name });
  }
  if (act === 'report') {
    const who = typeof b.id === 'string' && await db.prepare('SELECT id FROM board_names WHERE id = ? AND game = ?').bind(b.id, game).first(); if (!who) throw new No(404, 'not-found');
    await db.batch([db.prepare('INSERT OR IGNORE INTO board_flags(who, by) VALUES(?, ?)').bind(who.id, hash), db.prepare('UPDATE board_names SET hidden = 1 WHERE id = ?1 AND (SELECT COUNT(*) FROM board_flags WHERE who = ?1) >= ?2').bind(who.id, REPORTS)]);
    return reply({ ok: true });
  }
  if (!me) throw new No(404, 'no-name');
  if (act === 'forget') { await db.batch(wipe(db, me.id)); return reply({ ok: true }); }
  if (act === 'score') {
    const runs = b.runs, used = me.day === today ? me.used : 0;
    if (!Array.isArray(runs) || !runs.length || runs.length > G.least.length || !runs.every(r => Array.isArray(r) && r.length === 5 && whole(r[0], 1, G.least.length) && [1, 3].every(i => whole(r[i], 1, 99999) && whole(r[i + 1], G.least[r[0] - 1] + G.bonk * (r[i] - 1), 1e9)))) throw new No(400, 'bad-score');
    if (used + runs.length > DAILY) throw new No(429, 'slow-down');
    const A = '(excluded.a_tries, excluded.a_ms) < (board_runs.a_tries, board_runs.a_ms)', B = '(excluded.b_ms, excluded.b_tries) < (board_runs.b_ms, board_runs.b_tries)', set = (c, t) => `${c} = CASE WHEN ${t} THEN excluded.${c} ELSE board_runs.${c} END`;
    await db.batch([...runs.map(r => db.prepare(`INSERT INTO board_runs(who, game, level, a_tries, a_ms, b_tries, b_ms) VALUES(?, ?, ?, ?, ?, ?, ?) ON CONFLICT(who, level) DO UPDATE SET ${set('a_tries', A)}, ${set('a_ms', A)}, ${set('b_tries', B)}, ${set('b_ms', B)}`).bind(me.id, game, ...r)),
      db.prepare('UPDATE board_names SET seen = ?2, day = ?3, used = ?4, (done, tries, ms) = (SELECT COUNT(*), COALESCE(SUM(a_tries), 0), COALESCE(SUM(a_ms), 0) FROM board_runs WHERE who = ?1) WHERE id = ?1').bind(me.id, now, today, used + runs.length)]);
    return reply({ ok: true });
  }
  throw new No(404, 'not-found');
}
export async function board(req, env) { try { return await answer(req, env); } catch (e) { if (e instanceof No) return reply({ error: e.message }, e.status); console.error(e); return reply({ error: 'oops' }, 500); } }
/* once a week: names nobody has played under for two years */
export async function tidy(db) { await prepare(db); const old = (await db.prepare('SELECT id FROM board_names WHERE seen < ? LIMIT 50').bind(Date.now() - 730 * DAY).all()).results; for (const o of old) await db.batch(wipe(db, o.id)); }
