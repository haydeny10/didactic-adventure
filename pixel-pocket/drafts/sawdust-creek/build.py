from pathlib import Path
import base64
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8');b=lambda f:base64.b64encode((D/f).read_bytes()).decode()
F=''.join(f"@font-face{{font-family:Grand;font-weight:{w};src:url(data:font/woff2;base64,{b(f'grandstander-latin-{w}-normal.woff2')}) format('woff2')}}" for w in(600,800))
js="'use strict';\n"+'\n'.join(r('src/'+f+'.js') for f in('base','rules','gl','models','audio','taps','view','ui')).replace('</script','<\\/script')
h=r('index.src.html').replace('/*FONT*/',F).replace('/*CSS*/',r('src/style.css')).replace('/*JS*/',js);(D/'Sawdust_Creek.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
