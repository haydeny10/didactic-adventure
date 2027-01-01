from pathlib import Path
import base64
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8');b=lambda f:base64.b64encode((D/f).read_bytes()).decode()
F=''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}" for n,w,f in(('Slab',400,'alfa-slab-one-latin-400-normal.woff2'),('Bar',600,'barlow-semi-condensed-latin-600-normal.woff2'),('Bar',700,'barlow-semi-condensed-latin-700-normal.woff2')))
js="'use strict';\n"+'\n'.join(r('src/'+f+'.js') for f in('base','dino','rules','gl','models','people','audio','taps','folk','view','ui')).replace('</script','<\\/script')
h=r('index.src.html').replace('/*FONT*/',F).replace('/*CSS*/',r('src/style.css')).replace('/*JS*/',js);(D/'Dust_Off_a_Dinosaur.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
