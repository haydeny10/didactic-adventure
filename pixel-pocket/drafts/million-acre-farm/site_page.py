# Puts the built game and its cover in the store folder: python3 drafts/million-acre-farm/site_page.py (from pixel-pocket, after build.py). Then build_thumbs.py and build_pages.py if the cover changed.
from pathlib import Path
import shutil
D=Path('site/games/million-acre-farm');D.mkdir(exist_ok=True)
shutil.copy('drafts/million-acre-farm/Million_Acre_Farm.html',D/'index.html');shutil.copy('drafts/million-acre-farm/cover.png',D/'cover.png');print('million-acre-farm copied')
