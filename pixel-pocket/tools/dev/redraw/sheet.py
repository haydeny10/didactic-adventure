import sys
from PIL import Image
G='/home/claude/didactic-adventure/pixel-pocket/site/games/';I=sys.argv[1:];s=Image.new('RGB',(5*324,-(-len(I)//5)*244))
for k,i in enumerate(I): s.paste(Image.open(G+i+'/cover.png').convert('RGB').resize((320,240)),(k%5*324,k//5*244))
s.save('/tmp/q/covers.png')
