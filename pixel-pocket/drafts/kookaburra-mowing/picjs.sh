python3 - <<'P'
import base64,os
print(len(open('pics.js','w').write('const PICS={'+','.join(f"{f[:-4]}:'data:image/jpeg;base64,{base64.b64encode(open('pics/'+f,'rb').read()).decode()}'" for f in sorted(os.listdir('pics')))+'};') and 'ok'))
P
python3 build.py
