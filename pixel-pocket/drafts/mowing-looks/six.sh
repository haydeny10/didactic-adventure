W=${W:-390} H=${H:-844} timeout 280 node shot.js "[\"wear=(k=>{const m=G.map,s=[P.x,P.z,P.yaw,P.pitch];GL.lk=k;open(G.J.id);G.map.set(m);GL.dirty(0,0,G.N-1,G.N-1);[P.x,P.z,P.yaw,P.pitch]=s;P.y=undefined;marks()});$1;wear(0)\",\"wear(1)\",\"wear(2)\",\"wear(3)\",\"wear(4)\",\"wear(5)\"]"
python3 -c "
from PIL import Image
q=[Image.open(f'/tmp/s{i}.png').convert('RGB') for i in range(6)];w,h=q[0].size;c=3 if h>w else 2
o=Image.new('RGB',(w*c,h*(6//c)))
for i in range(6):o.paste(q[i],(w*(i%c),h*(i//c)))
o.save('/tmp/st/a.png')"
