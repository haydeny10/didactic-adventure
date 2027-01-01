# python3 art/beasts.py OUT [names]    the animals: muscles are soft shapes melted together, then skinned over and given bones
import sys,json,os,numpy as np
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);L={n:i for i,n in enumerate(json.load(open(os.path.dirname(__file__)+'/layers.json')))}
BONES=['hips','chest','neck','head','tail']+[b+s for s in'LR' for b in('fa','fb','fc','ha','hb','hc')]+['earL','earR'];BI={b:i for i,b in enumerate(BONES)};PAR=dict(hips=None,chest='hips',neck='chest',head='neck',tail='hips',earL='head',earR='head')
for s in'LR': PAR.update({'fa'+s:'chest','fb'+s:'fa'+s,'fc'+s:'fb'+s,'ha'+s:'hips','hb'+s:'ha'+s,'hc'+s:'hb'+s})
par=[-1 if PAR[b] is None else BI[PAR[b]] for b in BONES]
def cone(p,a,b,ra,rb,sx,sz=1): # distance to a soft tapered limb, may be flattened sideways
    a,b=np.array(a,float),np.array(b,float);S=np.array([1/sx,1,1/sz]);m=(a+b)/2;q=(p-m)*S;a=(a-m)*S;b=(b-m)*S;d=b-a;t=np.clip(((q-a)@d)/max(d@d,1e-9),0,1);return (np.linalg.norm(q-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t))*min(sx,1,sz)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def field(p,prims,k):
    d=None
    for q in prims: e=cone(p,*q[1:7]);d=e if d is None else smin(d,e,q[7] if len(q)>7 else k)
    return d
def nets(f,lo,h): # corners on the skin, one for every box it passes through
    s=f<0;n=np.array(f.shape)-1;C=np.zeros(tuple(n)+(3,));W=np.zeros(tuple(n))
    for ax in range(3):
        a=[slice(None)]*3;b=[slice(None)]*3;a[ax]=slice(None,-1);b[ax]=slice(1,None);fa,fb=f[tuple(a)],f[tuple(b)];x=(fa<0)!=(fb<0);t=np.where(x,fa/np.where(x,fa-fb,1),0);o=[i for i in range(3) if i!=ax]
        for i in(0,1):
            for j in(0,1):
                c=[slice(None)]*3;c[o[0]]=slice(i,i+n[o[0]]);c[o[1]]=slice(j,j+n[o[1]]);xx=x[tuple(c)];tt=t[tuple(c)];W+=xx;v=np.zeros(3);v[o[0]]=i;v[o[1]]=j;C+=xx[...,None]*v;C[...,ax]+=np.where(xx,tt,0)
    on=W>0;I=-np.ones(tuple(n),int);I[on]=np.arange(on.sum());idx=np.argwhere(on);P=lo+h*(idx+C[on]/W[on][:,None]);F=[]
    for ax in range(3):
        o=[i for i in range(3) if i!=ax];g=np.argwhere((s[tuple(slice(None,-1) if i==ax else slice(1,-1) for i in range(3))]!=s[tuple(slice(1,None) if i==ax else slice(1,-1) for i in range(3))]));g[:,o[0]]+=1;g[:,o[1]]+=1;e0=np.zeros(3,int);e0[o[0]]=1;e1=np.zeros(3,int);e1[o[1]]=1;q=[I[tuple((g-k).T)] for k in(0*e0,e0,e0+e1,e1)];F.append(np.stack(q,1))
    return P,np.concatenate(F)
def tube(pts,rad,n=6):
    pts=np.array(pts,float);R=[];a=np.arange(n)/n*2*np.pi
    for i,p in enumerate(pts): d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)];d/=np.linalg.norm(d);u=np.cross(d,[.3,.1,1]);u/=np.linalg.norm(u);v=np.cross(d,u);R.append(p+rad[i]*(np.cos(a)[:,None]*u+np.sin(a)[:,None]*v))
    P=np.concatenate(R);F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(pts)-1) for j in range(n)];N=np.concatenate([(r-r.mean(0)) for r in R]);return P,np.array(F),N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def ball(c,r):
    n=8;P=[];F=[]
    for i in range(6):
        for j in range(n): t=i/5*np.pi;a=j/n*2*np.pi;P.append([np.sin(t)*np.cos(a),np.cos(t),np.sin(t)*np.sin(a)])
    P=np.array(P);F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(5) for j in range(n)];return P*r+np.array(c),np.array(F),P
def build(name,A):
    pr=[]
    for q in A['body']: pr.append(q)
    for q in A['side']:
        for s,k in((1,'L'),(-1,'R')): m=lambda v:(v[0]*s,v[1],v[2]);pr.append((q[0]+k,m(q[1]),m(q[2]),*q[3:]))
    al=np.array([[min(q[1][i],q[2][i])-max(q[3],q[4])*1.3 for i in range(3)] for q in pr]).min(0)-.06;ah=np.array([[max(q[1][i],q[2][i])+max(q[3],q[4])*1.3 for i in range(3)] for q in pr]).max(0)+.06;h=A['h'];n=np.ceil((ah-al)/h).astype(int)+1;g=np.stack(np.meshgrid(*[al[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1);fl=lambda p:field(p,pr,A.get('k',.06));f=fl(g);P,F=nets(f,al,h)
    for _ in range(2): # settle the corners on the true skin
        e=h*.35;N=np.stack([fl(P+np.eye(3)[i]*e)-fl(P-np.eye(3)[i]*e) for i in range(3)],1);N/=np.linalg.norm(N,axis=1,keepdims=True);P=P-N*fl(P)[:,None]*.8
    w=np.zeros((len(P),len(BONES)));
    for q in pr: d=np.maximum(cone(P,*q[1:7]),0);b=BI[q[0]];w[:,b]=np.maximum(w[:,b],np.exp(-d/(h*1.6)))
    w/=w.sum(1,keepdims=True);c=np.array([A['col'](*p,BONES[b][:2],n_) for p,b,n_ in zip(P,w.argmax(1),N)]);t=A.get('uv',1.7);uv=np.stack([P[:,2]*t+abs(P[:,0])*t*.5,P[:,1]*t+abs(P[:,0])*t*.9],1)
    a,b,c_,d=F.T;fn=np.cross(P[b]-P[a],P[c_]-P[a]);fl_=(fn*N[a]).sum(1)<0;F[fl_]=F[fl_][:,::-1];T=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]);O=[(P,N,uv,c,np.full(len(P),L[A.get('lay','fur')]),w,T)]
    def extra(m,bone,lay,col,u=None): p,f,nn=m;ww=np.zeros((len(p),len(BONES)));ww[:,BI[bone]]=1;O.append((p,nn,np.full((len(p),2),.5) if u is None else p[:,[0,1]]*u,np.broadcast_to(np.array(col,float),(len(p),3)),np.full(len(p),L[lay]),ww,np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]])))
    for s in(1,-1):
        ex,ey,ez,er=A['eye'];extra(ball((ex*s,ey,ez),er),'head','leather',(.07,.05,.04))
        for pts,rad,col in A.get('horn',[]): extra(tube([(x*s,y,z) for x,y,z in pts],rad),'head',A.get('hornl','leather'),col,3)
    for pts,rad,col in A.get('one',[]): extra(tube(pts,rad,8),'head','leather',col,3)
    for pts,rad,col,bone in A.get('hair',[]): extra(tube(pts,rad,5),bone,'fur',col,4)
    X=[np.concatenate([o[i] for o in O]) for i in range(6)];T=[];k=0
    for o in O: T.append(o[6]+k);k+=len(o[0])
    T=np.concatenate(T);w=X[5];i=np.argsort(-w,1)[:,:4];q=np.take_along_axis(w,i,1);q/=q.sum(1,keepdims=True);q=np.round(q*255).astype(int);q[:,0]+=255-q.sum(1)
    sk=[]
    for b in BONES:
        if b in A['j']: sk.append(A['j'][b])
        else: x,y,z=A['j'][b[:-1]];sk.append((x if b[-1]=='L' else -x,y,z))
    parts=[(X[0]*4000).round().astype('<i2'),(X[1]*127).round().astype('i1'),(X[2]*2048).round().astype('<i2'),(X[3]*255).round().clip(0,255).astype('u1'),X[4].astype('u1'),i.astype('u1'),q.astype('u1'),T.astype('<u2')]
    open(f'{OUT}/{name}.json','w').write(json.dumps(dict(n=k,t=len(T),sk=[[round(float(v),4) for v in p] for p in sk],par=par,bones=BONES)));open(f'{OUT}/{name}.bin','wb').write(b''.join(a.tobytes()+b'\0'*(-a.nbytes%4) for a in parts));print(name,k,'corners',len(T),'triangles',sum(a.nbytes for a in parts)//1024,'KB')
def joints(side,body): # where each bone begins, from the shapes themselves
    j={}
    for q in body+side:
        if q[0] not in j: j[q[0]]=q[1]
    return j
mix=lambda a,b,t:tuple(x+(y-x)*np.clip(t,0,1) for x,y in zip(a,b));RN=np.random.default_rng(5)
def coat(base,belly,leg,muz,yb,yt,zm,sp=.06,spots=None):
    def f(x,y,z,b,n):
        c=mix(belly,base,(y-yb)/(yt-yb)+n[1]*.25)
        if b in('fb','fc','hb','hc'): c=mix(c,leg,.75)
        if b=='he': c=mix(c,muz,(z-zm)/.1)
        if b=='ta' and n[1]<.1: c=mix(c,(.85,.8,.72),.8)
        k=1+(RN.random()-.5)*sp;c=tuple(v*k for v in c)
        if y<leg_h[0]: c=(.1,.085,.075)
        return c
    return f
leg_h=[.05]
def deer(stag,s=1):
    nk=1.25 if stag else .85
    body=[('hips',(0,1.06,-.5),(0,1.03,-.05),.2,.215,.82,1),('chest',(0,1.03,-.05),(0,1.0,.4),.215,.235,.78,1),('chest',(0,1.12,.3),(0,1.12,.42),.14,.13,.7,1),('neck',(0,1.08,.48),(0,1.43,.78),.15*nk,.09*nk**.5,.8,1),('head',(0,1.5,.82),(0,1.475,.95),.088,.062,.85,1,.04),('head',(0,1.475,.95),(0,1.42,1.1),.058,.042,.85,1,.04),('tail',(0,1.14,-.67),(0,1.0,-.77),.05,.035,.9,1)]
    side=[('fa',(.1,1.0,.38),(.12,.73,.34),.125,.065,.62,1),('fb',(.12,.73,.34),(.115,.4,.39),.052,.036,.9,1,.03),('fc',(.115,.4,.39),(.115,.1,.38),.031,.027,.9,1,.02),('fc',(.115,.1,.38),(.115,.03,.415),.028,.034,.9,1.1,.02),('ha',(.09,1.04,-.48),(.125,.77,-.4),.17,.1,.62,1.15),('hb',(.125,.77,-.4),(.12,.51,-.62),.08,.042,.75,1,.04),('hc',(.12,.51,-.62),(.12,.11,-.57),.04,.029,.9,1,.02),('hc',(.12,.11,-.57),(.12,.03,-.53),.029,.034,.9,1.1,.02),('ear',(.06,1.57,.79),(.19,1.64,.74),.03,.032,1,.45,.02)]
    A=dict(h=.0235,body=body,side=side,j=joints(side,body),eye=(.066,1.515,.9,.017),col=coat((.46,.3,.17),(.66,.56,.42),(.3,.2,.13),(.16,.12,.1),.84,1.02,1.03),one=[([(0,1.425,1.12),(0,1.43,1.147)],[.03,.012],(.05,.04,.04))])
    if stag: bone=(.62,.5,.36);A['horn']=[([(.045,1.57,.79),(.1,1.72,.72),(.2,1.9,.62),(.27,2.08,.6),(.24,2.26,.68)],[.024,.021,.018,.014,.005],bone),([(.07,1.66,.75),(.11,1.7,.87),(.12,1.8,.98)],[.015,.012,.004],bone),([(.16,1.83,.66),(.24,1.9,.76),(.27,2.02,.84)],[.014,.011,.004],bone),([(.265,2.06,.6),(.34,2.17,.55),(.37,2.28,.56)],[.012,.009,.003],bone)]
    return A
BE=dict(stag=lambda:deer(1),hind=lambda:deer(0))
def boar():
    leg_h[0]=.05;body=[('hips',(0,.6,-.42),(0,.6,-.05),.2,.24,.78,1),('chest',(0,.6,-.05),(0,.6,.3),.24,.25,.76,1),('chest',(0,.8,.16),(0,.76,.34),.12,.11,.5,1),('neck',(0,.62,.36),(0,.58,.5),.21,.17,.76,1),('head',(0,.56,.54),(0,.49,.7),.15,.09,.78,1),('head',(0,.49,.7),(0,.42,.9),.075,.05,.85,1,.04),('tail',(0,.68,-.62),(0,.46,-.68),.022,.014,1,1,.02)];side=[('fa',(.1,.52,.28),(.12,.34,.26),.12,.07,.7,1),('fb',(.12,.34,.26),(.12,.19,.28),.06,.042,.9,1,.03),('fc',(.12,.19,.28),(.12,.03,.3),.037,.035,.9,1.1,.02),('ha',(.1,.56,-.42),(.13,.36,-.36),.15,.09,.7,1.1),('hb',(.13,.36,-.36),(.12,.21,-.48),.065,.04,.85,1,.03),('hc',(.12,.21,-.48),(.12,.03,-.44),.036,.035,.9,1.1,.02),('ear',(.08,.7,.52),(.14,.8,.47),.045,.02,.9,.4,.02)]
    return dict(h=.019,body=body,side=side,j=joints(side,body),eye=(.088,.585,.66,.013),uv=2.6,col=coat((.27,.2,.145),(.2,.15,.115),(.12,.09,.075),(.22,.17,.15),.35,.7,.8,.22),horn=[([(.045,.42,.8),(.085,.43,.84),(.1,.5,.85)],[.012,.011,.003],(.85,.78,.62))],one=[([(0,.42,.91),(0,.415,.945)],[.05,.046],(.3,.21,.19)),([(0,.415,.945),(0,.415,.95)],[.046,.001],(.25,.17,.16))])
BE['boar']=boar
def rabbit():
    leg_h[0]=-1;body=[('hips',(0,.13,-.1),(0,.14,0),.085,.075,.85,1),('chest',(0,.14,0),(0,.13,.08),.075,.06,.85,1),('neck',(0,.15,.1),(0,.19,.13),.05,.045,.9,1,.03),('head',(0,.215,.15),(0,.195,.2),.045,.028,.85,1,.02),('tail',(0,.13,-.19),(0,.15,-.21),.03,.025,1,1,.01)];side=[('fa',(.03,.1,.09),(.032,.05,.1),.028,.016,.8,1,.02),('fb',(.032,.05,.1),(.032,.02,.11),.015,.013,.9,1,.01),('fc',(.032,.02,.11),(.032,.012,.13),.012,.012,1,1,.01),('ha',(.05,.11,-.1),(.06,.06,-.03),.06,.035,.7,1,.02),('hb',(.06,.06,-.03),(.06,.03,-.12),.025,.016,.8,1,.02),('hc',(.06,.025,-.12),(.06,.015,-.02),.016,.015,1,1,.01),('ear',(.018,.25,.135),(.028,.345,.1),.014,.016,.8,.45,.008)]
    return dict(h=.0085,k=.03,body=body,side=side,j=joints(side,body),eye=(.036,.222,.168,.008),uv=5,col=lambda x,y,z,b,n:tuple(v*(1+(RN.random()-.5)*.14) for v in ((.85,.82,.76) if b=='ta' and n[2]<0 else mix((.7,.62,.52),(.43,.33,.23),(y-.05)/.07))))
BE['rabbit']=rabbit
def horse():
    leg_h[0]=.07;body=[('hips',(0,1.27,-.58),(0,1.2,-.05),.27,.285,.84,1),('chest',(0,1.2,-.05),(0,1.16,.48),.285,.285,.78,1),('chest',(0,1.38,.36),(0,1.36,.5),.15,.14,.6,1),('neck',(0,1.3,.58),(0,1.82,.98),.24,.13,.56,1),('head',(0,1.88,1.04),(0,1.72,1.25),.125,.095,.72,1,.05),('head',(0,1.72,1.25),(0,1.55,1.44),.085,.068,.78,1,.05),('tail',(0,1.36,-.84),(0,1.14,-.95),.05,.04,.8,1)];side=[('fa',(.13,1.1,.44),(.15,.86,.42),.17,.095,.6,1),('fb',(.15,.86,.42),(.14,.5,.46),.075,.05,.85,1,.04),('fc',(.14,.5,.46),(.14,.15,.45),.046,.04,.9,1,.03),('fc',(.14,.15,.45),(.14,.045,.5),.042,.056,.95,1.1,.02),('ha',(.12,1.2,-.55),(.16,.9,-.48),.23,.13,.64,1.12),('hb',(.16,.9,-.48),(.15,.56,-.74),.1,.056,.72,1,.05),('hc',(.15,.56,-.74),(.15,.15,-.68),.052,.042,.9,1,.03),('hc',(.15,.15,-.68),(.15,.045,-.63),.043,.056,.95,1.1,.02),('ear',(.05,2.0,1.0),(.065,2.11,1.0),.03,.014,.8,.6,.02)]
    def col(x,y,z,b,n):
        k=1+(RN.random()-.5)*.05;c=(.36,.2,.11)
        if b in('fc','hc')or(b in('fb','hb')and y<.6): c=(.1,.07,.055)
        if b=='ta' or (b in('ne','he')and abs(x)<.035 and n[1]>.0 and z<1.1+.0*y and n[2]<.5): c=(.06,.045,.04)
        if b=='he' and n[2]>.25 and abs(x)<.02+.02*np.sin(y*9) and y>1.6 and y<1.93: c=(.78,.73,.66)
        if b=='he' and z>1.38: c=(.14,.1,.09)
        if y<.07: c=(.09,.075,.065)
        return tuple(v*k for v in c)
    G=np.random.default_rng(9);H=[]
    for i in range(30):
        t=i/29;r=.24+(.13-.24)*t;y=1.43+.5*t;z=.4+.5*t;w=r*.56;k=1+G.random()*.35;j=G.random()*.03-.015;c=tuple(v*(.8+G.random()*.7) for v in(.065,.05,.042));H.append(([(.01,y-.02,z),(-.035,y+.035,z+.005+j),(-w*.8-.03,y-.045*k,z+.02+j),(-w-.035,y-.15*k,z+.03+j),(-w-.03,y-.25*k,z+.02+j*2)],[.02,.027,.027,.02,.004],c,'neck'))
    for i in range(6): a=(i-2.5)*.018;H.append(([(a*.5,2.0,1.02),(a,2.02,1.07),(a*1.4,1.95,1.14),(a*1.5,1.86-G.random()*.05,1.185)],[.016,.02,.016,.003],(.07,.055,.045),'head'))
    for i in range(22):
        a=i/22*2*np.pi;q=.4+.6*G.random();x=np.sin(a)*q;z=np.cos(a)*q;k=G.random();c=tuple(v*(.8+G.random()*.7) for v in(.065,.05,.042));H.append(([(x*.03,1.36,-.84+z*.02),(x*.045,1.2,-.95+z*.03),(x*.075,.95,-1.0+z*.06),(x*.08,.74-.05*k,-.99+z*.06),(x*.05,.55-.12*k,-.96+z*.04)],[.018,.026,.03,.026,.005],c,'tail'))
    return dict(h=.028,k=.08,body=body,side=side,j=joints(side,body),eye=(.076,1.865,1.12,.021),uv=3.2,hair=H,col=col,one=[([(x,1.575,1.455),(x,1.58,1.492)],[.016,.01],(.02,.015,.015)) for x in(.032,-.032)])
BE['horse']=horse
def sheep():
    leg_h[0]=.03;body=[('hips',(0,.62,-.3),(0,.62,0),.235,.25,.86,1),('chest',(0,.62,0),(0,.62,.26),.25,.225,.86,1),('neck',(0,.7,.36),(0,.84,.5),.15,.1,.85,1),('head',(0,.89,.53),(0,.82,.7),.075,.05,.85,1,.03),('tail',(0,.68,-.5),(0,.48,-.55),.05,.04,1,1,.03)];side=[('fa',(.11,.5,.24),(.12,.36,.24),.1,.055,.8,1,.03),('fb',(.12,.36,.24),(.12,.2,.25),.034,.027,1,1,.02),('fc',(.12,.2,.25),(.12,.02,.26),.025,.027,1,1,.02),('ha',(.11,.52,-.28),(.12,.37,-.27),.12,.06,.8,1,.03),('hb',(.12,.37,-.27),(.12,.22,-.33),.04,.028,1,1,.02),('hc',(.12,.22,-.33),(.12,.02,-.3),.026,.027,1,1,.02),('ear',(.05,.9,.51),(.15,.88,.49),.02,.024,1,.5,.015)]
    return dict(h=.017,k=.05,body=body,side=side,j=joints(side,body),eye=(.058,.895,.58,.011),uv=3,col=lambda x,y,z,b,n:tuple(v*(1+(RN.random()-.5)*.1) for v in ((.13,.11,.1) if b in('fb','fc','hb','hc','he','ea') else (.74,.69,.58))))
BE['sheep']=sheep
def hen():
    leg_h[0]=-1;body=[('hips',(0,.24,-.06),(0,.235,.04),.085,.09,.8,1),('chest',(0,.235,.04),(0,.26,.1),.09,.07,.8,1),('neck',(0,.29,.11),(0,.39,.15),.055,.03,.9,1,.03),('head',(0,.41,.16),(0,.41,.175),.032,.028,.9,1,.01),('tail',(0,.29,-.13),(0,.4,-.2),.05,.03,.45,1,.03)];side=[('fa',(.075,.27,.05),(.08,.23,-.09),.05,.02,.35,1,.015),('ha',(.035,.17,.0),(.035,.12,.01),.035,.015,.9,1,.015),('hb',(.035,.12,.01),(.035,.02,.0),.0095,.0095,1,1,.005),('hc',(.035,.01,.0),(.035,.008,.045),.01,.008,1.6,1,.005)]
    j=joints(side,body);j['fb']=j['fc']=j['fa'];j['ear']=j['head'];return dict(h=.0095,k=.03,body=body,side=side,j=j,eye=(.027,.418,.175,.006),uv=5,one=[([(0,.405,.195),(0,.395,.225)],[.011,.002],(.75,.5,.15)),([(0,.43,.19),(0,.46,.165),(0,.44,.135)],[.008,.012,.003],(.7,.1,.07))],col=lambda x,y,z,b,n:tuple(v*(1+(RN.random()-.5)*.25) for v in ((.72,.5,.18) if b in('hb','hc') else (.1,.08,.07) if b=='ta' else mix((.5,.24,.1),(.62,.36,.15),(y-.2)/.15))))
BE['hen']=hen
for n in sys.argv[2:]or BE: leg_h[0]=.05;build(n,BE[n]())
