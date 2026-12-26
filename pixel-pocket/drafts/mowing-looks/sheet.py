from PIL import Image,ImageDraw,ImageFont
n=['Real (now)','Cartoon','Clay','Low poly','Storybook','Pixel'];W,H=600,800;f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',40);o=Image.new('RGB',(W*3+40,(H+70)*2+30),'#f7f0dc');d=ImageDraw.Draw(o)
for i in range(6):
    q=Image.open(f'/tmp/s{i}.png').convert('RGB');w,h=q.size;y0=h-w*H//W;q=q.crop((0,y0,w,h)).resize((W,H),Image.LANCZOS);x=10+(W+10)*(i%3);y=10+(H+80)*(i//3);o.paste(q,(x,y));d.text((x+8,y+H+10),n[i],fill='#22301c',font=f)
o.save('/home/claude/looks/Mowing_looks_sheet.jpg',quality=88)
