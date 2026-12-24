"""Joins every drawn model into a few big pictures (WebP) with a list of where each one is."""
import json,os,glob,io,base64
from PIL import Image
D='/home/claude/farm/art/out/';SZ=2048;L=[]
import subprocess
names=json.loads(subprocess.check_output(['node','-e',"const M={};for(const f of ['m_build','m_nature','m_things','m_life','m_items','m_more'])Object.assign(M,require('/home/claude/farm/art/'+f));console.log(JSON.stringify(Object.keys(M)))"]))
SKIP={'ic_town','ic_shop','ic_barn','ic_silo','ic_house','ic_truck','ic_boat','ic_leafy','j_signpost','j_oak','j_statue'}
for n in names:
  if n in SKIP or not os.path.exists(D+n+'.json'):continue
  w,h,ax,ay=json.load(open(D+n+'.json'));im=Image.frombytes('RGBA',(w,h),open(D+n+'.rgba','rb').read());k=1
  if n.startswith('ic_'):k=min(1,(170 if n.startswith('ic_f_') else 88)/max(w,h))
  elif n in('j_dome','ferris0','ferris1','ferris2','carousel0','carousel1','carousel2','j_museum','j_hall','boat','oak','j_treehouse') or n[:3] in('tn_','tr_'):k=.8
  if k<1:
    im=im.convert('RGBa').resize((round(w*k),round(h*k)),Image.LANCZOS).convert('RGBA');ax*=k;ay*=k
  L.append([n,im,ax,ay,k])
L.sort(key=lambda q:(-q[1].height,-q[1].width));sheets=[];AT={}
# shelves
for n,im,ax,ay,k in L:
  w,h=im.size;done=False
  for si,s in enumerate(sheets):
    for sh in s['sh']:
      if sh['h']>=h and sh['h']<=h*1.35+8 and sh['x']+w+2<=SZ:
        x,y=sh['x'],sh['y'];sh['x']+=w+2;done=True;break
    if not done and s['y']+h+2<=SZ:
      x,y=0,s['y'];s['sh'].append({'x':w+2,'y':y,'h':h});s['y']+=h+2;done=True
    if done:break
  if not done:
    s={'im':Image.new('RGBA',(SZ,SZ)),'sh':[{'x':w+2,'y':0,'h':h}],'y':h+2};sheets.append(s);si=len(sheets)-1;x=y=0
  sheets[si]['im'].paste(im,(x,y));bb=im.getchannel('A').point(lambda v:255 if v>190 else 0).getbbox() or (0,0,w,h);AT[n]=[si,x,y,w,h,round(ax,1),round(ay,1),round(k,3),*bb]
out=[]
for i,s in enumerate(sheets):
  im=s['im'].crop((0,0,SZ,min(SZ,s['y'])));b=io.BytesIO();im.save(b,'WEBP',quality=84,alpha_quality=88,method=4);out.append(base64.b64encode(b.getvalue()).decode());print(i,im.size,len(b.getvalue())//1024,'KB')
open('/home/claude/farm/atlas.js','w').write('/* pictures drawn by our own model maker (see art/) */\nconst ATLAS='+json.dumps(out)+';\nconst AT='+json.dumps(AT,separators=(',',':'))+';\n')
hd=subprocess.check_output(['node','-e',"const M={...require('/home/claude/farm/art/m_life'),...require('/home/claude/farm/art/m_more')},o={};for(const k in M)if(k.endsWith('_i0')&&!k.startsWith('p_')&&!k.includes('-')){try{const a=M[k]().head,b=(M[k.replace('_i0','_e0')]||M[k])().head;if(a)o[k.replace('pt_','').replace('_i0','')]=[a,b].map(q=>q.map(v=>+v.toFixed(1)))}catch(e){}}console.log(JSON.stringify(o))"]).decode().strip()
open('/home/claude/farm/atlas.js','a').write('/* top of each animal\'s head, standing and eating */ const HEAD='+hd+';\n');print(hd[:300])
print(len(AT),'pictures',os.path.getsize('/home/claude/farm/atlas.js')//1024,'KB')
