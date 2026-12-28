# Puts Hearthwick on the website at an unlisted address that installs like an app: python3 drafts/hearthwick/site_page.py (from pixel-pocket), after build.py and appicon.js
# Not in the store, menus, search or sitemap until the owner says so. Towns are kept under a ppc- name, so the login never uploads them.
from pathlib import Path
from PIL import Image
import hashlib, json, re, shutil
H = Path(__file__).parent; S = Path('site'); D = S / 'hearthwick'; D.mkdir(exist_ok=True); R = S / 'hearthwick-reminders'; R.mkdir(exist_ok=True); U = 'https://pixelpocketgames.com/hearthwick/'
ic = Image.open(H / 'appicon.png').convert('RGB')
for n in (180, 192, 512): ic.resize((n, n), Image.LANCZOS).save(D / f'icon-{n}.png', optimize=True)
shutil.copy(H / 'share.jpg', D / 'share.jpg')
(D / 'app.webmanifest').write_text(json.dumps({'name': 'Hearthwick', 'short_name': 'Hearthwick', 'description': 'A habit tracker that grows a kingdom', 'id': '/hearthwick/', 'start_url': '/hearthwick/', 'scope': '/hearthwick/', 'display': 'standalone', 'background_color': '#2a1838', 'theme_color': '#2a1838', 'categories': ['lifestyle', 'productivity'],
    'icons': [{'src': f'/hearthwick/icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png', 'purpose': p} for n in (192, 512) for p in ('any', 'maskable')]}, indent=1))
h = (H / 'Hearthwick.html').read_text(encoding='utf-8'); a = '<title>Hearthwick</title>'; assert h.count(a) == 1
d = 'Do your habits. Grow a kingdom. A 3D habit tracker for your phone.'
h = h.replace(a, a + f'''<script>window.HW_APP=1</script>
<meta name="robots" content="noindex,nofollow"><meta name="description" content="{d}"><link rel="manifest" href="/hearthwick/app.webmanifest"><link rel="icon" type="image/png" href="/hearthwick/icon-192.png"><link rel="apple-touch-icon" href="/hearthwick/icon-180.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Hearthwick"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:type" content="website"><meta property="og:title" content="Hearthwick"><meta property="og:description" content="{d}"><meta property="og:url" content="{U}"><meta property="og:image" content="{U}share.jpg"><meta name="twitter:card" content="summary_large_image">''')
h = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', h); (D / 'index.html').write_text(h, encoding='utf-8')
v = hashlib.md5(h.encode()).hexdigest()[:8]
# The offline copy: opens the saved page at once, then quietly fetches a newer one for next time.
(D / 'sw.js').write_text('''const C = 'hearthwick-%s', F = ['/hearthwick/', '/hearthwick/app.webmanifest', '/hearthwick/icon-192.png', '/hearthwick/icon-180.png'];
addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())); });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('hearthwick-') && n !== C).map(n => caches.delete(n)))).then(() => clients.claim())); });
addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/hearthwick/')) return; const k = e.request.mode === 'navigate' ? '/hearthwick/' : u.pathname; e.respondWith(caches.open(C).then(c => c.match(k).then(r => r || fetch(e.request)))); });
''' % v)
for i in range(48):
    t = f'{i // 2:02d}{"30" if i % 2 else "00"}'
    L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pixel Pocket//Hearthwick//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', f'UID:hearthwick-daily-{t}@pixelpocketgames.com', 'DTSTAMP:20261228T000000Z', f'DTSTART:20261228T{t}00', 'DURATION:PT5M', 'RRULE:FREQ=DAILY', 'SUMMARY:Tick your habits in Hearthwick', 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Tick your habits in Hearthwick', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR']
    (R / f'{t}.ics').write_bytes(('\r\n'.join(L) + '\r\n').encode())
p = S / '_headers'; s = p.read_text(encoding='utf-8'); b = '# hearthwick (written by drafts/hearthwick/site_page.py)\n/hearthwick/sw.js\n  Cache-Control: no-cache\n\n/hearthwick/app.webmanifest\n  Content-Type: application/manifest+json\n\n/hearthwick-reminders/*\n  Content-Type: text/calendar; charset=utf-8\n  X-Robots-Tag: noindex\n# hearthwick-end\n\n'
s = re.sub(r'# hearthwick \(.*?# hearthwick-end\n\n', '', s, flags=re.S); s = s.replace('# embed-start', b + '# embed-start', 1); p.write_text(s, encoding='utf-8'); print(len(h) // 1024, 'KB', v)
