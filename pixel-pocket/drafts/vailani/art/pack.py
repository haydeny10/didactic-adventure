"""Joins every picture, the island and its map into art.js"""
import json,os,io,base64,glob,sys
import numpy as np
from PIL import Image
W,HH=3840,3472;b64=lambda im,**k:(lambda b:(im.save(b,'WEBP',**k),base64.b64encode(b.getvalue()).decode())[1])(io.BytesIO())
SEA=(20,127,174,255);OUT={}
land=Image.frombytes('RGBA',(W,HH),open('out/land0.rgba','rb').read());bg=Image.new('RGBA',(W,HH),SEA);bg.alpha_composite(land)
# soften the far edge of the sea
a=np.asarray(bg).astype(np.float32).copy();y=np.arange(HH)[:,None,None];t=np.clip((y-752)/160,0,1)
sea=np.array(SEA,np.float32);d=np.abs(np.asarray(land).astype(np.float32)[...,3:4]);lum=a[...,2:3]-a[...,0:1]
far=(lum>60)*(1-t);a=a*(1-far)+sea*far;bg=Image.fromarray(a.astype(np.uint8),'RGBA').convert('RGB')
PW=1280;PH=HH//3+1;OUT['LAND']=[[b64(bg.crop((c*PW,r*PH,min(W,(c+1)*PW),min(HH,(r+1)*PH))),quality=82,method=4) for c in range(3)] for r in range(3)]
# the river when it runs: only where it differs
w=np.asarray(Image.frombytes('RGBA',(W,HH),open('out/land1.rgba','rb').read())).astype(np.int16);l=np.asarray(land).astype(np.int16);df=np.abs(w[...,:3]-l[...,:3]).sum(-1)>10
import cv2
m=cv2.GaussianBlur(cv2.dilate(df.astype(np.uint8)*255,np.ones((3,3))),(0,0),1.2);ys,xs=np.where(m>8);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
rv=np.dstack([w[...,:3],m]).astype(np.uint8)[y0:y1,x0:x1];OUT['RIVER']=[b64(Image.fromarray(rv,'RGBA'),quality=84,method=4),int(x0),int(y0),int(x1-x0),int(y1-y0)];print('river',x0,y0,x1,y1)
# pictures
SZ=2048
def pack(items,h):
    items.sort(key=lambda q:(-q[1].height,-q[1].width));sheets=[];AT={}
    for n,im,ax,ay in items:
        w,hh=im.size;ok=False
        for si,s in enumerate(sheets):
            for sh in s['sh']:
                if sh['h']>=hh and sh['h']<=hh*1.35+8 and sh['x']+w+2<=SZ:x,y=sh['x'],sh['y'];sh['x']+=w+2;ok=True;break
            if not ok and s['y']+hh+2<=h:x,y=0,s['y'];s['sh'].append({'x':w+2,'y':y,'h':hh});s['y']+=hh+2;ok=True
            if ok:break
        if not ok:s={'im':Image.new('RGBA',(SZ,h)),'sh':[{'x':w+2,'y':0,'h':hh}],'y':hh+2};sheets.append(s);si=len(sheets)-1;x=y=0
        sheets[si]['im'].paste(im,(x,y));AT[n]=[si,x,y,w,hh,round(ax,1),round(ay,1)]
    return [s['im'].crop((0,0,SZ,min(h,s['y']))) for s in sheets],AT
L=[]
for f in sorted(glob.glob('out/*.json')):
    n=os.path.basename(f)[:-5]
    if n=='parts':continue
    w,h,ax,ay=json.load(open(f));L.append([n,Image.frombytes('RGBA',(w,h),open('out/'+n+'.rgba','rb').read()),ax,ay])
S,AT=pack(L,2048);OUT['SHEETS']=[b64(s,quality=84,alpha_quality=88,method=4) for s in S];OUT['AT']=AT
P=json.load(open('out/parts.json'));L=[[n,Image.frombytes('RGBA',(q['w'],q['h']),open('out/'+n+'.rgba','rb').read()),q['ax'],q['ay']] for n,q in P.items()];S2,PT=pack(L,2048)
OUT['PARTS']=[b64(s,lossless=True,quality=100,method=6,exact=True) for s in S2];OUT['PT']={n:PT[n]+[P[n].get('hd'),P[n].get('hn')] for n in PT}
# the map: ground height and kind of ground, every 20 units
F=np.fromfile('out/fields.bin',np.float32).reshape(340,240,4);H=F[...,0];D=F[...,1];R=F[...,2]
h=H[1::2,1::2];d=D[1::2,1::2];r=R[1::2,1::2];gx=np.abs(np.roll(h,-1,1)-np.roll(h,1,1))/2;gz=np.abs(np.roll(h,-1,0)-np.roll(h,1,0))/2;st=np.maximum(gx,gz)
k=np.ones_like(h,int);k[st>15.5]=0;k[(r<13)&(d>0)]=2;k[d<2]=3;k[d<-190]=0;k[(H[1::2,1::2]>90)&(np.arange(120)[None]*20>1330)]=0
OUT['HT']=base64.b64encode(np.round(np.where(k==2,h+8,h)*4).astype('<i2').tobytes()).decode();OUT['KD']=''.join(map(str,k.ravel()));OUT['DS']=base64.b64encode(np.clip(np.round(d/2),-127,127).astype(np.int8).tobytes()).decode()
# shoreline for the waves
d2=cv2.resize(D,(1200,1700),interpolation=cv2.INTER_CUBIC);cs,_=cv2.findContours((d2>-3).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);gy,gx=np.gradient(cv2.GaussianBlur(d2,(0,0),5));sh=[]
for c in cs:
    if len(c)<60:continue
    p=c[:,0,:][::7];p=np.vstack([p,p[:1]]);sm=[];
    for q in p:nx,ny=-gx[q[1],q[0]],-gy[q[1],q[0]];l=(nx*nx+ny*ny)**.5 or 1;sm.append([int(q[0]*2),int(q[1]*2),round(nx/l*9),round(ny/l*9)])
    sh.append(sm)
OUT['SHORE']=sh;print([len(s) for s in sh]);json.dump({'k':k.tolist(),'h':h.tolist(),'d':d.tolist()},open('/tmp/map.json','w'))
js='/* The island, its people and everything on it: drawn by our own model maker (see art/) */\n'+''.join('const %s=%s;\n'%(a,json.dumps(b,separators=(',',':'))) for a,b in OUT.items());open('../art.js','w').write(js)
for a,b in OUT.items():print(a,len(json.dumps(b))//1024,'KB')
col={0:(200,40,40),1:None,2:(40,60,255),3:None};im=bg.resize((1200,1085)).convert('RGB');from PIL import ImageDraw;g=ImageDraw.Draw(im)
for j in range(170):
    for i in range(120):
        u,v=i*20+10,j*20+10;x=u*.5;yy=(v*.5-h[j,i]*.866+470)*.5
        if k[j,i] in(0,2):g.point((x,yy),fill=col[k[j,i]]);g.rectangle((x-1,yy-1,x+1,yy+1),fill=col[k[j,i]])
        if i%10==0 and j%10==0:g.text((x,yy),'%d,%d'%(u-10,v-10),fill=(0,0,0))
im.save('/tmp/nav.png')
