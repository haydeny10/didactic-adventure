from pathlib import Path
import base64
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8')
b=lambda f:base64.b64encode((D/f).read_bytes()).decode()
F=''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}" for n,w,f in(('Caprasimo',400,'caprasimo-latin-400-normal.woff2'),('Nunito',700,'nunito-latin-700-normal.woff2'),('Nunito',900,'nunito-latin-900-normal.woff2')))
import looks
js='\n'.join([looks.gl(r('gl.js')),r('models.js'),r('shapes.js'),r('gardens.js'),r('audio.js'),looks.game(r('game.js'))]).replace('</script','<\\/script')
js=js.replace('/*PICS*/',(D/'pics.js').read_text() if (D/'pics.js').exists() else 'const PICS={};')
h=r('index.src.html').replace('Kookaburra Mowing Co</title>','Mowing Looks</title>').replace('<div id="say">','<div id="looks"></div><div id="say">').replace('/*FONT*/',F).replace('/*CSS*/',r('style.css')+r('looks.css')).replace('/*JS*/',js)
(D/'Mowing_Looks.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
