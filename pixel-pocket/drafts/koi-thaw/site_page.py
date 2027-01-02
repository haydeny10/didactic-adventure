# Puts the built game and its cover in the store folder: python3 drafts/koi-thaw/site_page.py (from pixel-pocket, after build.py). Then build_thumbs.py and build_pages.py if the cover changed.
from pathlib import Path
import shutil
D=Path('site/games/koi-thaw');D.mkdir(exist_ok=True)
shutil.copy('drafts/koi-thaw/Koi_Thaw.html',D/'index.html');shutil.copy('drafts/koi-thaw/cover.png',D/'cover.png');print('koi-thaw copied')
