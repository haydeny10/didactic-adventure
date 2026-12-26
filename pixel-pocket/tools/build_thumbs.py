"""Rebuild the thumbnail sheets (site/thumbs/s0.webp, s1.webp ..., plus .jpg copies) from every game's cover.png.

The front page no longer uses these sheets (it loads thumbs/g/<id>.webp), so there is no need to run this after adding games.
Needs node and Pillow. 16 covers per sheet, in the order of the GAMES list in site/index.html.
"""
import json, pathlib, subprocess
from PIL import Image
SITE = pathlib.Path(__file__).resolve().parent.parent / 'site'
js = subprocess.check_output(['node', '-e', r"""
const s=require('fs').readFileSync(process.argv[1],'utf8');
const a=s.indexOf('const GAMES = ['), b=s.indexOf('\n  ];',a);
eval(s.slice(a,b+5).replace('const GAMES','var GAMES'));
console.log(JSON.stringify(GAMES.map(g=>g.dir||g.id)));""", str(SITE / 'index.html')])
dirs = json.loads(js)
n = (len(dirs) + 15) // 16
for p in range(n):
    sh = Image.new('RGB', (1920, 1440), (20, 20, 28))
    for k, d in enumerate(dirs[p*16:p*16+16]):
        im = Image.open(SITE / 'games' / d / 'cover.png').convert('RGB').resize((480, 360), Image.LANCZOS)
        sh.paste(im, ((k % 4) * 480, (k // 4) * 360))
    sh.save(SITE / 'thumbs' / f's{p}.jpg', quality=80, optimize=True)
    sh.resize((1600, 1200), Image.LANCZOS).save(SITE / 'thumbs' / f's{p}.webp', 'WEBP', quality=76, method=6)
print(len(dirs), 'games,', n, 'sheets')
