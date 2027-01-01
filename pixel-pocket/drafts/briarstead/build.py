# python3 build.py DL [name]   packs src/, the pictures and the people into one file.  DL holds the npm packages three, esbuild and @esbuild/linux-x64 (see README)
import sys,json,base64,subprocess,os
from pathlib import Path
D=Path(__file__).parent;DL=Path(sys.argv[1]);name=sys.argv[2] if len(sys.argv)>2 else'main'
js=subprocess.run([str(DL/'_esbuild_linux-x64/package/bin/esbuild'),str(D/f'src/{name}.js'),'--bundle','--minify','--format=iife','--target=es2020','--legal-comments=eof',f'--alias:three={DL/"three/package/build/three.module.js"}'],capture_output=True,text=True)
if js.returncode: print(js.stderr);sys.exit(1)
L=json.load(open(D/'art/layers.json'));G=['g_grass','g_forest','g_dirt','g_rock','g_cobble'];B=b'';I={}
def put(k,p):
    global B
    if p.exists(): b=p.read_bytes();I[k]=[len(B),len(b)];B+=b+b'\0'*(-len(b)%4)
T=D/'art/tex'
for n in L+G:
    f={'bark':'bark_oak','rock':'g_rock','cobble':'g_cobble'}.get(n,n);put(n,T/f'{f}.webp');put(n+'_n',T/f'{f}_n.webp')
F={}
for p in sorted((D/'art/fig').glob('*.json')): F[p.stem]=json.load(open(p));put('fig_'+p.stem,p.with_suffix('.bin'))
for p in sorted((D/'art/beast').glob('*.json')): F[p.stem]=json.load(open(p));put('fig_'+p.stem,p.with_suffix('.bin'))
font=lambda f:base64.b64encode((D/f).read_bytes()).decode()
css=''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{font(f)}) format('woff2')}}" for n,w,f in(('Cap',600,'font-cap.woff2'),('Txt',500,'font-txt.woff2'),('Txt',700,'font-txtb.woff2')) if (D/f).exists())
css+=(D/'src/style.css').read_text() if (D/'src/style.css').exists() else''
h=(D/'index.src.html').read_text();data='window.PACK='+json.dumps(dict(I=I,F=F,L=L,G=G),separators=(',',':'))
h=h.replace('/*CSS*/',css).replace('<!--DATA-->','<script id="bin" type="text/plain">'+base64.b64encode(B).decode()+'</script><script>'+data+'</script>').replace('/*JS*/',js.stdout.replace('</script','<\\/script'))
o=D/('Briarstead.html' if name=='main' else f'{name}.html');o.write_text(h);print(o.name,len(h)//1024,'KB  js',len(js.stdout)//1024)
