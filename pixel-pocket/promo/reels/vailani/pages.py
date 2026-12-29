"""makes the unlisted save pages for the seven reels: python3 pages.py <folder with the *_done.mp4 files>"""
import sys,subprocess,html,re
from pathlib import Path
SITE=Path(__file__).resolve().parents[3]/'site/reels';SRC=Path(sys.argv[1]);T='#indiegame #cozygames #freegames #browsergame #casualgames'
# id, page, file, name, cover second, words to post
L=[('pick','vailani-pick-anyone','Pick_Anyone_Up','Pick anyone up',1.1,'Pick up anyone on the island. Drop them on a job, in the sea, on a new friend... or into the mist.\n\nVailani Falls is free to play in your browser at pixelpocketgames.com. No download.\n\n#villagelife '+T),
('grow','vailani-thirty-days','Thirty_Days','Thirty days in one shot',12.4,'Day 1: a few castaways and no fire.\nDay 30: a party.\n\nHow big will your village get? Play Vailani Falls free at pixelpocketgames.com\n\n#villagebuilder '+T),
('falls','vailani-waterfall','Wake_the_Waterfall','Wake the waterfall',9.6,'This waterfall was asleep. Wait for it...\n\n25 puzzles to solve in Vailani Falls. Play free at pixelpocketgames.com\n\n#puzzlegame #waterfall '+T),
('race','vailani-canoe-race','The_Canoe_Race','The canoe race',0.6,'Race day on the island! Tap when it is in the green. Would you have won?\n\nVailani Falls, free to play at pixelpocketgames.com\n\n#canoerace '+T),
('mist','vailani-mist','Into_the_Mist','Into the mist',9.6,'Send someone into the mist. You never know what they will find.\n\nExplore two islands in Vailani Falls, free at pixelpocketgames.com\n\n#exploration '+T),
('night','vailani-after-dark','Wait_Until_Dark','Wait until dark',6,'The island is pretty by day. Then the lanterns come out.\n\nVailani Falls, free to play at pixelpocketgames.com\n\n#relaxinggames #cozyvibes '+T),
('family','vailani-one-family','One_Family','One family',2.2,'They washed up on the same beach. Watch to the end.\n\nStart your own island family in Vailani Falls, free at pixelpocketgames.com\n\n#familytree '+T)]
CSS=re.search(r'<style>.*?</style>',(SITE/'castle-siege/index.html').read_text(),re.S)[0]
CSS=CSS.replace('</style>','textarea{display:block;width:100%;max-width:340px;height:170px;margin:0 auto 10px;padding:12px;border:0;border-radius:12px;background:#241f45;color:#fff;font:16px/1.4 system-ui,sans-serif}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;max-width:760px;margin:0 auto}.g a{color:#fff;text-decoration:none;font-weight:700}.g img{display:block;width:100%;aspect-ratio:9/16;border-radius:12px;margin-bottom:6px}</style>')
HEAD='<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<meta name="robots" content="noindex">\n<title>%s | Pixel Pocket</title>\n<meta property="og:title" content="Vailani Falls: %s">\n<meta property="og:image" content="https://pixelpocketgames.com/reels/%s/cover.jpg">\n'
JS=re.search(r'<script>.*?</script>',(SITE/'castle-siege/index.html').read_text(),re.S)[0]
for i,page,f,name,sec,words in L:
    d=SITE/page;d.mkdir(parents=True,exist_ok=True);f='Vailani_'+f+'.mp4';(d/f).write_bytes((SRC/f'{i}_done.mp4').read_bytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(sec),'-i',str(d/f),'-frames:v','1','-vf','scale=720:-2','-q:v','4',str(d/'cover.jpg')],check=True)
    js=JS.replace('Castle_Siege_Reel.mp4',f).replace('</script>',"document.getElementById('w').onclick=function(){var t=document.getElementById('t');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(function(){m.textContent='Words copied.'},function(){m.textContent='Hold the words to copy them.'})};\n</script>")
    (d/'index.html').write_text(HEAD%('Vailani Falls reel: '+name,name,page)+CSS+f'\n</head><body>\n<h1>{name}</h1>\n<video id="v" controls playsinline preload="none" poster="cover.jpg"></video>\n<button class="b" id="s" disabled>Loading video...</button>\n<p id="m" role="status"></p>\n<textarea id="t" readonly aria-label="Words to post">{html.escape(words)}</textarea>\n<button class="b c" id="w">Copy words</button>\n<button class="b c" id="c">Copy link</button>\n<a class="b c" href="/reels/vailani-falls/">All seven reels</a>\n<a class="b c" href="/vailani-falls/">Play the game free</a>\n{js}\n</body></html>\n')
d=SITE/'vailani-falls';d.mkdir(exist_ok=True)
(d/'index.html').write_text(HEAD%('Vailani Falls reels','seven reels','vailani-waterfall')+CSS+'\n</head><body>\n<h1>Vailani Falls: seven reels</h1>\n<p>Tap one to watch it, save it and copy the words.</p>\n<div class="g">'+''.join(f'<a href="/reels/{p}/"><img src="/reels/{p}/cover.jpg" alt="" loading="lazy">{n}. {nm}</a>' for n,(i,p,f,nm,s,w) in enumerate(L,1))+'</div>\n</body></html>\n')
print('pages ok')
