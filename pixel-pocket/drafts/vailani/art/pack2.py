"""Joins the second island, its map and every newer picture into art2.js (art.js stays as it is, so old pictures are not squashed twice). Usage: ISLE=2 ./land 1 first, then python3 pack2.py [names...]"""
import json,os,io,base64,glob,sys
import numpy as np, cv2
from PIL import Image
W,HH=3840,3472;b64=lambda im,**k:(lambda b:(im.save(b,'WEBP',**k),base64.b64encode(b.getvalue()).decode())[1])(io.BytesIO())
SEA=(20,127,174,255);OUT={}
land=Image.frombytes('RGBA',(W,HH),open('out/isle1.rgba','rb').read());bg=Image.new('RGBA',(W,HH),SEA);bg.alpha_composite(land)
# the edges of the picture melt into plain sea
a=np.asarray(bg).astype(np.float32).copy();sea=np.array(SEA,np.float32);y=np.arange(HH)[:,None,None];x=np.arange(W)[None,:,None]
t=np.clip((y-752)/160,0,1)*np.clip(x/200,0,1)*np.clip((W-x)/200,0,1)*np.clip((HH-y)/160,0,1)
lum=a[...,2:3]-a[...,0:1];solid=np.asarray(land)[...,3:4]>0;far=np.where(lum>60,1-t,0);a=a*(1-far)+sea*far;bg=Image.fromarray(a.astype(np.uint8),'RGBA').convert('RGB')
PW=1280;PH=HH//3+1;OUT['LAND2']=[[b64(bg.crop((c*PW,r*PH,min(W,(c+1)*PW),min(HH,(r+1)*PH))),quality=80,method=6) for c in range(3)] for r in range(3)];print([[len(q)//1024 for q in r] for r in OUT['LAND2']])
F=np.fromfile('out/fields2.bin',np.float32).reshape(340,240,4);H=F[...,0];D=F[...,1];R=F[...,2]
h=H[1::2,1::2];d=D[1::2,1::2];r=R[1::2,1::2];gx=np.abs(np.roll(h,-1,1)-np.roll(h,1,1))/2;gz=np.abs(np.roll(h,-1,0)-np.roll(h,1,0))/2;st=np.maximum(gx,gz)
k=np.ones_like(h,int);k[st>15.5]=0;k[(r<13)&(d>0)]=2;k[d<2]=3;k[d<-190]=0
OUT['HT2']=base64.b64encode(np.round(np.where(k==2,np.maximum(h,12),h)*4).astype('<i2').tobytes()).decode();OUT['KD2']=''.join(map(str,k.ravel()));OUT['DS2']=base64.b64encode(np.clip(np.round(d/2),-127,127).astype(np.int8).tobytes()).decode()
d2=cv2.resize(D,(1200,1700),interpolation=cv2.INTER_CUBIC);cs,_=cv2.findContours((d2>-3).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);gy,gx=np.gradient(cv2.GaussianBlur(d2,(0,0),5));sh=[]
for c in cs:
    if len(c)<60:continue
    p=c[:,0,:][::7];p=np.vstack([p,p[:1]]);sm=[]
    for q in p:nx,ny=-gx[q[1],q[0]],-gy[q[1],q[0]];l=(nx*nx+ny*ny)**.5 or 1;sm.append([int(q[0]*2)+2400,int(q[1]*2),round(nx/l*9),round(ny/l*9)])
    sh.append(sm)
OUT['SHORE2']=sh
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
        sheets[si]['im'].paste(im,(x,y));AT[n]=[si+2,x,y,w,hh,round(ax,1),round(ay,1)]
    return [s['im'].crop((0,0,SZ,min(h,s['y']))) for s in sheets],AT
L=[]
for n in open('new.txt').read().split():
    w,h,ax,ay=json.load(open('out/%s.json'%n));L.append([n,Image.frombytes('RGBA',(w,h),open('out/'+n+'.rgba','rb').read()),ax,ay])
S,AT=pack(L,2048) if L else ([],{});print(len(L),'pictures on',[s.size for s in S])
js='/* The second island, and every newer picture: drawn by our own model maker (see art/) */\n'+''.join('const %s=%s;\n'%(a,json.dumps(b,separators=(',',':'))) for a,b in OUT.items())
js+='SHEETS.push(...%s);\nObject.assign(AT,%s);\n'%(json.dumps([b64(s,quality=84,alpha_quality=88,method=6) for s in S]),json.dumps(AT,separators=(',',':')))
open('../art2.js' if os.path.exists('../art.js') else 'art2.js','w').write(js);print(len(js)//1024,'KB')
np.save('/tmp/claude-0/s/510580804821/scratchpad/k2.npy',k) if os.path.isdir('/tmp/claude-0/s/510580804821/scratchpad') else 0
