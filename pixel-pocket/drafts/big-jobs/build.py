"""python3 build.py lake : joins the kit and one game into one page"""
from pathlib import Path
import base64,sys,json
D=Path(__file__).parent;K=D/'kit';g=sys.argv[1];sys.path[:0]=[str(K),str(D/g)]
import kit,game
r=lambda p:p.read_text(encoding='utf-8');b=lambda f:base64.b64encode((K/f).read_bytes()).decode()
F=''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}" for n,w,f in(('Caprasimo',400,'caprasimo-latin-400-normal.woff2'),('Nunito',700,'nunito-latin-700-normal.woff2'),('Nunito',900,'nunito-latin-900-normal.woff2')))
js='\n'.join([kit.gl(r(K/'gl.js'),game.gl),r(K/'models.js'),r(K/'shapes.js'),r(K/'hit.js'),r(K/'land.js')]+[r(D/g/f) for f in game.FILES]+[kit.audio(r(K/'audio.js')),r(K/'job.js')]).replace('</script','<\\/script')
h=r(K/'page.html')
for k,v in game.WORDS.items(): h=h.replace('%'+k+'%',v)
css=r(K/'style.css')+r(K/'paddock.css')
for a,c in game.COLOURS.items(): css=css.replace(a,c)
h=h.replace('/*FONT*/',F).replace('/*CSS*/',css+game.CSS).replace('/*JS*/',js)
(D/game.OUT).write_text(h,encoding='utf-8');print(game.OUT,len(h)//1024,'KB')
