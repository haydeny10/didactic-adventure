import sys,json
from PIL import Image
n=sys.argv[2:];C=int(sys.argv[1]);S=1800//C;o=Image.new('RGB',(S*C,S*((len(n)-1)//C+1)),(126,196,92))
for i,q in enumerate(n):
    try:w,h,_,_=json.load(open('out/%s.json'%q))
    except: continue
    a=Image.frombytes('RGBA',(w,h),open('out/%s.rgba'%q,'rb').read());a.thumbnail((S-6,S-6));o.paste(a,(i%C*S+(S-a.width)//2,i//C*S+(S-a.height)//2),a)
o.save('/tmp/s.png')
