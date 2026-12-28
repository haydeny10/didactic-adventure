# Puts the built game and its cover in the store folder: python3 drafts/castle-siege/site_page.py (from pixel-pocket). Then build_thumbs.py and build_pages.py if the cover changed.
from pathlib import Path
import shutil
D = Path('site/games/castle-siege'); D.mkdir(exist_ok=True)
shutil.copy('drafts/castle-siege/Castle_Siege.html', D / 'index.html'); shutil.copy('drafts/castle-siege/cover.png', D / 'cover.png'); print('castle-siege copied')
