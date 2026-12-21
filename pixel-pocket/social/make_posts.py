from PIL import Image, ImageDraw, ImageFont, ImageFilter
import sys
B='/tmp/claude-0/s/742441793715/scratchpad/b10/rc_'
O='/home/user/didactic-adventure/pixel-pocket/social/week1/'
XB='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
F=lambda n:ImageFont.truetype(XB,n)
CREAM=(255,248,238);INK=(38,50,74);YEL=(255,200,69);SKY=(77,168,255);RED=(255,107,91);GRN=(60,203,155)
def logo(d,x,y,s):
    k=s/120
    R=lambda a,b,c,e,r,f:d.rounded_rectangle([x+a*k,y+b*k,x+(a+c)*k,y+(b+e)*k],radius=r*k,fill=f)
    R(24,6,72,108,16,SKY);R(33,16,54,42,7,INK);R(45,28,8,8,0,GRN);R(67,28,8,8,0,GRN);R(49,44,22,5,0,GRN)
    R(34,76,20,7,2,INK);R(40.5,69.5,7,20,2,INK)
    for cx,cy,f in((74,76,RED),(84,85,YEL)): d.ellipse([x+(cx-6)*k,y+(cy-6)*k,x+(cx+6)*k,y+(cy+6)*k],fill=f)
def fit(d,t,maxw,size):
    f=F(size)
    while d.textlength(t,font=f)>maxw: size-=4; f=F(size)
    return f
def ctext(d,t,cx,y,f,fill):
    w=d.textlength(t,font=f); d.text((cx-w/2,y),t,font=f,fill=fill)
def shot(im,ids,w):
    if len(ids)==1:
        g=Image.open(B+ids[0]+'-0.png').convert('RGB')
    else:  # split
        a=Image.open(B+ids[0]+'-0.png').convert('RGB'); b=Image.open(B+ids[1]+'-0.png').convert('RGB')
        g=Image.new('RGB',(960,600)); g.paste(a.crop((240,0,720,600)),(0,0)); g.paste(b.crop((240,0,720,600)),(480,0))
        dd=ImageDraw.Draw(g); dd.rectangle([476,0,484,600],fill=YEL)
        for i,lab in enumerate(['SPADES','HEARTS']):
            f=F(44); tw=dd.textlength(lab,font=f); cx=240+480*i
            dd.rounded_rectangle([cx-tw/2-20,250,cx+tw/2+20,316],radius=33,fill=YEL); dd.text((cx-tw/2,256),lab,font=f,fill=INK)
    return g.resize((w,int(w*g.height/g.width)),Image.LANCZOS)
def make(name,ids,title,hook,H,tag=None):
    W=1080; im=Image.new('RGB',(W,H),CREAM); d=ImageDraw.Draw(im)
    # subtle dot pattern
    for yy in range(0,H,36):
        for xx in range(18 if (yy//36)%2 else 0,W,36): d.ellipse([xx-2,yy-2,xx+2,yy+2],fill=(245,232,212))
    top=60 if H<1600 else 170
    logo(d,W//2-150,top,64); d.text((W//2-80,top+10),'PIXEL POCKET',font=F(40),fill=INK)
    if tag:
        f=F(30); tw=d.textlength(tag,font=f)
        d.rounded_rectangle([W//2-tw/2-24,top+96,W//2+tw/2+24,top+146],radius=25,fill=RED); ctext(d,tag,W//2,top+103,f,(255,255,255))
    # handheld frame
    sw=840 if H<1600 else 980; g=shot(im,ids,sw); fx=(W-sw)//2; fy=top+(175 if H<1600 else 260)
    sh=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle([fx-34,fy-26,fx+sw+34,fy+g.height+40],radius=40,fill=(0,0,0,70))
    im.paste(sh.filter(ImageFilter.GaussianBlur(18)),(0,0),sh.filter(ImageFilter.GaussianBlur(18))); d=ImageDraw.Draw(im)
    d.rounded_rectangle([fx-30,fy-30,fx+sw+30,fy+g.height+30],radius=36,fill=INK)
    im.paste(g,(fx,fy)); y=fy+g.height+(60 if H<1600 else 130)
    f=fit(d,title,W-100,120 if H<1600 else 130); ctext(d,title,W//2+5,y+5,f,YEL); ctext(d,title,W//2,y,f,INK); y+=f.size+(30 if H<1600 else 50)
    for line in hook:
        f2=fit(d,line,W-120,50 if H<1600 else 62); ctext(d,line,W//2,y,f2,(91,100,120)); y+=f2.size+16
    # CTA bar
    by=H-(185 if H<1600 else 400)
    d.rounded_rectangle([140,by,W-140,by+110],radius=55,fill=YEL)
    ctext(d,'PLAY FREE',W//2,by+22,F(58),INK)
    ctext(d,'pixelpocketgames.com',W//2,by+136,F(40),INK)
    im.save(O+name)
WEEK=[('1-mon-tank-treads',['tank-treads'],'TANK TREADS',['Roll out, commander.'],None),
('2-tue-royal-game-of-ur',['royal-game-of-ur'],'ROYAL GAME OF UR',['4,500 years old.','Still a nail-biter.'],None),
('3-wed-little-knight',['little-knight'],'LITTLE KNIGHT',['Small sword. Big adventure.'],None),
('4-thu-dirt-kings',['dirt-kings'],'DIRT KINGS',['Can you get gold on Stage 1?'],'CHALLENGE'),
('5-fri-yacht-dice',['yacht-dice'],'YACHT DICE',['Roll. Hold. Score.'],None),
('6-sat-blob-blaster',['blob-blaster'],'BLOB BLASTER',['15 waves. One blaster.'],None),
('7-sun-spades-or-hearts',['spades','hearts'],'SPADES OR HEARTS?',['Vote in the comments!'],'THIS OR THAT')]
for n,ids,t,h,tag in WEEK:
    make(n+'-post.png',ids,t,h,1350,tag); make(n+'-story.png',ids,t,h,1920,tag)
print('ok')
