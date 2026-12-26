from pathlib import Path
import base64,sys
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8')
b=lambda f:base64.b64encode((D/f).read_bytes()).decode()
F=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}" for n,w,f in(('Grandstander',800,'grandstander-latin-800-normal.woff2'),('Figtree',500,'figtree-latin-500-normal.woff2'),('Figtree',800,'figtree-latin-800-normal.woff2')))
fs=[f for f in('land.js','walk.js','gfx.js','scene.js','models.js','castle.js','stones.js','turn.js','shell.js','audio.js','extra.js','fx.js','taps.js','game.js','ui.js')if(D/f).exists()]
js='\n'.join(r(f) for f in fs).replace('</script','<\\/script')
h=r('index.src.html').replace('/*FONT*/',F).replace('/*CSS*/',r('style.css')).replace('/*JS*/',js)
(D/'Walking_City.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
