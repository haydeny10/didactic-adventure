# python3 tools/dev/picsheet.py out.png name name...   joins cover pictures into one sheet to look at
import sys
from PIL import Image
o=Image.new('RGB',(1600,200*((len(sys.argv)-3)//8+1)),(120,170,120))
for i,n in enumerate(sys.argv[2:]):
    a=Image.open('tools/dev/pics/'+n+'.png').convert('RGBA'); a.thumbnail((195,195)); o.paste(a,(i%8*200,i//8*200),a)
o.save(sys.argv[1])
