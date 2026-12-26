from pathlib import Path
import base64,pad
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8')
b=lambda f:base64.b64encode((D/f).read_bytes()).decode()
F=''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}" for n,w,f in(('Caprasimo',400,'caprasimo-latin-400-normal.woff2'),('Nunito',700,'nunito-latin-700-normal.woff2'),('Nunito',900,'nunito-latin-900-normal.woff2')))
js='\n'.join([pad.gl(r('gl.js')),r('models.js'),r('shapes.js'),r('machines.js'),r('field.js'),pad.audio(r('audio.js')),r('paddock.js')]).replace('</script','<\\/script')
h=r('index.src.html').replace('/*FONT*/',F).replace('/*CSS*/',r('style.css')+r('paddock.css')).replace('/*JS*/',js)
(D/'Kookaburra_Mowing.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
