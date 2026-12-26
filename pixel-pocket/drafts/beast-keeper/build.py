from pathlib import Path
import base64,sys
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8')
b=lambda f:base64.b64encode((D/f).read_bytes()).decode()
F=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}" for n,w,f in(('Caveat Brush',400,'caveat-brush-latin-400-normal.woff2'),('Atkinson',400,'atkinson-hyperlegible-latin-400-normal.woff2'),('Atkinson',700,'atkinson-hyperlegible-latin-700-normal.woff2')))
fs=[f for f in('land.js','wild.js','gfx.js','scene.js','models.js','castle.js','stones.js','keeper.js','zoo.js','audio.js','extra.js','fx.js','taps.js','game.js','ui.js')if(D/f).exists()]
js='\n'.join(r(f) for f in fs).replace('</script','<\\/script')
h=r('index.src.html').replace('/*FONT*/',F).replace('/*CSS*/',r('style.css')).replace('/*JS*/',js)
(D/'Beast_Keeper.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
