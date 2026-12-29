# joins the drawn pictures (art/out/*.png from cr.js and dolls.js) into sheet.webp + sheet.json: name -> [x, y, w, h, foot x, foot y, px a unit]
import json,sys
from pathlib import Path
from PIL import Image
O=Path(sys.argv[1]); L=[]
for f in sorted(O.glob('*.json')):
    if f.stem in('parts',):continue
    w,h,ax,ay,k=json.load(open(f)); L.append((f.stem,Image.open(O/(f.stem+'.png')),ax,ay,k))
for i in range(8):
    a=Image.open(O/f'p{i}_.png'); b=(100,150,200,306); L.append((f'p{i}',a.crop(b),50,130,3))
L.sort(key=lambda q:-q[1].height); W=1600;x=y=h=0;at={}
for n,i,ax,ay,k in L:
    if x+i.width+2>W:x=0;y+=h+2;h=0
    at[n]=[x,y,i.width,i.height,ax,ay,k];x+=i.width+2;h=max(h,i.height)
o=Image.new('RGBA',(W,y+h))
for n,i,*_ in L:o.paste(i,(at[n][0],at[n][1]))
o.save('sheet.webp',quality=88,method=6);json.dump(at,open('sheet.json','w'));print(o.size,Path('sheet.webp').stat().st_size)
