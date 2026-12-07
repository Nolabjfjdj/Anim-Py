import base64,subprocess,sys,pathlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto(pathlib.Path('s5.html').resolve().as_uri())
    errs=[];g.on('pageerror',lambda e:errs.append(e))
    def shot(t): return base64.b64decode(g.evaluate(f"draw({t});document.getElementById('c').toDataURL('image/jpeg',.94).split(',')[1]"))
    if sys.argv[1]=='test':
        for i,t in enumerate([1,5,8,13.3,15,18,20.3,22,24.5,28,31,35]): open(f't{i:02}.jpg','wb').write(shot(t))
    else:
        f=subprocess.Popen("ffmpeg -v error -y -f image2pipe -framerate 30 -i - -c:v libx264 -crf 19 -preset veryfast -pix_fmt yuv420p -movflags +faststart h.tmp.mp4".split(),stdin=subprocess.PIPE)
        for n in range(int(36.2*30)): f.stdin.write(shot(n/30))
        f.stdin.close();assert f.wait()==0
    b.close()
