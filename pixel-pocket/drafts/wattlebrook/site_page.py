# Puts the built farm on the website at an unlisted address: python3 drafts/wattlebrook/site_page.py (from pixel-pocket)
# Not in the store, menus, search or sitemap, and search engines are asked to stay away, until the owner says to list it.
from pathlib import Path
from PIL import Image
D = Path('site/wattlebrook-farm'); D.mkdir(exist_ok=True)
Image.open('drafts/wattlebrook/Wattlebrook_cover.png').convert('RGB').resize((960, 720)).save(D / 'cover.jpg', quality=84)
U = 'https://pixelpocketgames.com/wattlebrook-farm/'
h = Path('drafts/wattlebrook/Wattlebrook_Farm.html').read_text(encoding='utf-8')
import re
icon = re.search(r'<link rel="icon"[^>]*>', Path('site/index.html').read_text(encoding='utf-8')).group(0)
a = '<title>Wattlebrook Farm</title>'; assert a in h
d = 'Grow crops, raise animals, go fishing and bring the old town back to life. A cosy farm game to play in your browser.'
h = h.replace(a, a + f'''
<meta name="robots" content="noindex,nofollow"><meta name="description" content="{d}">{icon}
<meta property="og:type" content="website"><meta property="og:title" content="Wattlebrook Farm"><meta property="og:description" content="{d}"><meta property="og:url" content="{U}"><meta property="og:image" content="{U}cover.jpg"><meta name="twitter:card" content="summary_large_image">''', 1)
(D / 'index.html').write_text(h, encoding='utf-8'); print(len(h))
