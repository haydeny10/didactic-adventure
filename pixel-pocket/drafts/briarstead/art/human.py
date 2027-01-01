# python3 art/human.py DATA OUT    builds the people: real proportions from the CC0 MakeHuman body, with our own old-fashioned clothes cut from it.  units in: 10 cm, out: metres
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(__file__));from pack import load
D,OUT=sys.argv[1],sys.argv[2];os.makedirs(OUT,exist_ok=True)
BM,BA=load(D+'/base.pack');TM,TA=load(D+'/targets.pack');V0=BA['positions'].reshape(-1,3).astype('f8');NV=len(V0)
def target(n):
    o,c,s=TM['targets'][n];r=np.zeros((NV,3));
    if not c: return r
    i=np.cumsum(TA['idx'][o:o+c].astype('i8'));v=np.stack([((TA[a+'hi'][o:o+c].astype('i4')<<8)|TA[a+'lo'][o:o+c]).astype('u2').astype('i2') for a in'xyz'],1).astype('i8').cumsum(0);r[i]=((v+32768)%65536-32768)*s;return r
BONES=['hips','spine','chest','neck','head']+[b+s for s in'LR' for b in('clav','arm','fore','hand','f1','f2','th','leg','shin','foot','toe')];BI={b:i for i,b in enumerate(BONES)}
def mb(n):
    s=n[-1] if n[-2:]in('.L','.R') else'';b=n[:-2] if s else n
    if b.startswith(('finger1',)): return'th'+s
    if b.startswith('finger'): return('f1' if b.endswith('-1') else'f2')+s
    for k,v in(('metacarpal','hand'),('wrist','hand'),('lowerarm','fore'),('upperarm','arm'),('shoulder','clav'),('clavicle','clav'),('upperleg','leg'),('lowerleg','shin'),('foot','foot'),('toe','toe')):
        if b.startswith(k): return v+s
    if b in('root','spine05')or b.startswith('pelvis'): return'hips'
    if b in('spine04','spine03'): return'spine'
    if b in('spine02','spine01','breast')or b.startswith('breast'): return'chest'
    return'neck' if b.startswith('neck') else'head'
MAP=np.array([BI[mb(b['name'])] for b in BM['bones']]);W0=np.zeros((NV,len(BONES)))
for v in range(NV):
    a,b=BA['wOff'][v],BA['wOff'][v+1]
    for k in range(a,b): W0[v,MAP[BA['wBone'][k]]]+=BA['wVal'][k]
W0/=np.maximum(W0.sum(1,keepdims=True),1e-6);J=BM['joints'];jt=lambda V,n:V[J[n]].mean(0)
HEAD={'hips':'spine05____head','spine':'spine04____head','chest':'spine02____head','neck':'neck01____head','head':'head____head','clav':'clavicle','arm':'upperarm01','fore':'lowerarm01','hand':'wrist','f1':'finger3-1','f2':'finger3-2','th':'finger1-1','leg':'upperleg01','shin':'lowerleg01','foot':'foot','toe':'toe3-1'}
def skeleton(V):
    P=[]
    for b in BONES: P.append(jt(V,HEAD[b]) if b in HEAD and'____'in HEAD[b] else jt(V,HEAD[b[:-1]]+'.'+b[-1]+'____head'))
    return np.array(P)
PAR={'hips':None,'spine':'hips','chest':'spine','neck':'chest','head':'neck','clav':'chest','arm':'clav','fore':'arm','hand':'fore','f1':'hand','f2':'f1','th':'hand','leg':'hips','shin':'leg','foot':'shin','toe':'foot'}
par=[-1 if b=='hips' else BI[PAR[b]] if b in PAR else BI.get(PAR[b[:-1]]+b[-1],BI.get(PAR[b[:-1]])) for b in BONES]
def quads(A): return A['faceVerts'].reshape(-1,4).astype('i8'),A['faceUVs'].reshape(-1,4).astype('i8'),A['uvs'].reshape(-1,2).astype('f8')
def normals(P,F):
    n=np.zeros_like(P);fn=np.cross(P[F[:,2]]-P[F[:,0]],P[F[:,3]]-P[F[:,1]])
    for k in range(4): np.add.at(n,F[:,k],fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def edges(F): e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]]);return e[e[:,0]!=e[:,1]]
def smooth(P,F,n,k=.5,hold=None):
    e=edges(F);e=np.unique(np.sort(e,1),axis=0);c=np.zeros(len(P));np.add.at(c,e[:,0],1);np.add.at(c,e[:,1],1);P=P.copy()
    for _ in range(n):
        s=np.zeros_like(P);np.add.at(s,e[:,0],P[e[:,1]]);np.add.at(s,e[:,1],P[e[:,0]]);q=np.where(c[:,None]>0,s/np.maximum(c,1)[:,None],P)
        if hold is not None: q[hold]=P[hold]
        P+= (q-P)*k
    return P
def compact(P,F,W): u,i=np.unique(F,return_inverse=True);return P[u],i.reshape(F.shape),W[u],u
def wave(p,f,a): x,y,z=(p*f).T;return a*(np.sin(x*1.7+1.3*np.sin(y*.9+z))+np.sin(z*2.1+1.7*np.sin(x*.8-y*1.3))+.6*np.sin(y*3.1+x*2+z))[:,None]
def cavity(P,F,N,k=5): # folds and hollows are darker, ridges a little lighter
    c=((smooth(P,F,2,1)-P)*N).sum(1);return np.clip(1-c*k,.55,1.18)[:,None]
class Fig:
    def __init__(s,mac,hi):
        s.V=V0.copy()
        for n,w in mac.items(): s.V+=target(n)*w
        s.out=[];s.hi=hi;s.sk=skeleton(s.V)
        if hi: F,U,uv=quads(BA);s.P,s.W=s.V,W0;s.F,s.U,s.uv=F,U,uv
        else:
            m,A=load(f'{D}/proxies/body_{s_proxy(mac)}.pack');s.P,s.W=s.fit(m,A);s.F,s.U,s.uv=quads(A)
        s.N=normals(s.P,s.F);s.dom=s.W.argmax(1);s.B=s.V[:13380];s.bd=W0[:13380].argmax(1);s.floor=s.V[:13380,1].min()
    def fit(s,m,A):
        r=A['refs'].reshape(-1,3).astype('i8');w=A['weights'].reshape(-1,3);o=A['offsets'].reshape(-1,3);sc=np.array([abs(s.V[a,i]-s.V[b,i])/d for i,(a,b,d) in enumerate(m['scale'])]);return (s.V[r]*w[...,None]).sum(1)+o*sc,(W0[r]*w[...,None]).sum(1).clip(0)
    def add(s,P,F,UV,W,layer,col,N=None): # UV given for every corner
        N=normals(P,F) if N is None else N;k=np.round(np.concatenate([F.reshape(-1,1),UV.reshape(-1,2)*4096],1)).astype('i8');u,i=np.unique(k,axis=0,return_inverse=True);i=i.reshape(-1,4);v=u[:,0];c=np.broadcast_to(np.array(col,'f8') if np.ndim(col)<2 else np.array(col)[v],(len(v),3))
        t=[];[t.extend([(a,b,c_),(a,c_,d)] if c_!=d and a!=d else[(a,b,c_)]) for a,b,c_,d in i];s.out.append((P[v],N[v],u[:,1:]/4096,c,np.full(len(v),layer),W[v],np.array(t)))
    def body(s,keep,layer,col=(1,1,1),some=False): f=keep[s.F].any(1) if some else keep[s.F].all(1);s.add(s.P,s.F[f],s.uv[s.U[f]],s.W,layer,col,s.N)
    def cloth(s,keep,off,sm,layer,col,least=.06,fold=.04,rep=7,shape=None,rim=.1,some=False,pre=0):
        f=(keep[s.F].any(1) if some else keep[s.F].all(1));P,F,W,u=compact(s.P,s.F[f],s.W);P=smooth(P,F,pre);B=P;N=normals(P,F);o=off[u][:,None] if np.ndim(off) else off;P=P+N*o;P=P+N*wave(P,1.15,fold)
        if shape: P=shape(P)
        P=smooth(P,F,sm);dd=((P-B)*N).sum(1);P=P+N*np.clip(least-dd,0,None)[:,None];P=smooth(P,F,1);UV=s.uv[s.U[f]]*rep;CC=np.array(col,'f8')*cavity(P,F,normals(P,F))
        if rim: # turn the edge in, so cloth looks thick
            e=edges(F);key=e.min(1)*100000+e.max(1);q,inv,ct=np.unique(key,return_inverse=True,return_counts=True);b=e[ct[inv]==1];N2=normals(P,F);r=np.unique(b);m=-np.ones(len(P),int);m[r]=len(P)+np.arange(len(r));P=np.r_[P,P[r]-N2[r]*rim];W=np.r_[W,W[r]];nf=np.stack([b[:,1],b[:,0],m[b[:,0]],m[b[:,1]]],1);uvv=np.zeros((len(P),2));uvv[F.ravel()]=UV.reshape(-1,2);uvv[m[r]]=uvv[r]+.03;F=np.r_[F,nf];UV=np.r_[UV,uvv[nf]];CC[r]*=.62;CC=np.r_[CC,CC[r]*.7]
        s.add(P,F,UV,W,layer,np.clip(CC,0,1));return P[np.isin(W.argmax(1),[BI[k] for k in('hips','spine','chest','legL','legR')])]
    def ring(s,cloudP,c,y,h=.35,n=40,pad=0):
        m=abs(cloudP[:,1]-y)<h;q=cloudP[m];a=np.arctan2(q[:,0]-c[0],q[:,2]-c[2]);r=np.hypot(q[:,0]-c[0],q[:,2]-c[2]);o=np.zeros(n)
        for i in range(n): d=np.abs((a-i/n*2*np.pi+np.pi)%(2*np.pi)-np.pi);o[i]=r[d<2*np.pi/n*1.1].max() if (d<2*np.pi/n*1.1).any() else 0
        o=np.where(o==0,o.max(),o)
        for _ in range(3): o=(np.roll(o,1)+np.roll(o,-1)+2*o)/4
        return o+pad
    def loft(s,R,Wf,layer,col,ru,rv,close=False,shade=None): # rings of points, each n long
        R=np.array(R);k,n,_=R.shape;P=R.reshape(-1,3);col=np.array(col,'f8') if shade is None else np.clip(np.array(col,'f8')*np.array(shade).reshape(-1,1),0,1);F=[];UV=[]
        L=np.r_[0,np.cumsum(np.linalg.norm(R[1:]-R[:-1],axis=2).mean(1))]
        for i in range(k-1):
            for j in range(n): j2=(j+1)%n;F.append((i*n+j,(i+1)*n+j,(i+1)*n+j2,i*n+j2));UV.append([(j/n*ru,L[i]*rv),(j/n*ru,L[i+1]*rv),((j+1)/n*ru,L[i+1]*rv),((j+1)/n*ru,L[i]*rv)])
        F=np.array(F);UV=np.array(UV);N=normals(P,F);c=R.mean(1,keepdims=True);flip=((N.reshape(k,n,3)*(R-c)).sum()<0)
        if flip: F=F[:,::-1];UV=UV[:,::-1];N=-N
        s.add(P,F,UV,Wf(P),layer,col,N)
    def skirt(s,top,y0,y1,flare,layer,col,rep=5,n=64,slit=0,pleat=.06,thick=True):
        c=s.sk[BI['hips']].copy();c[2]=top[abs(top[:,1]-y0)<.4][:,2].mean();r0=s.ring(top,c,y0,n=n,pad=.03);a=np.arange(n)/n*2*np.pi;K=12;R=[];SH=[];hip=s.ring(s.B[np.isin(s.bd,[BI['hips'],BI['legL'],BI['legR'],BI['spine']])],c,s.sk[BI['legL']][1]-.3,.5,n,.16)
        for i in range(K):
            t=i/(K-1);y=y0+(y1-y0)*t;r=np.maximum(r0*(1-t)+hip*t if t<.5 else hip,r0*(1-min(1,t*2))+hip*min(1,t*2))+flare*t**1.3;w=np.sin(a*11+1+.5*np.sin(a*3))+.55*np.sin(a*17+2.2)+.3*np.sin(a*5);g=min(1,t*3.2)*(.35+.65*t);r=r+pleat*1.9*g*w;SH.append(np.clip(.9+.3*g*(w/1.6),.5,1.15)*(1-.0*t)*(.72 if i==K-1 else 1));R.append(np.stack([c[0]+np.sin(a)*r,np.full(n,y)+(.05*np.sin(a*5)*t),c[2]+np.cos(a)*r],1))
        if thick: q=R[-1].copy();m=q.mean(0);R.append(q+(m-q)*.045+np.array([0,.02,0]));R.append(q+(m-q)*.09+np.array([0,.3,0]));SH+=[SH[-1]*.8,SH[-1]*.5]
        yl=s.sk[BI['legL']][1]
        def Wf(P):
            W=np.zeros((len(P),len(BONES)));t=np.clip((y0-P[:,1])/(y0-y1),0,1);k=np.clip((t-.12)*1.25,0,.9)*(1 if y1>s.sk[BI['shinL']][1]-1 else .8);x=np.clip((P[:,0]-c[0])/1.1*.5+.5,0,1);x=x*x*(3-2*x);W[:,BI['hips']]=1-k;W[:,BI['legL']]=k*x;W[:,BI['legR']]=k*(1-x);return W
        s.loft(R,Wf,layer,col,rep*2,rep/10,shade=SH)
    def belt(s,top,y,layer,col,h=.5,pad=.1):
        n=40;c=s.sk[BI['hips']].copy();c[2]=top[abs(top[:,1]-y)<.4][:,2].mean();r=s.ring(top,c,y,n=n,pad=pad);a=np.arange(n)/n*2*np.pi;R=[np.stack([c[0]+np.sin(a)*(r+dr),np.full(n,y+dy),c[2]+np.cos(a)*(r+dr)],1) for dy,dr in((h/2,-.12),(h/2,0),(h/2-.03,.03),(-h/2+.03,.03),(-h/2,0),(-h/2,-.12))]
        def Wf(P): W=np.zeros((len(P),len(BONES)));W[:,BI['spine']]=.5;W[:,BI['hips']]=.5;return W
        s.loft(R,Wf,layer,col,8,.5);s.out[-1]=s.out[-1];k=c+np.array([0,0,0]);z=r[0]+.05;return y,c[2]+z
    def pin(s,c,x,y,z,w,h,d,layer,col,bone): # a small box fixed to one bone: buckle, pouch, button
        q=np.array([[sx*w,sy*h,sz*d] for sz in(0,1) for sy in(-1,1) for sx in(-1,1)],'f8')*[.5,.5,1]+[x,y,z];F=np.array([[4,5,7,6],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]]);P=q[F].reshape(-1,3);f=np.arange(20).reshape(-1,4);W=np.zeros((20,len(BONES)));W[:]=[1. if b==bone else 0 for b in BONES];uv=np.tile(np.array([[0,0],[w*.3,0],[w*.3,h*.3],[0,h*.3]]),(5,1,1))+x*.2;s.add(P,f,uv,W,layer,col)
    def strap(s,top,layer,col,up=1.,w=.3,pad=.07): # a band from one shoulder to the other hip
        c=s.sk[BI['chest']].copy();y1,y0=s.sk[BI['neck']][1]-.25,s.sk[BI['hips']][1]+.55;n=56;a=np.arange(n)/n*2*np.pi;ym=(y0+y1)/2;yy=ym-(y1-y0)/2*np.sin(a)*up*1.0;q=top;qa=np.arctan2(q[:,0]-c[0],q[:,2]-c[2]);qr=np.hypot(q[:,0]-c[0],q[:,2]-c[2]);r=np.zeros(n)
        for i in range(n): d=np.abs((qa-a[i]+np.pi)%(2*np.pi)-np.pi);m=(d<.17)&(abs(q[:,1]-yy[i])<.35);r[i]=qr[m].max() if m.any() else np.nan
        r=np.interp(a,a[~np.isnan(r)],r[~np.isnan(r)])
        for _ in range(4): r=(np.roll(r,1)+np.roll(r,-1)+2*r)/4
        R=[np.stack([c[0]+np.sin(a)*(r+pad+e),yy+dy,c[2]+np.cos(a)*(r+pad+e)],1) for dy,e in((w/2,-.1),(w/2,0),(w/2-.04,.035),(-w/2+.04,.035),(-w/2,0),(-w/2,-.1))]
        def Wf(P): W=np.zeros((len(P),len(BONES)));t=np.clip((P[:,1]-y0)/(y1-y0),0,1);W[:,BI['chest']]=t;W[:,BI['spine']]=1-t;return W
        s.loft(R,Wf,layer,col,9,.5,shade=[np.full(n,v) for v in(.6,.75,1,1,.75,.6)]);i=int(n*.25);return c[0]+r[i]+pad,yy[i],c[2]
    def collar(s,layer,col,y0,y1,pad,fold=.12):
        n=36;nk=s.B[np.isin(s.bd,[BI['neck'],BI['head'],BI['chest']])];a=np.arange(n)/n*2*np.pi;R=[];c=s.sk[BI['neck']]*.5+s.sk[BI['head']]*.5
        for t,e in((0,.2),(.3,.1),(.7,.03),(1,0),(1.03,.05),(.8,.12),(.55,.17)):
            y=y0+(y1-y0)*t;q=nk[abs(nk[:,1]-y)<.25];q=q[np.hypot(q[:,0]-c[0],q[:,2]-c[2])<1.1];cc=np.array([c[0],y,(q[:,2].min()+q[:,2].max())/2]);r=s.ring(q,cc,y,.3,n);r=r*.5+r.mean()*.5+pad+e;R.append(np.stack([cc[0]+np.sin(a)*r,np.full(n,y)-.16*np.cos(a)*(1 if t>.2 else 2.2)+.02*np.sin(a*7),cc[2]+np.cos(a)*r],1))
        def Wf(P): W=np.zeros((len(P),len(BONES)));t=np.clip((P[:,1]-y0)/(y1-y0),0,1)*.75;W[:,BI['neck']]=t;W[:,BI['chest']]=1-t;return W
        s.loft(R,Wf,layer,col,3,.4,shade=[np.full(n,v) for v in(.6,.85,1,.95,.9,1,.7)])
    def boot(s,S,top,layer,col,sole):
        for sd in'LR':
            kn,an,to=s.sk[BI['shin'+sd]],s.sk[BI['foot'+sd]],s.sk[BI['toe'+sd]];d=to-an;d[1]=0;d/=np.linalg.norm(d);x=np.array([d[2],0,-d[0]]);pk=np.isin(s.bd,[BI[k+sd] for k in('shin','foot','toe')]);own=s.B[pk];n=20;a=np.arange(n)/n*2*np.pi;R=[]
            for t in np.linspace(1,0,7):
                y=an[1]-.22+(kn[1]-an[1])*top*t+.22*t;q=own[abs(own[:,1]-y)<.28];c=q.mean(0);r=s.ring(q,c,y,.6,n);r=r*.35+r.mean()*.65+.13+.09*(t==1)+.03*np.sin(t*19);R.append(np.stack([c[0]+np.sin(a)*r,np.full(n,y),c[2]+np.cos(a)*r],1))
            R.insert(0,R[0]*1);R[0]=R[1]+(R[1].mean(0)-R[1])*.1-np.array([0,.25,0])
            one=lambda b:(lambda P:np.eye(len(BONES))[np.full(len(P),BI[b])])
            s.loft(R,one('shin'+sd),layer,col,3,.35);ft=own[np.isin(s.bd[pk],[BI['foot'+sd],BI['toe'+sd]])];u=(ft-an)@d;v=(ft-an)@x;lo,hi=u.min()-.1,u.max()+.16;R=[];fl=s.floor;m=18;b=np.arange(m)/m*2*np.pi;K=13
            for i in range(K):
                t=i/(K-1);p=lo+(hi-lo)*t;near=abs(u-p)<.32;e=np.sqrt(max(.02,1-abs(2*t-1)**5));vv=v[near];w=(vv.max()-vv.min())/2*.94+.07;cx=(vv.max()+vv.min())/2;H=np.interp(t,[0,.18,.36,.55,.8,1],[1.15,1.35,1.15,.86,.62,.5]);w=w*e;hh=H*(.55+.45*e);cs,sn=np.cos(b),np.sin(b);sx=np.sign(cs)*abs(cs)**.8*w;sy=np.where(sn>0,abs(sn)**.9*hh*.72,-abs(sn)**.5*hh*.2);R.append(an*[1,0,1]+d*p+x*cx+np.array([0,fl+hh*.2-.02,0])+x*sx[:,None]+np.array([0,1,0])*sy[:,None])
            tb=an@d+0
            def Wf(P,sd=sd,d=d,an=an,to=to): W=np.zeros((len(P),len(BONES)));t=np.clip(((P-an)@d-(to-an)@d)/.5+.5,0,1);W[:,BI['toe'+sd]]=t;W[:,BI['foot'+sd]]=1-t;return W
            s.loft(R,Wf,layer,col,2,.35)
            R2=[q*1 for q in R];R3=[]
            for q in R2: c=q.mean(0);z=c+(q-c)*1.07;z[:,1]=np.minimum(z[:,1],fl+.16);z[:,1]=np.maximum(z[:,1],fl-.03);R3.append(z)
            s.loft(R3,Wf,layer,sole,2,.35)
    def proxy(s,f,layer,col,sel=None,shape=None):
        m,A=load(f'{D}/proxies/{f}.pack');P,W=s.fit(m,A);P=shape(P) if shape else P;F,U,uv=quads(A);s.add(P,F,uv[U],W,layer,col)
    def write(s,name):
        P=[np.concatenate([o[i] for o in s.out]) for i in range(6)];n=0;T=[]
        for o in s.out: T.append(o[6]+n);n+=len(o[0])
        T=np.concatenate(T);p=(P[0]-np.array([0,s.floor,0]))*.1;w=P[5];i=np.argsort(-w,1)[:,:4];q=np.take_along_axis(w,i,1);q/=q.sum(1,keepdims=True);q=np.round(q*255).astype(int);q[:,0]+=255-q.sum(1)
        sk=(s.sk-np.array([0,s.floor,0]))*.1;b=(p*4000).round().astype('<i2').tobytes()
        parts=dict(pos=(p*4000).round().astype('<i2'),nor=(P[1]*127).round().astype('i1'),uv=(P[2]*2048).round().clip(-32768,32767).astype('<i2'),col=(P[3]*255).round().clip(0,255).astype('u1'),lay=P[4].astype('u1'),si=i.astype('u1'),sw=q.astype('u1'),idx=T.astype('<u2'));assert n<65536,n
        h=dict(n=n,t=len(T),sk=np.round(sk,4).tolist(),par=par,bones=BONES);open(f'{OUT}/{name}.json','w').write(json.dumps(h));open(f'{OUT}/{name}.bin','wb').write(b''.join(a.tobytes()+b'\0'*(-a.nbytes%4) for a in parts.values()));print(name,n,'corners',len(T),'triangles',sum(a.nbytes for a in parts.values())//1024,'KB','height',round(p[:,1].max(),2))
def s_proxy(mac): return'female1605' if any('female' in k for k in mac) else'male1591'
L=json.load(open(os.path.dirname(__file__)+'/layers.json'));L={n:i for i,n in enumerate(L)}
inb=lambda s,*b:np.isin(s.dom,[BI[x+k] if x+k in BI else BI[x] for x in b for k in('L','R')])
def limb(s,a,b): # how far along the bone a to b each corner lies, both sides together
    t=np.full(len(s.P),9.)
    for k in'LR': A,B=s.sk[BI[a+k]],s.sk[BI[b+k]];d=B-A;m=(s.P[:,0]>s.sk[0][0])==(k=='L');t[m]=((s.P[m]-A)@d)/(d@d)
    return t
def armdist(s):
    t=np.zeros(len(s.P))
    for k in'LR': A,B=s.sk[BI['arm'+k]],s.sk[BI['fore'+k]];d=(B-A)/np.linalg.norm(B-A);m=(s.P[:,0]>s.sk[0][0])==(k=='L');q=s.P[m]-A;t[m]=np.linalg.norm(q-(q@d)[:,None]*d,axis=1)
    return t
def person(name,mac,hi,o):
    s=Fig(mac,hi);P=s.P;skel=s.sk;yh=skel[BI['hips']][1];waist=skel[BI['spine']][1]+.35;ny=skel[BI['neck']][1];hy=skel[BI['head']][1];arm=inb(s,'arm','fore','hand','f1','f2','th');body=~arm;nobody=np.zeros(len(P),bool)
    fore=limb(s,'fore','hand');shin=limb(s,'shin','foot');handish=inb(s,'hand','f1','f2','th')|(inb(s,'fore')&(fore>(.8 if hi else .55)))
    top=(P[:,1]>waist-.9)&(P[:,1]<ny+.55)&body&~inb(s,'head')|inb(s,'arm','clav')|(inb(s,'fore')&(fore<(1.02 if hi else 1.2)))|((not hi)&inb(s,'hand')&(fore<1.06))
    face=inb(s,'head','neck')&(P[:,1]>ny-.9);s.body((face|(body&(P[:,1]>ny-1.1)))&(P[:,1]>ny-(1.1 if hi else .5)),L[o['skin']]);s.body(handish,L[o['skin']],some=not hi)
    if hi: s.proxy('eyes_low-poly',L['eye'],(1,1,1))
    else: s.proxy('eyes_low-poly',L['eye'],(1,1,1))
    off=np.where(arm,.15,.2);T=s.cloth(top,off,8 if hi else 3,L['cloth'],o['shirt'],.07,.05,pre=34 if hi else 2)
    if not o.get('long'):
        lg=(inb(s,'leg','hips')&(P[:,1]<waist)|inb(s,'shin')&(shin<.75));s.cloth(lg,.12,5 if hi else 2,L[o.get('legl','cloth')],o['legs'],.07,.045,rim=0)
    else: s.cloth(inb(s,'shin','leg')&(shin>-.4)&(shin<.8),.07,2,L['cloth'],o['legs'],.05,.02,rim=0)
    s.boot(P,o.get('boot',.62),L['leather'],o['boots'],o['sole'])
    if o.get('vest'): v=(P[:,1]>waist-.9)&body&~inb(s,'head','neck')&(P[:,1]<ny+.1);ax=limb(s,'arm','fore');pd=armdist(s);v=v|(inb(s,'arm','clav')&((ax<.2)|(pd>.72))&(P[:,1]>waist-.9));T2=s.cloth(v,.42,8 if hi else 3,L[o.get('vestl','leather')],o['vest'],.36,.03,rim=.14,rep=11,pre=34 if hi else 3);T=np.r_[T,T2]
    s.skirt(T,waist+.05,o['hem']*yh+s.floor*(1-o['hem']),o.get('flare',.9),L['cloth'],o.get('skirt',o['shirt']),pleat=.07 if not o.get('long') else .13)
    if o.get('apron'): pass
    by,bz=s.belt(T,waist+.05,L['leather'],o['belt'],.5,.16);x0=skel[0][0]
    for w_,h_,d_,c_ in((.62,.62,.05,(.95,.78,.42)),(.38,.38,.07,tuple(v*.6 for v in o['belt'])),(.07,.5,.1,(.95,.8,.5))): s.pin(0,x0,by,bz+.0,w_,h_,d_,L['metal'] if c_[0]>.9 else L['leather'],c_,'hips')
    if o.get('pouch'): s.pin(0,x0-.95,by-.42,bz-.42,.72,.72,.34,L['leather'],tuple(v*.9 for v in o['belt']),'hips');s.pin(0,x0-.95,by-.24,bz-.4,.78,.42,.4,L['leather'],tuple(v*.7 for v in o['belt']),'hips');s.pin(0,x0-.95,by-.42,bz,.1,.12,.05,L['metal'],(.9,.75,.45),'hips')
    if o.get('strap'): s.strap(T,L['leather'],o['strap'],o.get('side',1),.34,.1)
    if o.get('collar'): s.collar(L['cloth'],o['collar'],ny-.2,ny+.34,.05)
    if o.get('lace'):
        fr=T[(abs(T[:,0]-x0)<.5)&(T[:,2]>skel[BI['chest']][2])]
        for i in range(5):
            y=waist+.75+i*(ny-.95-waist-.75)/4;q=fr[abs(fr[:,1]-y)<.45]
            if len(q): z=q[:,2].max()-.02;s.pin(0,x0,y,z,.46,.07,.07,L['leather'],(.75,.62,.42),'chest');[s.pin(0,x0+e*.24,y,z,.1,.1,.07,L['metal'],(.9,.76,.46),'chest') for e in(1,-1)]
        y=(waist+.75+ny-.95)/2;q=fr[abs(fr[:,1]-y)<.5];s.pin(0,x0,y,q[:,2].max()-.11,.05,ny-waist-1.7,.1,L['leather'],(.1,.07,.05),'chest')
    if o.get('wraps'): s.cloth(inb(s,'fore')&(fore>.3)&(fore<.97),.24,2,L['leather'],o['wraps'],.17,.01,rim=.07,some=not hi)
    if o.get('hood'):
        hd=skel[BI['head']]
        def sh(Q):
            Q=Q.copy();u=np.clip((Q[:,1]-hy+.5)/2.3,0,1);back=np.clip((hd[2]-Q[:,2])/1.2,0,1);front=np.clip((Q[:,2]-hd[2]+.5)/.9,0,1);Q[:,2]+=-back*u*.35+front*u*.42;Q[:,1]+=back*u*.12+front*u*u*.12;Q[:,0]*=1+.06*front*u;return Q
        z=P[:,2]-hd[2];y=P[:,1]-hy;cut=z<np.interp(y,[-1.0,-.86,-.3,.4,.85,1.1,1.2],[9,.15,.3,.42,.55,.75,9]);hood=(inb(s,'head','neck')&cut)|((P[:,1]>ny-1.25)&body&~inb(s,'head','neck'))|(inb(s,'clav','arm')&(limb(s,'arm','fore')<.3));off=np.interp(P[:,1],[ny-1.3,ny-.2,hy-.6,hy+1.8],[.68,.66,.44,.44]);s.cloth(hood,off,10 if hi else 4,L['cloth'],o['hood'],.24,.09,shape=sh,rim=.14,pre=22)
    if o.get('hair'): 
        def tuck(Q): # under a hood the hair is pressed flat, all but the fringe
            Q=Q.copy();c=skel[BI['head']]+np.array([0,.75,.1]);d=Q-c;k=np.clip((Q[:,2]-skel[BI['head']][2]-(.55 if o.get('hood') else -.1))/.5,0,1);Q=c+d*(1-(.07 if o.get('hood') else .055*(Q[:,1]>c[1]-.9))*(1-k))[:,None];return Q
        s.proxy('hair_'+o['hair'],L['hair_'+o['hairl']],o['hairc'],shape=tuck if o.get('hood')or o.get('scarf') else None)
    if o.get('scarf'): hd=skel[BI['head']];z=P[:,2]-hd[2];y=P[:,1]-hy;k=inb(s,'head','neck')&(z<np.interp(y,[-1.0,-.86,-.3,.4,.8,1.0,1.1],[9,.1,.2,.3,.5,.75,9]));s.cloth(k,.52,3,L['cloth'],o['scarf'],.4,.03,rim=.05,pre=4)
    s.write(name)
m='macrodetails/';MY={m+'caucasian-male-young':1};FY={m+'caucasian-female-young':1};MO={m+'caucasian-male-old':.7,m+'caucasian-male-young':.3};FO={m+'caucasian-female-old':.6,m+'caucasian-female-young':.4}
fit_={m+'universal-male-young-maxmuscle-averageweight':.45};lth=(.3,.19,.11);dark=(.17,.115,.075)
base=dict(boots=(.34,.21,.13),sole=(.12,.09,.07),belt=(.4,.25,.14))
WHO=dict(
 hero=({**MY,**fit_},1,dict(base,skin='skinM',shirt=(.62,.56,.44),legs=(.3,.25,.2),hem=.62,flare=.7,vest=(.36,.235,.14),wraps=(.33,.205,.12),pouch=1,lace=1,strap=(.3,.18,.1),hood=(.2,.3,.2),skirt=(.24,.33,.23),boot=.7,hair='short02',hairl='short',hairc=(.7,.56,.44))),
 heroine=({**FY,m+'universal-female-young-maxmuscle-averageweight':.4},1,dict(base,skin='skinF',shirt=(.66,.6,.5),legs=(.28,.23,.19),hem=.6,flare=.8,vest=(.34,.21,.13),wraps=(.33,.205,.12),pouch=1,lace=1,strap=(.28,.17,.1),hood=(.42,.14,.12),skirt=(.42,.16,.13),boot=.7,hair='ponytail01',hairl='tail',hairc=(.8,.7,.6))),
 man=({**MY},0,dict(base,skin='skinM',shirt=(.85,.85,.85),legs=(.36,.3,.23),hem=.6,flare=.8,pouch=1,collar=(.86,.8,.68),strap=(.42,.27,.16),side=-1,wraps=(.4,.27,.17),hair='short02',hairl='short',hairc=(.62,.5,.4))),
 elder=({**MO},0,dict(base,skin='skinO',shirt=(.85,.85,.85),legs=(.3,.27,.24),hem=.32,flare=1.5,vest=(.5,.42,.32),vestl='cloth',collar=(.8,.74,.62),pouch=1,hair='short02',hairl='short',hairc=(1.5,1.5,1.5))),
 woman=({**FY},0,dict(base,skin='skinF',shirt=(.78,.73,.63),skirt=(.85,.85,.85),legs=(.5,.45,.38),hem=.1,flare=2.1,long=1,vest=(.84,.84,.84),vestl='cloth',lace=1,scarf=(.62,.62,.31),hair='ponytail01',hairl='tail',hairc=(1,.9,.8),boot=.4)),
 maid=({**FY},0,dict(base,skin='skinF',shirt=(.85,.85,.85),skirt=(.85,.85,.85),legs=(.5,.45,.38),hem=.12,flare=1.9,long=1,collar=(.88,.84,.74),vest=(.34,.22,.15),pouch=1,lace=1,hair='ponytail01',hairl='tail',hairc=(.85,.85,.85),boot=.4)))
for k in sys.argv[3:]or WHO: person(k,*WHO[k])
