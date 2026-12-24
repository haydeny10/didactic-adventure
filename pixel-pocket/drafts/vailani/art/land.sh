gcc -O3 -march=native -ffast-math -fno-finite-math-only -fopenmp land.c -lm -o land && ./land 0 && ./land 1
python3 -c "
from PIL import Image
for w in (0,1):
  im=Image.frombytes('RGBA',(3840,3472),open('out/land%d.rgba'%w,'rb').read());bg=Image.new('RGBA',im.size,(20,127,174,255));bg.alpha_composite(im);bg=bg.convert('RGB');bg.resize((1200,1085)).save('/tmp/l%d.jpg'%w);bg.crop((1300,1300,2500,2300)).save('/tmp/lc%d.jpg'%w)"
