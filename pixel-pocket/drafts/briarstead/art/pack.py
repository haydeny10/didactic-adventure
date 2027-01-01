# reads the CC0 MakeHuman data files (npm package ara3d-data)
import gzip,json,struct,numpy as np
def load(p):
    b=open(p,'rb').read()
    if b[:2]==b'\x1f\x8b': b=gzip.decompress(b)
    n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=(8+n+3)//4*4;A={}
    T=dict(Uint32Array='u4',Float32Array='f4',Uint8Array='u1',Uint16Array='u2',Int16Array='i2',Int32Array='i4',Int8Array='i1')
    for a in h['arrays']: A[a['name']]=np.frombuffer(b,'<'+T[a['type']],a['length'],o+a['offset'])
    return h['meta'],A
