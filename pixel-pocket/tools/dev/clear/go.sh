cd /tmp/cp && python3 patch.py && python3 tools/build_originals.py $@ >/dev/null && node /tmp/clear_probe.js /tmp/cp/site/games /tmp/cl/b $@; python3 - $@ <<'P'
from PIL import Image;import sys
w,h=390,560;ids=sys.argv[1:];s=Image.new('RGB',(w*4,h*((len(ids)*2+3)//4)))
for i,p in enumerate([f'/tmp/cl/b/{g}-{k}.png' for g in ids for k in (0,1)]): s.paste(Image.open(p).convert('RGB').resize((w,h)),(i%4*w,i//4*h))
s.save('/tmp/cl/b.jpg')
P
