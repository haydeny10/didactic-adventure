# Puts the built farm and its cover in the store folder: python3 drafts/wattlebrook/site_page.py (from pixel-pocket). Then build_thumbs.py and build_pages.py if the cover changed.
# The store page is /wattlebrook-farm/, the same address it had while unlisted, so old links and saves carry on.
from pathlib import Path
import shutil
D = Path('site/games/wattlebrook-farm'); D.mkdir(exist_ok=True)
shutil.copy('drafts/wattlebrook/Wattlebrook_Farm.html', D / 'index.html'); shutil.copy('drafts/wattlebrook/Wattlebrook_cover.png', D / 'cover.png'); print('wattlebrook-farm copied')
