from pathlib import Path
import base64
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8')
b=lambda f:base64.b64encode((D/f).read_bytes()).decode()
F=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}" for n,w,f in(('Grenze Gotisch',700,'grenze-gotisch-latin-700-normal.woff2'),('Atkinson',400,'atkinson-hyperlegible-latin-400-normal.woff2'),('Atkinson',700,'atkinson-hyperlegible-latin-700-normal.woff2')))
js='\n'.join(r(f) for f in r('ld.txt').split()).replace('</script','<\\/script')
h=r('index.src.html').replace('/*FONT*/',F).replace('/*CSS*/',r('style.css')).replace('/*JS*/',js)
(D/'Hearthwick.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
