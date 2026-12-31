# Puts the built game and its cover in the store folder: python3 drafts/impossible-crossing/site_page.py (from pixel-pocket, after build.py). Then build_thumbs.py and build_pages.py if the cover changed.
from pathlib import Path
import shutil
D=Path('site/games/impossible-crossing');D.mkdir(exist_ok=True)
shutil.copy('drafts/impossible-crossing/Impossible_Crossing.html',D/'index.html');shutil.copy('drafts/impossible-crossing/cover.png',D/'cover.png');print('impossible-crossing copied')
