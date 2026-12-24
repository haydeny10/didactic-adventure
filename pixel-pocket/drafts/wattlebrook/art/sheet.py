import json,sys
from PIL import Image
D='/home/claude/farm/art/out/';n=sys.argv[1:];W=1800;x=y=r=0;o=Image.new('RGB',(W,1800),(134,200,84))
for k in n:
  w,h,ax,ay=json.load(open(D+k+'.json'));im=Image.frombytes('RGBA',(w,h),open(D+k+'.rgba','rb').read())
  if x+w>W:x=0;y+=r+6;r=0
  o.paste(im,(x,y),im);x+=w+8;r=max(r,h)
o.crop((0,0,W,min(1800,y+r+4))).save('/tmp/w.png')
