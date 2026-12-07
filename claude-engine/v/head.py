import base64,pathlib,subprocess
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto(pathlib.Path('s8.html').resolve().as_uri())
    f=subprocess.Popen("ffmpeg -v error -y -f image2pipe -framerate 30 -i - -c:v libx264 -crf 19 -preset veryfast -pix_fmt yuv420p head.mp4".split(),stdin=subprocess.PIPE)
    for n in range(165): f.stdin.write(base64.b64decode(g.evaluate(f"draw({n/30});document.getElementById('c').toDataURL('image/jpeg',.94).split(',')[1]")))
    f.stdin.close();assert f.wait()==0;b.close()
