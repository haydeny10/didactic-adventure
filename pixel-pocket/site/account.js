/* Pixel Pocket accounts: the "Save my games" button, the account window, and keeping each player's saves the same on every device.
   Does nothing at all until GOOGLE_ID is filled in. Nothing is loaded from Google until a grown-up ticks the box. */
(() => {
  'use strict';
  const GOOGLE_ID = '230169356726-nd3lq1gcg88b83mjue77sskj4at7h3c9.apps.googleusercontent.com', DEMO = window.PP_DEMO;            // DEMO: used only by the test page
  if ((!GOOGLE_ID && !DEMO) || (!DEMO && (window.top !== window || window.claude))) return;
  const FACES = ['Fox', 'Cat', 'Dog', 'Panda', 'Frog', 'Penguin', 'Lion', 'Rabbit', 'Koala', 'Tiger', 'Owl', 'Pig'];
  const STATE = 'ppc-state', FAVS = 'pixelpocket-saved', CHUNK = 7e5, BIGGEST = 9e5;
  const DEVICE = k => k.startsWith('ppc-') || k === 'pp-muted' || k === FAVS + '-test';   // stays on this device
  const store = (() => { try { const s = localStorage; s.getItem('x'); return s; } catch (e) { return null; } })(); if (!store) return;

  /* ---- talking to the server ---- */
  async function ask(path, data, leaving) {
    if (DEMO) return DEMO(path, data || {});
    const r = await fetch('/api' + path, { method: path === '/me' ? 'GET' : 'POST', credentials: 'same-origin', keepalive: !!leaving, headers: { 'x-pixel-pocket': '1', 'content-type': 'application/json' }, body: path === '/me' ? undefined : JSON.stringify(data || {}) });
    const v = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(v.error || 'oops'), { why: v.error || 'oops' }); return v;
  }
  const restart = () => DEMO ? DEMO.reload() : location.reload();
  const signedIn = () => DEMO ? DEMO.in : /(?:^|; )pp-in=1/.test(document.cookie);

  /* ---- saves ---- */
  const hash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  const load = () => { try { const s = JSON.parse(store.getItem(STATE)); if (s && s.player && s.base) return s; } catch (e) {} return null; };
  const keep = s => { s ? store.setItem(STATE, JSON.stringify(s)) : store.removeItem(STATE); };
  const mine = () => { const o = {}; for (let i = 0; i < store.length; i++) { const k = store.key(i); if (!DEVICE(k)) o[k] = store.getItem(k); } return o; };
  const wipe = () => Object.keys(mine()).forEach(k => store.removeItem(k));

  /* The same game was played on two devices before they could swap saves: keep the one with more done in it. */
  function amount(text) { let n = 0; const go = (v, d) => { if (d > 12) return; if (typeof v === 'number') { if (v && Math.abs(v) < 1e11) n += 1 + Math.log1p(Math.abs(v)); } else if (v === true) n += 2; else if (typeof v === 'string') { if (v && !isNaN(v)) go(+v, d + 1); else n += Math.min(5, v.length / 20); } else if (v && typeof v === 'object') for (const k in v) go(v[k], d + 1); }; try { go(JSON.parse(text), 0); } catch (e) { n = text.length / 20; } return n; }
  function pick(k, here, there) {
    if (here == null) return there; if (there == null) return here;
    if (k === FAVS) try { const a = JSON.parse(here), b = JSON.parse(there); for (const id in b) { const x = a[id], y = b[id]; a[id] = x ? { fav: (x.ft || 0) >= (y.ft || 0) ? x.fav : y.fav, ft: Math.max(x.ft || 0, y.ft || 0), t: Math.max(x.t || 0, y.t || 0) } : y; } return JSON.stringify(a); } catch (e) {}
    return amount(there) > amount(here) ? there : here;
  }

  let busy = null, first = true, asked = 0, again = false, status = '';
  const playing = () => [...document.querySelectorAll('iframe')].filter(f => /\/games\//.test(f.src));
  const sync = leaving => busy ? (again = true, busy) : (busy = (navigator.locks && !leaving && !DEMO ? navigator.locks.request('ppc', () => run(leaving)) : run(leaving)).finally(() => { busy = null; if (again) { again = false; later(500); } }));
  const full = async () => { while (busy) await busy; return sync(); };
  /* put running games away before swapping saves, or they write their old numbers back; the answer opens them again */
  const quiet = async () => { const open = playing().map(f => [f, f.src]); if (open.length) { open.forEach(x => { x[0].src = 'about:blank'; }); await new Promise(z => setTimeout(z, 200)); } return () => open.forEach(x => { x[0].src = x[1]; }); };
  async function run(leaving) {
    let s = load(); if (!s || !signedIn()) return false;
    try {
      for (let turn = 0; turn < 20; turn++) {
        /* what changed here since last time. The first call of a page only collects, so a game never starts on old saves */
        const now = mine(), put = []; let size = 0, more = false, tooBig = false;
        if (!first) for (const k of new Set([...Object.keys(now), ...Object.keys(s.base)])) {
          const v = k in now ? now[k] : null, h = v === null ? 0 : hash(v); if ((s.base[k] || 0) === h) continue;
          if (k.length > 200 || (v && v.length > BIGGEST)) { tooBig = true; continue; }
          if (size && size + (v || '').length > (leaving ? 5e4 : CHUNK)) { more = true; continue; } size += (v || '').length; put.push([k, v]);
        }
        const collecting = first; if (!collecting && !put.length && (turn || Date.now() - asked < 3e5)) { status = tooBig ? 'big' : 'ok'; return !tooBig; }
        const r = await ask('/sync', { player: s.player, since: s.since, put }, leaving && size < 5e4); asked = Date.now();
        const cur = load(); if (!cur || cur.player !== s.player) return false;     // somebody else took over meanwhile
        s = cur; const held = new Set(r.rows.map(x => x[0])); for (const [k, v] of put) if (!held.has(k)) { if (v === null) delete s.base[k]; else s.base[k] = hash(v); }
        const take = [];
        for (const [k, v] of r.rows) { if (DEVICE(k)) continue; const here = store.getItem(k), h = here === null ? 0 : hash(here), was = s.base[k] || 0; const want = h === was ? v : pick(k, here, v); if (v === null) delete s.base[k]; else s.base[k] = hash(v); if (want !== here) take.push([k, want]); }
        s.since = r.rev;
        if (take.length) {
          /* a game that is already running would save its old numbers over the new ones, so put it away first */
          const wake = await quiet();
          for (const [k, v] of take) v === null ? store.removeItem(k) : store.setItem(k, v);
          keep(s); wake(); dispatchEvent(new CustomEvent('pp-saves', { detail: take.map(x => x[0]) }));
        } else keep(s);
        first = false; if (leaving) return true; if (!more && !collecting && !r.rows.length) { status = tooBig ? 'big' : 'ok'; return !tooBig; }
      }
      return true;
    } catch (e) {
      status = e.why || 'offline';
      if (e.why === 'signed-out' || e.why === 'no-player') { if (e.why === 'no-player') { const wake = await quiet(); wipe(); keep(null); wake(); } paint(); }
      return false;
    }
  }
  let timer = 0; const later = ms => { clearTimeout(timer); timer = setTimeout(async () => { if (!document.hidden && load() && signedIn()) await sync(); later(30000); }, ms); };
  addEventListener('visibilitychange', () => { if (document.hidden) { if (!first) sync(true); } else later(300); });
  addEventListener('pagehide', () => { if (!first) sync(true); });

  /* ---- the window ---- */
  const css = `.ppa-btn{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:#fff;color:#26324A;cursor:pointer;font:800 15px Nunito,system-ui,sans-serif;white-space:nowrap;flex:none}.ppa-btn:hover{background:#FFF1DD}
.ppa-face{display:inline-block;background:url(/thumbs/players.png) 0 0/1200% 100%;image-rendering:pixelated;width:64px;height:64px}.ppa-btn .ppa-face{width:32px;height:32px;margin-left:-6px}
.ppa{margin:auto;border:0;border-radius:22px;padding:0;width:min(440px,calc(100vw - 24px));max-height:calc(100dvh - 24px);color:#26324A;background:#fff;font:600 16px/1.5 Nunito,system-ui,sans-serif;box-shadow:0 18px 60px #26324a55}.ppa::backdrop{background:#26324a99}
.ppa-in{padding:20px 20px 22px;position:relative}.ppa h2{font:700 24px/1.15 Fredoka,Nunito,sans-serif;margin:0 44px 8px 0}.ppa p{margin:0 0 12px;color:#4a5469}.ppa .ppa-x{position:absolute;right:12px;top:12px;width:44px;height:44px;border:0;border-radius:50%;background:#FFF1DD;font-size:18px;cursor:pointer;color:#26324A}
.ppa button:focus-visible,.ppa input:focus-visible,.ppa a:focus-visible,.ppa-btn:focus-visible{outline:3px solid #1F6FC4;outline-offset:2px}
.ppa-go{display:block;width:100%;min-height:48px;border:0;border-radius:999px;background:#FFC845;box-shadow:0 3px 0 #D9A21E;font:700 17px Fredoka,Nunito,sans-serif;color:#26324A;cursor:pointer;margin:0 0 12px}.ppa-go[disabled]{opacity:.45;cursor:default}
.ppa-2{background:#EAF3FF;box-shadow:0 3px 0 #BFD8F6}.ppa-bad{background:#FFE4E0;box-shadow:0 3px 0 #F0B4AC;color:#9C2418}.ppa-link{border:0;background:none;padding:10px 4px;font:800 15px Nunito,sans-serif;color:#1F6FC4;cursor:pointer;text-decoration:underline}
.ppa-tick{display:flex;gap:12px;align-items:center;background:#FFF8EE;border:1px solid #F1E4CF;border-radius:14px;padding:12px 14px;margin:0 0 14px;cursor:pointer;color:#26324A;font-weight:800}.ppa-tick input{width:24px;height:24px;flex:none;accent-color:#1F6FC4}
.ppa-who{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 14px}.ppa-who button{border:2px solid #F1E4CF;border-radius:16px;background:#FFF8EE;padding:10px 4px;cursor:pointer;font:800 15px Nunito,sans-serif;color:#26324A;overflow-wrap:anywhere}.ppa-who button:hover,.ppa-who [aria-current=true]{border-color:#4DA8FF;background:#EAF3FF}.ppa-who .ppa-face{display:block;margin:0 auto 4px}.ppa-plus{width:64px;height:64px;display:grid;place-items:center;margin:0 auto 4px;font-size:34px;color:#1F6FC4}
.ppa-faces{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;border:0;padding:0;margin:0 0 14px}.ppa-faces label{position:relative;border:2px solid #F1E4CF;border-radius:14px;background:#FFF8EE;display:grid;place-items:center;padding:6px 0;cursor:pointer}.ppa-faces label:has(:checked){border-color:#1F6FC4;background:#EAF3FF}.ppa-faces input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}.ppa-faces label:has(:focus-visible){outline:3px solid #1F6FC4}
.ppa input[type=text]{width:100%;height:48px;border-radius:12px;border:2px solid #E3D4BB;font:700 17px Nunito,sans-serif;padding:0 14px;margin:4px 0 14px;color:#26324A;background:#fff}.ppa-err{color:#9C2418!important;font-weight:800;margin:0 0 12px}.ppa-err:empty{display:none}.ppa-ok{background:#E8F8EE;border-radius:12px;padding:10px 14px;color:#1d5c3a!important;font-weight:800}.ppa small{color:#5B6478;font-size:14px;display:block}.ppa-g{display:grid;place-items:center;min-height:48px;margin:0 0 12px}.ppa-row{display:flex;flex-wrap:wrap;gap:4px 16px;border-top:1px solid #F1E4CF;padding-top:8px}
@media(max-width:700px){.top .tb-sub{display:none}.ppa-btn{padding:0 10px}.ppa-btn b{display:none}.ppa-btn .ppa-face{margin:0 -2px}}`;
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), faceOf = n => `<i class="ppa-face" style="background-position:${(n % 12) / 11 * 100}% 0"></i>`;
  document.head.append(el(`<style>${css}</style>`));
  const btn = el('<button class="ppa-btn" type="button"></button>'), dlg = el('<dialog class="ppa" aria-labelledby="ppa-h"><div class="ppa-in"></div></dialog>'), box = dlg.firstElementChild;
  const head = document.querySelector('header'); if (!head) return; const count = head.querySelector('.count'); count ? count.before(btn) : head.append(btn); document.body.append(dlg);
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  const paint = () => { const s = signedIn() && load(); btn.innerHTML = s ? faceOf(s.face) + `<b>${esc(s.nick)}</b>` : '<span aria-hidden="true">👤</span><b>Save my games</b>'; btn.setAttribute('aria-label', s ? 'Playing as ' + s.nick + '. Change player' : 'Save my games'); };
  const WHY = { 'nickname': 'Please type a nickname, up to 12 letters.', 'too-many': 'You can have up to 6 players.', 'google-no': 'Google sign-in did not work. Please try again.', 'google-busy': 'Google is busy. Please try again in a minute.', 'adult': 'Please tick the box first.', 'signed-out': 'You have been signed out. Please sign in again.', 'full': 'This player has used up all their saving space.', 'slow-down': 'Lots of saving today! It will start again tomorrow.' };
  const oops = e => { const p = box.querySelector('.ppa-err'); if (p) p.textContent = WHY[e && e.why] || 'That did not work. Check your internet and try again.'; if (e && e.why === 'signed-out') paint(); };
  function show(html, on) { box.innerHTML = '<button class="ppa-x" type="button" aria-label="Close">✕</button>' + html; box.querySelector('.ppa-x').onclick = () => dlg.close(); for (const id in on) box.querySelectorAll('#' + id + ',.' + id).forEach(b => { b.onclick = async e => { if (b.disabled) return; b.disabled = true; try { await on[id](e, b); } catch (err) { oops(err); } finally { b.disabled = false; } }; }); if (!dlg.open) dlg.showModal(); box.scrollTop = 0; }

  function intro() {
    show(`<h2 id="ppa-h">Save your games</h2><p>Sign in to keep your stars, levels and favourites on every phone, tablet and computer you use.</p><p>You never need this to play. All the games stay free.</p>
<label class="ppa-tick"><input type="checkbox" id="ppa-adult"><span>I am a grown-up (18 or over)</span></label><div class="ppa-g" id="ppa-g"><small>Kids: ask a grown-up to do this part.</small></div><p class="ppa-err" role="alert"></p>
<small>We keep Google's account number, the nicknames you make up, and game saves. We don't keep your name, email or photo. <a href="/privacy/" target="_blank">Privacy</a></small>`);
    box.querySelector('#ppa-adult').onchange = async e => {
      const g = box.querySelector('#ppa-g'); if (!e.target.checked) { g.innerHTML = '<small>Kids: ask a grown-up to do this part.</small>'; return; } g.innerHTML = '<small>One moment…</small>';
      const done = async credential => { try { const r = await ask('/login', { credential, adult: true }); who(r.players); } catch (err) { oops(err); } };
      if (DEMO) { g.innerHTML = '<button class="ppa-go ppa-2" type="button">Test sign-in (pretend)</button>'; g.firstChild.onclick = () => done('demo'); return; }
      try {
        const { nonce } = await ask('/nonce');
        if (!window.google || !google.accounts) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = no; document.head.append(s); });
        google.accounts.id.initialize({ client_id: GOOGLE_ID, nonce, callback: r => done(r.credential), auto_select: false }); g.innerHTML = ''; google.accounts.id.renderButton(g, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', width: 280 });
      } catch (err) { g.innerHTML = '<small>Kids: ask a grown-up to do this part.</small>'; e.target.checked = false; oops(err); }
    };
  }
  function who(list) {
    paint(); const s = load();
    show(`<h2 id="ppa-h">Who's playing?</h2><p>${list.length ? 'Everybody has their own stars and favourites.' : 'Add a player for each person who plays.'}</p><div class="ppa-who">${list.map(p => `<button type="button" class="ppa-p" data-id="${esc(p.id)}" aria-current="${!!s && s.player === p.id}">${faceOf(p.face)}${esc(p.nick)}</button>`).join('')}${list.length < 6 ? '<button type="button" id="ppa-add"><span class="ppa-plus" aria-hidden="true">+</span>Add player</button>' : ''}</div><p class="ppa-err" role="alert"></p>
${s ? `<p class="ppa-ok" id="ppa-s">${status === 'ok' ? 'All saved ✓' : 'Saves by itself while you play.'}</p>` : ''}<div class="ppa-row">${list.length ? '<button class="ppa-link" type="button" id="ppa-edit">Change players</button>' : ''}<button class="ppa-link" type="button" id="ppa-out">Sign out</button><button class="ppa-link" type="button" id="ppa-more">Grown-ups</button></div>`, {
      'ppa-p': (e, b) => choose(list.find(p => p.id === b.dataset.id)), 'ppa-add': () => edit(list), 'ppa-edit': () => editing(list), 'ppa-out': () => out(list), 'ppa-more': () => grown(list) });
  }
  const editing = list => show(`<h2 id="ppa-h">Change which player?</h2><div class="ppa-who">${list.map(p => `<button type="button" class="ppa-p" data-id="${esc(p.id)}">${faceOf(p.face)}${esc(p.nick)}</button>`).join('')}</div><button class="ppa-link" type="button" id="ppa-back">← Back</button>`, { 'ppa-p': (e, b) => edit(list, list.find(p => p.id === b.dataset.id)), 'ppa-back': () => who(list) });
  function edit(list, p) {
    const at = p ? p.face : list.length % 12;
    show(`<h2 id="ppa-h">${p ? 'Change player' : 'New player'}</h2><label>Nickname<input type="text" id="ppa-nick" maxlength="12" autocomplete="off" value="${p ? esc(p.nick) : ''}"></label><small style="margin:-8px 0 12px">Make one up. Please don't use a real name.</small><fieldset class="ppa-faces"><legend style="margin-bottom:6px">Pick a picture</legend>${FACES.map((n, i) => `<label><input type="radio" name="ppa-f" value="${i}" aria-label="${n}"${i === at ? ' checked' : ''}>${faceOf(i)}</label>`).join('')}</fieldset><p class="ppa-err" role="alert"></p><button class="ppa-go" type="button" id="ppa-ok">${p ? 'Save' : 'Add player'}</button><button class="ppa-link" type="button" id="ppa-back">← Back</button>${p ? '<button class="ppa-link" type="button" id="ppa-del" style="color:#9C2418">Delete this player</button>' : ''}`, {
      'ppa-ok': async () => { const v = { nick: box.querySelector('#ppa-nick').value, face: +box.querySelector('[name=ppa-f]:checked').value };
        const r = await ask(p ? '/player/edit' : '/player', p ? { ...v, player: p.id } : v); if (!p) return choose(r.players.find(x => x.id === r.id), true); const s = load(), q = r.players.find(x => x.id === p.id); if (s && s.player === p.id) { s.nick = q.nick; s.face = q.face; keep(s); } who(r.players); },
      'ppa-back': () => who(list),
      'ppa-del': () => sure(`Delete ${esc(p.nick)}?`, 'All of their saved games will be deleted for good, on every device.', 'Delete player', async () => { const r = await ask('/player/delete', { player: p.id }), s = load(); if (s && s.player === p.id) { const wake = await quiet(); wipe(); keep(null); wake(); dispatchEvent(new CustomEvent('pp-saves', { detail: [FAVS] })); } who(r.players); }, () => edit(list, p)) });
  }
  function sure(title, text, yes, go, back) { show(`<h2 id="ppa-h">${title}</h2><p>${text}</p><label>Grown-ups: type DELETE<input type="text" id="ppa-sure" autocomplete="off" autocapitalize="characters"></label><p class="ppa-err" role="alert"></p><button class="ppa-go ppa-bad" type="button" id="ppa-yes">${yes}</button><button class="ppa-link" type="button" id="ppa-back">← Back</button>`, { 'ppa-yes': async () => { if (box.querySelector('#ppa-sure').value.trim().toUpperCase() !== 'DELETE') { box.querySelector('.ppa-err').textContent = 'Type DELETE in the box first.'; return; } await go(); }, 'ppa-back': back }); }

  async function choose(p, isNew) {
    const s = load(); if (s && s.player === p.id) { dlg.close(); return; }
    if (s && !await full() && !await full()) return leaveUnsaved(s.nick, () => settle(p, false));
    const games = Object.keys(mine()).length; if (s || !games) return settle(p, false);
    show(`<h2 id="ppa-h">Keep the games on this device?</h2><p>Somebody has already played here. Is that ${esc(p.nick)}?</p><button class="ppa-go" type="button" id="ppa-y">Yes, give them to ${esc(p.nick)}</button><button class="ppa-go ppa-2" type="button" id="ppa-n">No, ${isNew ? 'start fresh' : 'leave them out'}</button><p class="ppa-err" role="alert"></p><small>If you pick No, the saves on this device that belong to nobody are cleared.</small>`, { 'ppa-y': () => settle(p, true), 'ppa-n': () => settle(p, false) });
  }
  async function settle(p, keepHere) {
    const wake = await quiet(); if (load()) await full(); while (busy) await busy; if (!keepHere) wipe(); first = true; keep({ player: p.id, nick: p.nick, face: p.face, since: 0, base: {} });
    const ok = await full(); wake(); dispatchEvent(new CustomEvent('pp-saves', { detail: [FAVS] })); paint(); later(30000);
    show(`<h2 id="ppa-h">Hi ${esc(p.nick)}!</h2><p style="text-align:center">${faceOf(p.face).replace('style="', 'style="width:128px;height:128px;')}</p><p class="ppa-ok">${ok ? 'Your games now save by themselves. Sign in on another device and they will be there too.' : 'You are ready to play. We will save your games when the internet is back.'}</p><button class="ppa-go" type="button" id="ppa-play">Play!</button>`, { 'ppa-play': () => dlg.close() });
  }
  const leaveUnsaved = (nick, go) => show(`<h2 id="ppa-h">Not saved yet</h2><p>We could not save ${esc(nick)}'s latest games. If you carry on, anything since the last save is lost on this device.</p><p class="ppa-err" role="alert"></p><button class="ppa-go" type="button" id="ppa-back">Wait, try again later</button><button class="ppa-go ppa-bad" type="button" id="ppa-yes">Carry on anyway</button>`, { 'ppa-back': () => dlg.close(), 'ppa-yes': go });
  function out(list) {
    const s = load(), go = async () => { await ask('/logout'); if (s) { await quiet(); wipe(); } keep(null); first = true; restart(); };
    show(`<h2 id="ppa-h">Sign out?</h2><p>${s ? esc(s.nick) + "'s games are safe in your account. They will be cleared from this device." : 'You can sign in again any time.'}</p><p class="ppa-err" role="alert"></p><button class="ppa-go" type="button" id="ppa-yes">Sign out</button><button class="ppa-link" type="button" id="ppa-back">← Back</button>`, { 'ppa-yes': async () => { if (s && !await full() && !await full()) return leaveUnsaved(s.nick, go); await go(); }, 'ppa-back': () => who(list) });
  }
  const grown = list => show(`<h2 id="ppa-h">For grown-ups</h2><p>We keep Google's account number, the nicknames, and game saves. We don't keep your name, email or photo.</p><button class="ppa-go ppa-2" type="button" id="ppa-all">Sign out on every device</button><button class="ppa-go ppa-bad" type="button" id="ppa-del">Delete the whole account</button><p class="ppa-err" role="alert"></p><a class="ppa-link" href="/privacy/" target="_blank">Privacy</a><button class="ppa-link" type="button" id="ppa-back">← Back</button>`, {
    'ppa-all': async () => { const s = load(); const go = async () => { await ask('/logout/all'); if (s) { await quiet(); wipe(); } keep(null); restart(); }; if (s && !await full() && !await full()) return leaveUnsaved(s.nick, go); await go(); }, 'ppa-back': () => who(list),
    'ppa-del': () => sure('Delete the account?', 'Every player and all their saved games will be deleted for good. This cannot be undone.', 'Delete everything', async () => { await ask('/account/delete'); if (load()) { await quiet(); wipe(); } keep(null); restart(); }, () => grown(list)) });

  btn.onclick = async () => { if (!signedIn()) return intro(); show('<h2 id="ppa-h">One moment…</h2><p class="ppa-err" role="alert"></p>'); try { const r = await ask('/me'); if (load()) await sync(); who(r.players); } catch (e) { if (e.why === 'signed-out') { paint(); intro(); } oops(e); } };
  paint(); if (signedIn() && load()) later(0);
  window.PPA = { sync, load, pick, amount };
})();
