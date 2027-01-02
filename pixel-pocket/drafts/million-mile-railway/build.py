from pathlib import Path
import base64
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8');b=lambda f:base64.b64encode((D/f).read_bytes()).decode()
F=''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}" for n,w,f in(('Rig',400,'righteous-latin-400-normal.woff2'),('Ham',400,'hammersmith-one-latin-400-normal.woff2')))
js="'use strict';\n"+'\n'.join(r('src/'+f+'.js') for f in('base','rules','gl','shapes','models','people','audio','taps','view','ui')).replace('</script','<\\/script')
h=r('index.src.html').replace('/*FONT*/',F).replace('/*CSS*/',r('src/style.css')).replace('/*JS*/',js);(D/'Million_Mile_Railway.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
