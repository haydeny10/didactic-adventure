from pathlib import Path
import base64,sys
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8')
b=lambda f:base64.b64encode((D/f).read_bytes()).decode()
F=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}" for n,w,f in(('Yeseva One',400,'yeseva-one-latin-400-normal.woff2'),('Alegreya Sans',500,'alegreya-sans-latin-500-normal.woff2'),('Alegreya Sans',800,'alegreya-sans-latin-800-normal.woff2')))
fs=[f for f in('gfx.js','land.js','data.js','scene.js','models.js','castle.js','setup.js','sim.js','walls.js','fleet.js','lords.js','help.js','life.js','audio.js','things.js','sea.js','taps.js','ui.js','guide.js')if(D/f).exists()]
js='\n'.join(r(f) for f in fs).replace('</script','<\\/script')
h=r('index.src.html').replace('/*FONT*/',F).replace('/*CSS*/',r('style.css')).replace('/*JS*/',js)
(D/'Tidewick.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
