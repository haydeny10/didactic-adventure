import re,base64
O='/home/claude/didactic-adventure/pixel-pocket/'
shim=re.search(r'SHIM = \((.*?)\)\ndef',open(O+'tools/build_originals.py').read(),re.S).group(1);shim=eval('('+shim+')')
js='\n'.join(open(O+'originals/'+f).read() for f in ['sounds.js'])+'\n'+open('items.js').read()+'\n'+open('story.js').read()+'\n'+open('atlas.js').read()+'\n'+open('game.js').read().replace('/*@@MORE@@*/',open('more.js').read())
assert '</script' not in js.lower()
h=open('index.src.html').read()
for k,v in [('SHIM',shim),('CSS',open('style.css').read()),('FONT',base64.b64encode(open('/tmp/ff/package/files/fredoka-latin-600-normal.woff2','rb').read()).decode()),('JS',js)]:h=h.replace('@@'+k+'@@',v)
open('Wattlebrook_Farm.html','w').write(h);print('built',len(h))
