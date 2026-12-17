#!/usr/bin/env python3
"""Build one web page per game for pixelpocketgames.com, plus small thumbnails and the sitemap.

Reads the game list from store/index.html, so the pages always match the store.
Run from anywhere:  python3 tools/build_pages.py
Writes store/<game id>/index.html, store/thumbs/g/<game id>.jpg and store/sitemap.xml.
These pages are for the website only; they are not part of the Claude artifact.
"""
import html, json, pathlib, re, subprocess, datetime
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
STORE = ROOT / 'store'
SITE = 'https://pixelpocketgames.com'

js = r"""
const s = require('fs').readFileSync(process.argv[1], 'utf8');
const grab = (start, end) => { const a = s.indexOf(start); const b = s.indexOf(end, a); return s.slice(a, b + end.length); };
eval(grab('const GAMES = [', '\n  ];').replace('const GAMES', 'var GAMES'));
eval(grab('GAMES.forEach(g => { if (!g.by)', '}); });'));
eval(grab('const NEEDS_KB = [', '];').replace('const', 'var'));
eval(grab('const NEEDS_MOUSE = [', '];').replace('const', 'var'));
eval(grab('const TAGS = {', '};').replace('const', 'var'));
eval(grab('const PICKS = [', '];').replace('const', 'var'));
GAMES.forEach(g => { g.needs = NEEDS_KB.includes(g.id) ? 'kb' : NEEDS_MOUSE.includes(g.id) ? 'mouse' : ''; g.tl = TAGS[g.id] || []; });
console.log(JSON.stringify({games: GAMES, picks: PICKS}));
"""
data = json.loads(subprocess.check_output(['node', '-e', js, str(STORE / 'index.html')]))
GAMES, PICKS = data['games'], data['picks']
RESERVED = {'games', 'thumbs', 'index.html', '404.html'}

e = lambda t: html.escape(str(t), quote=True)
rank = lambda g: PICKS.index(g['id']) if g['id'] in PICKS else 10000 + GAMES.index(g)
path = lambda g: f"/games/{g.get('dir') or g['id']}/"
NEED = {'kb': ('⌨️', 'Needs a keyboard'), 'mouse': ('🖱️', 'Needs a mouse')}
BASIC = {'Mobile', 'Mouse', '2D', '1 Player'}
LOGO = ('<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="24" y="6" width="72" height="108" rx="16" fill="#4DA8FF"/>'
        '<rect x="33" y="16" width="54" height="42" rx="7" fill="#26324A"/><rect x="45" y="28" width="8" height="8" fill="#3CCB9B"/>'
        '<rect x="67" y="28" width="8" height="8" fill="#3CCB9B"/><rect x="49" y="44" width="22" height="5" fill="#3CCB9B"/>'
        '<rect x="34" y="76" width="20" height="7" rx="2" fill="#26324A"/><rect x="40.5" y="69.5" width="7" height="20" rx="2" fill="#26324A"/>'
        '<circle cx="74" cy="76" r="6" fill="#FF6B5B"/><circle cx="84" cy="85" r="6" fill="#FFC845"/></svg>')

CSS = """*{box-sizing:border-box;margin:0}
:root{--bg:#FFF8EE;--ink:#26324A;--soft:#5B6478;--line:#F1E4CF;--acc:#FFC845;--link:#1F6FC4}
body{background:var(--bg);color:var(--ink);font:16px/1.55 Nunito,system-ui,sans-serif}
a{color:var(--link)}
h1,h2,.brand{font-family:Fredoka,Nunito,sans-serif}
header{display:flex;align-items:center;gap:14px;padding:10px 20px;background:#fff;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:5}
.brand{display:flex;align-items:center;gap:8px;font-weight:700;font-size:22px;color:var(--ink);text-decoration:none}
.brand svg{width:34px;height:34px}.brand b{color:#1F6FC4}
.all{margin-left:auto;font-weight:800;text-decoration:none;background:#FFF1DD;padding:8px 16px;border-radius:999px;color:var(--ink)}
main{max-width:1100px;margin:0 auto;padding:18px 20px 40px}
.crumbs{font-size:14px;color:var(--soft);margin-bottom:10px}.crumbs a{text-decoration:none}
h1{font-size:34px;line-height:1.15}
.by{color:var(--soft);font-weight:700;margin:4px 0 14px}
.stage{position:relative;background:#000;border-radius:20px;overflow:hidden;aspect-ratio:4/3;max-height:72vh;width:100%;box-shadow:0 5px 0 var(--line)}
.stage img{width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.75)}
.stage iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}
.go{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:10px;border:0;cursor:pointer;
  background:var(--acc);color:var(--ink);font:700 28px Fredoka,sans-serif;padding:14px 40px;border-radius:999px;box-shadow:0 6px 0 #D9A21E}
.go:hover{transform:translate(-50%,-52%)}
.need{display:inline-block;margin:12px 0 0;background:#FFE3DF;color:#8A2A1F;font-weight:800;font-size:14px;padding:4px 12px;border-radius:999px}
.cols{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:24px;margin-top:22px}
.card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:20px 22px;margin-bottom:16px}
.card h2{font-size:21px;margin-bottom:6px}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.tags span{background:#EAF5FF;color:#1B4F8A;font-weight:800;font-size:13px;padding:3px 12px;border-radius:999px}
.credit{font-size:14px;color:var(--soft)}
.more h2{font-size:21px;margin-bottom:10px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.grid a{display:block;text-decoration:none;color:var(--ink);font-weight:800;font-size:14px}
.grid img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:14px;display:block;margin-bottom:4px;box-shadow:0 3px 0 var(--line)}
footer{text-align:center;color:var(--soft);font-size:13px;padding:20px;border-top:1px solid var(--line)}
@media (max-width:820px){.cols{grid-template-columns:1fr}h1{font-size:28px}.stage{aspect-ratio:3/4}.grid{grid-template-columns:repeat(4,1fr)}}
@media (max-width:480px){.grid{grid-template-columns:1fr 1fr}.all span{display:none}}"""


def page(g):
    others = sorted([x for x in GAMES if x is not g], key=lambda x: (x['tags'][0] != g['tags'][0], rank(x)))[:8]
    tags = g['tags'] + [t for t in g['tl'] if t not in BASIC and t not in g['tags']]
    desc = g['text'] if len(g['text']) <= 155 else g['text'][:152].rsplit(' ', 1)[0] + '…'
    phone = 'Works on phones and tablets.' if not g['needs'] else NEED[g['needs']][1] + '.'
    credit = (f"“{e(g['name'])}” · {e(g['note'])}." if g.get('own') else
              f"“{e(g['name'])}” by <a href=\"{e(g['site'])}\" rel=\"nofollow\">{e(g['by'])}</a> · source "
              f"<a href=\"https://{e(g['src'])}\" rel=\"nofollow\">{e(g['src'])}</a> · {e(g['lic'])} · {e(g['note'])}.")
    ld = {'@context': 'https://schema.org', '@type': 'VideoGame', 'name': g['name'], 'url': f"{SITE}/{g['id']}/",
          'description': g['text'], 'image': f"{SITE}{path(g)}cover.png", 'genre': g['tags'],
          'gamePlatform': 'Web browser', 'applicationCategory': 'Game', 'operatingSystem': 'Any',
          'author': {'@type': 'Organization' if g.get('own') else 'Person', 'name': g['by']},
          'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}}
    title = f"{g['name']} · Play free online · Pixel Pocket"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}/{g['id']}/">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta name="theme-color" content="#FFF8EE">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Pixel Pocket">
<meta property="og:title" content="{e(g['name'])} · Pixel Pocket">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}/{g['id']}/">
<meta property="og:image" content="{SITE}{path(g)}cover.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;800&display=swap" rel="stylesheet">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace('</', '<\\/')}</script>
<style>{CSS}</style>
</head>
<body>
<header><a class="brand" href="/">{LOGO}<span><b>Pixel</b> Pocket</span></a><a class="all" href="/">🎮 <span>All {len(GAMES)} games</span></a></header>
<main>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Pixel Pocket</a> › {e(g['tags'][0])} games › {e(g['name'])}</nav>
  <h1>{e(g['name'])}</h1>
  <p class="by">by {e(g['by'])} · free to play in your browser</p>
  <div class="stage" id="stage">
    <img src="{path(g)}cover.png" alt="{e(g['alt'])}" width="960" height="720" fetchpriority="high">
    <button class="go" id="go" type="button" aria-label="Play {e(g['name'])}">▶ Play</button>
  </div>
  {f'<p class="need">{NEED[g["needs"]][0]} {NEED[g["needs"]][1]}</p>' if g['needs'] else ''}
  <div class="cols">
    <div>
      <section class="card"><h2>How to play</h2><p>{e(g['how'])}</p></section>
      <section class="card"><h2>About {e(g['name'])}</h2><p>{e(g['text'])}</p><p style="margin-top:8px">{phone} No download, no sign-up and no ads.</p>
        <div class="tags">{''.join(f'<span>{e(t)}</span>' for t in tags)}</div></section>
      <section class="card"><h2>Credits</h2><p class="credit">{credit} This game belongs to its creator and is shown with its licence. Made it? <a href="mailto:hello@pixelpocketgames.com?subject={e('Pixel Pocket: ' + g['name'])}">Email us</a> for a credit fix or takedown.</p></section>
    </div>
    <aside class="more"><h2>More games like this</h2><div class="grid">
      {''.join(f'<a href="/{x["id"]}/"><img src="/thumbs/g/{x["id"]}.jpg" alt="" width="320" height="240" loading="lazy">{e(x["name"])}</a>' for x in others)}
    </div><p style="margin-top:14px"><a href="/">See all {len(GAMES)} games →</a></p></aside>
  </div>
</main>
<footer>Pixel Pocket · Free games in your browser · <a href="/">pixelpocketgames.com</a></footer>
<script>
document.getElementById('go').addEventListener('click', () => {{
  const f = document.createElement('iframe');
  f.src = '{path(g)}index.html'; f.title = {json.dumps(g['name'] + ' game')};
  f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('allow', 'fullscreen; autoplay; gamepad');
  const s = document.getElementById('stage'); s.innerHTML = ''; s.appendChild(f); f.focus();
}});
</script>
</body>
</html>
"""


def main():
    (STORE / 'thumbs' / 'g').mkdir(parents=True, exist_ok=True)
    for g in GAMES:
        assert g['id'] not in RESERVED, g['id']
        d = STORE / g['id']; d.mkdir(exist_ok=True)
        (d / 'index.html').write_text(page(g), encoding='utf-8')
        t = STORE / 'thumbs' / 'g' / f"{g['id']}.jpg"
        cov = STORE / path(g).strip('/') / 'cover.png'
        if not t.exists() or t.stat().st_mtime < cov.stat().st_mtime:
            Image.open(cov).convert('RGB').resize((320, 240), Image.LANCZOS).save(t, quality=82, optimize=True)
    today = datetime.date.today().isoformat()
    urls = [f'  <url><loc>{SITE}/</loc><lastmod>{today}</lastmod><changefreq>weekly</changefreq></url>'] + \
           [f'  <url><loc>{SITE}/{g["id"]}/</loc><lastmod>{today}</lastmod></url>' for g in GAMES]
    (STORE / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                       + '\n'.join(urls) + '\n</urlset>\n')
    print(f'{len(GAMES)} game pages, sitemap with {len(urls)} addresses')


if __name__ == '__main__':
    main()
