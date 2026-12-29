# Puts the built game and its cover in the store folder: python3 drafts/vailani/site_page.py (from pixel-pocket). Then build_thumbs.py and build_pages.py if the cover changed.
from pathlib import Path
import shutil
D = Path('site/games/vailani-falls'); D.mkdir(exist_ok=True)
shutil.copy('drafts/vailani/Vailani_Falls.html', D / 'index.html'); shutil.copy('drafts/vailani/pics/cover.png', D / 'cover.png'); print('vailani-falls copied')
