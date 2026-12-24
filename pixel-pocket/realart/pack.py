# after node build.js all: python3 pack.py -> originals/real.js for games, a labelled sheet and separate PNG files
import json,base64,os,zipfile,re
from PIL import Image,ImageDraw,ImageFont
D=os.path.dirname(os.path.abspath(__file__));J=json.load(open(D+'/real.json'));im=Image.open(D+'/real.png').convert('RGBA')
q=im.quantize(255,dither=0) if False else im
n=sum(len(v) for v in J.values());print(n,{k:len(v) for k,v in J.items()})
b=base64.b64encode(open(D+'/real.png','rb').read()).decode()
open(D+'/../originals/real.js','w').write("""/* Pixel Pocket realistic sprites (REAL): %d finer, softly lit pictures drawn for Pixel Pocket. Made by realart/ (node build.js all, then python3 pack.py), so don't hand-edit.
   REAL.put(g, 'horse', x, y, k, { flip, a })  draws it standing on the point x, y (k = size, 1 = one dot per pixel). People are about 92 dots tall, houses about 110 wide. Animals look right.
   REAL.size('horse') -> [w, h]   REAL.cats -> { people: [names], animals, trees, rocks, houses }   REAL.ready is true once the picture has loaded.
   They are finer than the SPR library, so don't mix the two styles in one scene. */
const REAL = (() => { const A = %s, M = Object.assign({}, ...Object.values(A)), I = new Image(), R = { ready: false, img: I, cats: Object.fromEntries(Object.entries(A).map(([k, v]) => [k, Object.keys(v)])) }; I.onload = () => { R.ready = true; }; R.size = n => [M[n][2], M[n][3]];
  R.put = (g, n, x, y, k = 1, o = {}) => { const s = M[n]; if (!s) throw Error('no realistic sprite ' + n); if (!R.ready) return; g.save(); g.imageSmoothingEnabled = false; if (o.a !== undefined) g.globalAlpha = o.a; g.translate(x, y); g.scale(o.flip ? -k : k, k); g.drawImage(I, s[0], s[1], s[2], s[3], -s[4], -s[5], s[2], s[3]); g.restore(); };
  I.src = 'data:image/png;base64,%s'; return R; })();
"""%(n,json.dumps(J,separators=(',',':')),b))
print('real.js',os.path.getsize(D+'/../originals/real.js'))
f=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
nm={'aframe':'A-frame','redoutback':'outback rock','builderwoman':'site engineer','businesswoman':'business woman','businessman':'business man','wheelchairuser':'wheelchair user','weatherboardcottage':'weatherboard cottage'}
split=lambda s:nm.get(s) or re.sub(r'(cottage|bungalow|house|cabin|shack|barn|tree|boulder|rocks?|columns|pebbles|arch|ore|crystals|pile|collie|maple|birch|gum|blossom|palm|fern|spruce|outback)$',r' \1',s).strip()
W=1600;K=2;rows=[];y=20;C=Image.new('RGB',(W,6000),(238,232,216));d=ImageDraw.Draw(C)
d.text((40,y),'100 realistic pixel sprites',font=f(46),fill=(50,40,36));y+=80
bg={'people':(196,208,216),'animals':(176,196,142),'trees':(190,214,222),'rocks':(214,200,168),'houses':(172,198,140)}
os.makedirs('/tmp/realpng',exist_ok=True);z=zipfile.ZipFile('/tmp/Realistic_Sprites.zip','w',zipfile.ZIP_DEFLATED)
for g,v in J.items():
  d.text((40,y),g.capitalize()+' (%d)'%len(v),font=f(30),fill=(90,60,40));y+=46;items=list(v.items());line=[];x=0;lines=[]
  for k,s in items:
    w=max(s[2]*K,d.textlength(split(k),font=f(15)))+26
    if x+w>W-100:lines.append(line);line=[];x=0
    line.append((k,s,w));x+=w
  lines.append(line);hs=[max(s[3]*K for _,s,_ in l)+50 for l in lines];d.rounded_rectangle((30,y,W-30,y+sum(hs)+16),18,fill=bg[g]);y+=14
  for l,h in zip(lines,hs):
    x=50+(W-100-sum(w for *_,w in l))/2
    for k,s,w in l:
      p=im.crop((s[0],s[1],s[0]+s[2],s[1]+s[3]));p.save(f'/tmp/realpng/{k}.png');z.write(f'/tmp/realpng/{k}.png',f'{g}/{k}.png');q=p.resize((s[2]*K,s[3]*K),0)
      if g!='x':d.ellipse((x+w/2-s[2]*K*.42,y+h-46,x+w/2+s[2]*K*.42,y+h-28),fill=tuple(int(c*.84) for c in bg[g]))
      C.paste(q,(int(x+w/2-q.width/2),int(y+h-36-q.height)),q);t=split(k);d.text((x+w/2-d.textlength(t,font=f(15))/2,y+h-24),t,font=f(15),fill=(50,44,40));x+=w
    y+=h
  y+=24
z.close();C.crop((0,0,W,y)).save('/tmp/Realistic_Sprites.png');print(y,os.path.getsize('/tmp/Realistic_Sprites.zip'))
