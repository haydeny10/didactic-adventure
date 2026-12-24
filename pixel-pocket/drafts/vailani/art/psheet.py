import json,sys
from PIL import Image
import numpy as np
P=json.load(open('out/parts.json'))
def look(n,pal):
    q=P[n];a=np.frombuffer(open('out/'+n+'.rgba','rb').read(),np.uint8).reshape(q['h'],q['w'],4).astype(float);ids=(a[...,1]/16).round().astype(int);c=np.array(pal)[ids];o=np.clip(c*(a[...,0:1]/118),0,255);return Image.fromarray(np.dstack([o,a[...,3]]).astype(np.uint8),'RGBA'),q
hx=lambda s:[int(s[i:i+2],16) for i in(0,2,4)]
def pal(sk,hr,wr,pt,tp,beard=0,tat=0,fl='ff7a9a'):
    s=np.array(hx(sk));return [[0,0,0],s,hx(hr),hx(wr),hx(pt),hx(tp),hx('fff4dc'),s*.62 if tat else s,[255,255,255],hx('2a1a20'),hx('8a2f38'),s*.72+np.array([255,110,100])*.28,hx(fl),hx('ffd23f'),hx(hr) if beard else s,hx(pt)]
def man(body,head,p,k=1):
    b,q=look(body,p);h,r=look(head,p);im=Image.new('RGBA',(200,240));X,Y=100,215;im.alpha_composite(b,(int(X-q['ax']),int(Y-q['ay'])));im.alpha_composite(h,(int(X+q['hd'][0]*3-r['ax']),int(Y+q['hd'][1]*3-r['ay'])));return im
A=[pal('c98a5c','2a1c1a','e0483e','ffe6b0','ffb03a'),pal('8a5638','1c1418','2a8ab0','f4f0dc','ff7a5a',1,1),pal('e0a878','4a2c1c','3aa86a','fff0b8','ff9ac0'),pal('6e4430','181014','f0a030','8a3020','4ac8b8',0,1)]
S=[('m_i0','0'),('f_w0','2'),('m_w1','5'),('f_c2','4'),('m_k0','8'),('m_k1','9'),('f_d0','6'),('f_d2','1'),('m_s0','3'),('m_u0','7'),('f_i0b','2b'),('m_w0b','5b'),('f_w2','10'),('f_g0','11'),('m_c0b','8b')]
o=Image.new('RGBA',(1600,480),(120,190,90,255))
for i,(b,h) in enumerate(S):o.alpha_composite(man('pb_'+b,'ph_'+h,A[i%4]),(i%8*200,i//8*240))
o.save('/tmp/p.png')
