# automatic restyle: buttons, stars, bars, dark boxes, overlays. Used by F.done() in hd.py
import re,colorsys
def rgb(h):
    h=h.lstrip('#'); h=''.join(c*2 for c in h) if len(h) in(3,4) else h; return [int(h[i:i+2],16)/255 for i in(0,2,4)]
def lum(h): r,g,b=rgb(h); return .3*r+.59*g+.11*b
def light(h):
    r,g,b=rgb(h); H,L,S=colorsys.rgb_to_hls(r,g,b)
    if S<.18: return '#c4cce8'
    H*=360
    return '#ff9a7a' if H<16 or H>335 else '#ffc27a' if H<45 else '#ffd23f' if H<65 else '#8ae06a' if H<165 else '#8ad4ff' if H<245 else '#c8a4ff'
def auto(s):
    s=re.sub(r"fill: ('#[0-9a-f]{3,6}')",lambda m:"fill: '%s'"%light(m[1].strip("'")) if lum(m[1].strip("'"))<.56 else m[0],s)
    s=re.sub(r"(fill: [^{}'\n]{1,40}\? )'(#[0-9a-f]{3,6})' : '(#[0-9a-f]{3,6})'",lambda m:m[1]+"'%s' : '%s'"%tuple(light(c) if lum(c)<.56 else c for c in(m[2],m[3])),s)
    s=re.sub(r", hover: '#[0-9a-f]+'","",s)
    def star(m):
        k=float(m[4] or 1); x=m[1] if m[3] else m[1]+' + 3'; y=m[2]
        return "ART.star(%s, %s + %g, %s, %g)"%(x,y,3.4*k,m[5],.44*k)
    s=re.sub(r"PP\.text\('★', ([^,]+(?:\([^)]*\))?[^,]*), ([^,]+), \{ (a: 'c', )?(?:s: ([\d.]+), )?c: ([^{}?]+) \? '#ffd23f' : '#[0-9a-f]+'(?:, sh: K)? \}\)",star,s)
    s=re.sub(r"PP\.rect\(([^,()]+), ([^,()]+), ([^,()]+), ([^,()]+), '#?[^']*'\); PP\.rect\(\1, \2, \3 \* ((?:[^,()]|\([^()]*(?:\([^()]*\)[^()]*)*\))+), \4, ([^;]+)\);",lambda m:"ART.bar(%s - 1, %s - 1, %s + 2, %s + 2, %s, %s);"%(m[1],m[2],m[3],m[4],m[5],m[6]),s)
    s=re.sub(r"PP\.box\(((?:[^,()]+, ){4})'(#[0-9a-f]{3,6})', '[^']*'(?:, '[^']*')?\)",lambda m:"PP.box(%s'#24285c', K, '#7a8ad8')"%m[1] if lum(m[2])<.42 else m[0],s)
    s=re.sub(r"g\.fillStyle = '(?:#000[0-9a-f]?|#000000[0-9a-f]{2}|rgba\([^']*\))'; g\.fillRect\(0, 0, W, H\)","PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)')",s)
    s=re.sub(r"PP\.rect\(0, 0, W, (1[0-9]|20), '(?:#000[0-9a-f]?|#000000[0-9a-f]{2}|rgba\([^']*\))'\)",r"ART.hud(\1)",s)
    s=re.sub(r"\.toFixed\((\d)\) \+ '[sS]'",r".toFixed(\1)",s)
    s=re.sub(r"(Math\.ceil\((?:[^()]|\([^()]*\))*\)\)?) \+ '[sS]'",r'\1',s)
    s=re.sub(r"const sx = (\d+) \+ k \* 24; g\.fillStyle = k < r\.st \?.*?g\.fill\(\);",r"ART.star(\1 + k * 24, 88, k < r.st, .85);",s)
    s=re.sub(r"PP\.rect\((x \+ \d+) \+ k \* 9, (y \+ \d+), 7, 7, k < \(S\.stars\[i\] \|\| 0\) \? '#ffd23f' : '#00000033'\)",r"ART.star(\1 - 2 + k * 14, \2 + 4, k < (S.stars[i] || 0), .5)",s)
    s=s.replace("sh: '#000'","sh: K")
    return s
