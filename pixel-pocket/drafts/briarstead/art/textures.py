# python3 art/textures.py DL OUT     makes every surface. Photos: Poly Haven and ambientCG (CC0) and the ez-tree leaves and barks (MIT); the rest is built from them here
import sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
DL,OUT=sys.argv[1],sys.argv[2];os.makedirs(OUT,exist_ok=True);only=sys.argv[3:]
EV=DL+'/aframe-enviropacks/package/asset/';EZ=DL+'/_dgreenheck_ez-tree/package/src/';R=np.random.default_rng(7)
def rd(p,s=1024): return np.asarray(Image.open(p).convert('RGB').resize((s,s),Image.LANCZOS)).astype('f4')/255
def save(n,a,s=1024,q=82):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'));im=im if im.size[0]==s else im.resize((s,s*im.size[1]//im.size[0]),Image.LANCZOS);im.save(f'{OUT}/{n}.webp',quality=q,method=6);print(n,os.path.getsize(f'{OUT}/{n}.webp')//1024,'KB')
def blur(h,r):
    k=np.exp(-.5*(np.arange(-3*r,3*r+1)/r)**2) if r>=1 else np.array([.25,.5,.25]);k/=k.sum();o=h
    for ax in(0,1):
        t=np.zeros_like(o)
        for i,w in enumerate(k): t+=w*np.roll(o,i-len(k)//2,ax)
        o=t
    return o
def nor(h,k): # bumps from heights, green up
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;n=np.stack([-gx,gy,np.ones_like(h)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True)*.5+.5
lum=lambda a:a@np.array([.3,.59,.11],'f4')
def noise(s,f,seed=1): # smooth noise that tiles
    r=np.random.default_rng(seed).random((f,f),'f4');x=np.arange(s)*f/s;i=x.astype(int);t=x-i;t=t*t*(3-2*t);a=r[i%f][:,i%f];b=r[i%f][:,(i+1)%f];c=r[(i+1)%f][:,i%f];d=r[(i+1)%f][:,(i+1)%f];u,v=t[None,:],t[:,None];return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v
fb=lambda s,f,seed=1:sum(noise(s,f*2**i,seed+i)*.5**(i+1) for i in range(4))/.9375
def grade(a,mean,con=1,sat=1):
    l=lum(a)[...,None];a=l+(a-l)*sat;m=a.reshape(-1,3).mean(0);return np.clip((a-m)*con+np.array(mean,'f4'),0,1)
def patch(tex,lab,n,rot=True,scale=1):
    # every stone or board gets its own piece of the photo
    S=lab.shape[0];H=tex.shape[0];y,x=np.mgrid[0:S,0:S];ox=R.integers(0,H,n);oy=R.integers(0,H,n);r=R.integers(0,4,n) if rot else np.zeros(n,int);X=np.where(r[lab]%2==0,x,y);Y=np.where(r[lab]%2==0,y,x);X=np.where(r[lab]>1,-X,X);return tex[((Y*scale).astype(int)+oy[lab])%H,((X*scale).astype(int)+ox[lab])%H]
def courses(S,rows,cols,jit,seed,gap,rnd): # rows of stones, like an old wall. returns number of the stone and how far inside it a spot is
    r=np.random.default_rng(seed);hs=1+r.random(rows)*.5;hs=np.cumsum(hs)/hs.sum()*S;hs=np.r_[0,hs];wob=(fb(S,5,seed+50)-.5)*jit;woby=(fb(S,6,seed+70)-.5)*jit;y,x=np.mgrid[0:S,0:S].astype('f4');y=(y+woby)%S;x=(x+wob)%S;lab=np.zeros((S,S),int);d=np.zeros((S,S),'f4');n=0
    for i in range(rows):
        m=(y>=hs[i])&(y<hs[i+1]);k=cols+r.integers(-1,2);w=np.cumsum(.6+r.random(k));w=np.r_[0,w/w[-1]*S];off=r.random()*S;xx=(x+off)%S;j=np.clip(np.searchsorted(w,xx[m],'right')-1,0,k-1);lab[m]=n+j;dx=np.minimum(xx[m]-w[j],w[j+1]-xx[m]);dy=np.minimum(y[m]-hs[i],hs[i+1]-y[m]);a=np.maximum(rnd-dx,0);b=np.maximum(rnd-dy,0);d[m]=rnd-np.hypot(a,b);n+=k
    return lab,np.clip((d-gap)/rnd,0,1),n
def cobbles(S,g,seed): # round stones
    r=np.random.default_rng(seed);px=(np.arange(g)[None,:]+.5+(np.arange(g)[:,None]%2)*.5+(r.random((g,g))-.5)*.55)*S/g;py=(np.arange(g)[:,None]+.5+(r.random((g,g))-.5)*.55)*S/g;P=np.stack([px.ravel()%S,py.ravel()],1);y,x=np.mgrid[0:S,0:S].astype('f4');x=(x+(fb(S,12,seed)-.5)*26)%S;y=(y+(fb(S,12,seed+9)-.5)*26)%S;a=np.full((S,S),1e9,'f4');b=a.copy();lab=np.zeros((S,S),int)
    for i,(qx,qy) in enumerate(P):
        dx=np.abs(x-qx);dx=np.minimum(dx,S-dx);dy=np.abs(y-qy);dy=np.minimum(dy,S-dy);d=np.hypot(dx,dy);m=d<a;b=np.where(m,a,np.minimum(b,d));lab=np.where(m,i,lab);a=np.where(m,d,a)
    return lab,np.clip((b-a)/(S/g)*1.6-.12,0,1),len(P)
ok=lambda n:not only or n in only
rock=rd(EV+'rock_05_2k_jpg/rock_05_diff_2k.jpg');mossy=rd(EV+'mossy_rock_2k_jpg/mossy_rock_diff_2k.jpg');plank=rd(EV+'brown_planks_04_2k_jpg/brown_planks_04_diff_2k.jpg');sand=rd(EV+'sandstone_cracks_2k_jpg/sandstone_cracks_diff_2k.jpg')
if ok('ground'):
    t=rd(EZ+'app/public/grass.jpg');save('g_grass',grade(t,(.23,.27,.115),1.15,1.1));save('g_grass_n',nor(blur(lum(t),1),5),512)
    t=rd(EV+'forrest_ground_03_2k_jpg/forrest_ground_03_diff_2k.jpg');save('g_forest',grade(t,(.29,.235,.16),1.25,1.05));save('g_forest_n',rd(EV+'forrest_ground_03_2k_jpg/forrest_ground_03_nor_2k.jpg',512),512)
    d=rd(EZ+'app/public/dirt_color.jpg');l,h,n=cobbles(1024,26,4);peb=patch(rock,l,n);h2=np.clip(h*1.5-.35,0,1);k=(R.random(n)>.86)[l]*np.minimum(1,h2*4);save('g_dirt',grade(d*(1-k[...,None])+grade(peb,(.3,.25,.2),1,.8)*k[...,None],(.36,.285,.205),1.1,.9));save('g_dirt_n',nor(blur(lum(d)*.25+k*h2*.9,1),9),512)
    save('g_rock',grade(rd(EV+'mossy_rock_2k_jpg/mossy_rock_diff_2k.jpg')*.55+rock*.45,(.36,.355,.33),1.25,.6));save('g_rock_n',rd(EV+'mossy_rock_2k_jpg/mossy_rock_nor_2k.jpg',512),512)
    l,h,n=cobbles(1024,13,11);c=grade(patch(rock,l,n),(.44,.42,.385),1.1,.5)*(.78+.4*R.random(n))[l][...,None];m=np.minimum(1,h*5)[...,None];hh=np.sqrt(h);save('g_cobble',np.clip((c*(.62+.45*hh[...,None]))*m+grade(d,(.2,.165,.12),1)*(1-m),0,1));save('g_cobble_n',nor(blur(hh*.9+lum(c)*.25,1),16),512)
if ok('wall'):
    l,h,n=courses(1024,8,5,26,5,5,26);tint=np.stack([.86+.3*R.random(n)]*3,-1)*(1+(R.random((n,1))-.5)*np.array([.14,.02,-.14]));c=grade(patch(rock,l,n),(.47,.44,.385),1.25,.55)*.65+patch(mossy,l,n)*.35;c=c*tint[l];m=np.minimum(1,h*6)[...,None];hh=np.sqrt(h);mo=grade(sand,(.43,.39,.32),.9,.5);save('stone',(c*(.7+.34*hh[...,None]))*m+mo*.72*(1-m),1024,84);save('stone_n',nor(blur(hh*.8+lum(c)*.5+lum(mo)*.1,1),15),512)
if ok('plaster'):
    f=fb(1024,4,31)[...,None];c=grade(sand,(.78,.715,.59),.75,.42);c=c*(.84+.28*f);g=np.clip(fb(1024,9,77)-.56,0,1)[...,None]*1.6;save('plaster',c*(1-g*.4),1024,80);save('plaster_n',rd(EV+'sandstone_cracks_2k_jpg/sandstone_cracks_nor_2k.jpg',512),512)
if ok('wood'):
    save('planks',grade(plank,(.33,.265,.205),1.15,.62));save('planks_n',rd(EV+'brown_planks_04_2k_jpg/brown_planks_04_nor_2k.jpg',512),512)
    t=rd(EV+'WoodFloor041_2K-JPG/WoodFloor041_2K_Color.jpg',2048);b=t[:1024,120:240].mean(1,keepdims=True);w=rd(EV+'Wood027_2K-JPG/Wood027_2K_Color.jpg');cr=np.clip((noise(1024,48,3)[:,:]*.5+.5),0,1)
    y=np.arange(1024);g=np.zeros((1024,1024),'f4')
    for i in range(46): # long cracks with the grain
        y0=R.integers(0,1024);x0=R.integers(0,1024);L=R.integers(160,620);xs=(x0+np.arange(L))%1024;p=y0+np.cumsum((R.random(L)-.5)*.9);wd=(1.2+R.random()*2.6)*np.sin(np.linspace(0,np.pi,L))
        for o in(-3,-2,-1,0,1,2,3): g[(p+o).astype(int)%1024,xs]=np.maximum(g[(p+o).astype(int)%1024,xs],np.clip(wd-abs(o),0,1))
    gr=noise(1024,256,8);gr=np.stack([np.interp(np.arange(1024),np.arange(0,1024),gr[i]) for i in range(1024)]);st=np.repeat(R.random((1024,1)).astype('f4'),1024,1);st=blur(st,1)
    c=grade(w,(.25,.18,.125),2.4,.9)*(.72+.5*st[...,None])*(1-.72*g[...,None]);save('beam',c);save('beam_n',nor(blur(lum(c),1)-g*.25,14),512)
if ok('thatch'):
    S=1024;K=2;im=Image.new('RGB',(S*K,S*K),(70,54,32));hm=Image.new('L',(S*K,S*K),0);d=ImageDraw.Draw(im);dh=ImageDraw.Draw(hm);co=5;pal=np.array([(176,146,92),(150,120,72),(198,170,116),(126,100,62),(160,138,100),(110,92,66),(186,152,88)])
    for c in range(co-1,-2,-1): # the lowest row first, each row lies over the one below
        base=(c+1)/co*S
        for i in range(5200):
            x=R.random()*S;y1=base+R.random()**2*34-R.random()*30;L=S/co*(.9+R.random()*.6);a=(R.random()-.5)*.16;q=i/5200;col=pal[R.integers(len(pal))]*(.55+.5*q)*(.85+R.random()*.3);w=int(2+R.random()*4);z=int(40+150*q+R.random()*50)
            for ox in(-S,0,S):
                for oy in(-S,0,S):
                    p=[((x+ox)*K,(y1+oy)*K),((x+ox-a*L)*K,(y1+oy-L)*K)]
                    if max(p[0][1],p[1][1])<0 or min(p[0][1],p[1][1])>S*K or max(p[0][0],p[1][0])<0 or min(p[0][0],p[1][0])>S*K: continue
                    d.line(p,tuple(int(min(255,v)) for v in col),w);dh.line(p,z,w)
    c=np.asarray(im.resize((S,S),Image.LANCZOS)).astype('f4')/255;h=np.asarray(hm.resize((S,S),Image.LANCZOS)).astype('f4')/255;y=np.arange(S)[:,None]/S*co%1;sh=1-.28*np.exp(-y*7);c=c*sh[...,None]*(.8+.4*fb(S,5,90))[...,None];save('thatch',grade(c,(.45,.365,.235),1.05,.85),1024,80);save('thatch_n',nor(h*.5+y*.35,7),1024,80)
if ok('shingle'):
    l,h,n=courses(1024,9,9,5,21,2,5);y,x=np.mgrid[0:1024,0:1024];t=np.rot90(plank[60:180,:]);t=np.tile(t,(1,9,1))[:1024,:1024];c=patch(t,l,n,False)
    r=np.random.default_rng(21);hs=1+r.random(9)*.5;hs=np.r_[0,np.cumsum(hs)/hs.sum()*1024];i=np.clip(np.searchsorted(hs,y[:,0],'right')-1,0,8);v=((y[:,0]-hs[i])/(hs[i+1]-hs[i]))[:,None];c=grade(c,(.34,.285,.225),1.25,.9)*(.62+.62*R.random(n))[l][...,None];c*=(.42+.58*np.minimum(1,v*5))[...,None];c*=(.45+.55*np.minimum(1,h*3))[...,None];ms=np.clip(fb(1024,6,44)*1.9-1.02,0,1)[...,None];c=c*(1-ms*.6)+np.array([.2,.24,.09])*ms*.6;save('shingle',c);save('shingle_n',nor(blur(v*.7+np.minimum(1,h*2)*.3+lum(c)*.4,1),12),512)
if ok('cloth'):
    y,x=np.mgrid[0:512,0:512];t=np.pi*2/8;a=np.sin(x*t/1);b=np.sin(y*t/1);o=((x//4+y//4)%2).astype('f4');hh=blur(np.where(o>0,np.abs(a),np.abs(b)).astype('f4'),1);f=fb(512,8,6);th=noise(512,128,9)*.5+noise(512,64,5)*.5;sl=np.repeat(R.random((512,1)),512,1)*.5+np.repeat(R.random((1,512)),512,0)*.5;c=.5*(.72+.2*hh)*(.8+.3*f)*(.86+.28*th)*(.9+.2*sl);save('cloth',np.stack([c/c.mean()*.5]*3,-1),512,82);save('cloth_n',nor(hh*.35+f*3.2+th*.4,1.5),512,86)
    m=noise(512,64,2)*.5+fb(512,8,4)*.5;s=np.stack([np.roll(R.random((512,512)),i,1) for i in range(18)]).mean(0);s=(s-s.mean())/s.std();c=.5*(.75+.5*m+.05*s);save('metal',np.stack([c]*3,-1),512,82);save('metal_n',nor(s*.05+m*1.5,2),512)
    K=DL+'/ara3d-data/package/assets/textures/'
    for n,f in(('skinM','skin_young_caucasian_male'),('skinF','skin_young_caucasian_female'),('skinO','skin_old_caucasian_male')): save(n,rd(K+f+'.jpg'),1024,86)
    save('eye',rd(K+'eyes_brown.png',256),256)
    for n,f in(('hair_short','hair_short02'),('hair_tail','hair_ponytail01')): Image.open(K+f+'.png').convert('RGBA').resize((1024,1024),Image.LANCZOS).save(f'{OUT}/{n}.webp',quality=84,alpha_quality=85,exact=True)
    l,h,n=cobbles(512,40,3);f=fb(512,6,12);c=.5*(.75+.5*f)*(.86+.18*np.sqrt(h));save('leather',np.stack([c]*3,-1),512,82);save('leather_n',nor(blur(np.sqrt(h)*.25+f*.9,1),5),512)
    s=R.random((512,512)).astype('f4');s=np.stack([np.roll(s,i,0) for i in range(26)]).mean(0);s=(s-s.mean())/s.std();f=fb(512,10,3);c=.5+.1*s+.18*(f-.5);save('fur',np.stack([c]*3,-1),512,80);save('fur_n',nor(s*.12+f*.3,4),512)
if ok('trees'):
    for n,o in(('oak','bark_oak'),('pine','bark_pine'),('birch','bark_birch')): save(o,rd(EZ+f'lib/assets/bark/{n}_color_1k.jpg'),512,82);save(o+'_n',rd(EZ+f'lib/assets/bark/{n}_normal_1k.jpg'),512,82)
    for n in('oak','ash','pine','aspen'):
        a=np.asarray(Image.open(EZ+f'lib/assets/leaves/{n}_color.png').convert('RGBA').resize((512,512),Image.LANCZOS)).astype('f4')/255
        if n=='aspen': # the photo is autumn gold, this makes it summer green
            l=lum(a[...,:3]);a[...,:3]=np.stack([l*.62,l*.86,l*.26],-1)*.95
        m=a[...,3:]>.5;c=a[...,:3]*m;w=m.astype('f4') # colour carries on past the edge so far leaves have no pale rim
        for r in(1,2,4,8,16,32): c2=blur(c,r);w2=blur(w,r);f=c2/np.maximum(w2,1e-4);c=np.where(m,a[...,:3],f);w=np.where(w2>1e-3,1,0).astype('f4');c=c*w
        Image.fromarray((np.clip(np.concatenate([c,a[...,3:]],-1),0,1)*255).astype('u1')).save(f'{OUT}/leaf_{n}.webp',quality=86,alpha_quality=90,method=6,exact=True);print('leaf',n)
