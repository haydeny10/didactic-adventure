# python3 drafts/canoe-race/build.py: one page with everything in it, written to site/canoe-race/ (unlisted, noindex)
import base64,re
from pathlib import Path
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8')
rules=re.sub(r'^export ','',(D/'../../worker/race-rules.js').read_text(encoding='utf-8'),flags=re.M)
js='const AT = '+r('sheet.json')+', SHEET = "data:image/webp;base64,'+base64.b64encode((D/'sheet.webp').read_bytes()).decode()+'";\n'+rules+r('game.js')
o=D/'../../site/canoe-race';o.mkdir(exist_ok=True);h=r('index.src.html').replace('/*CSS*/',r('style.css')).replace('/*JS*/',js.replace('</script','<\\/script'));(o/'index.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
