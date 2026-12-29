from pathlib import Path
D=Path(__file__).parent;r=lambda f:(D/f).read_text(encoding='utf-8')
h=r('index.src.html').replace('/*CSS*/',r('style.css')).replace('/*JS*/','\n'.join(r(f) for f in('art.js','art2.js','data.js','sim.js','more.js','view.js','ui.js','more_ui.js')).replace('</script','<\\/script'))
(D/'Vailani_Falls.html').write_text(h,encoding='utf-8');print(len(h)//1024,'KB')
