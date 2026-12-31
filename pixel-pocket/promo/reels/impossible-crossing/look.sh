#!/bin/bash
# look.sh <reel> t1,t2.. : test frames of one reel on one sheet, $OUT/sh_<reel>.jpg
cd "$(dirname "$0")"; rm -f $OUT/st_$1_*.jpg; node film.js still $1 $2 2>&1 | head -20
python3 - "$1" <<'P'
import sys,glob,os
from PIL import Image
r=sys.argv[1];o=os.environ['OUT'];f=sorted(glob.glob(f'{o}/st_{r}_*.jpg'));W,H,c=300,533,6
if f:
    s=Image.new('RGB',(c*W,(len(f)+c-1)//c*H))
    for i,q in enumerate(f): s.paste(Image.open(q).resize((W,H)),(i%c*W,i//c*H))
    s.save(f'{o}/sh_{r}.jpg')
P
