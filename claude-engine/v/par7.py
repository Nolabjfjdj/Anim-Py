import base64,subprocess,pathlib,sys,os
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
N=int(36.2*30)
def part(a):
    i,lo,hi=a
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page();g.goto(pathlib.Path('s7.html').resolve().as_uri())
        for n in range(max(0,lo-45),lo): g.evaluate(f"draw({n/30})")
        f=subprocess.Popen(f"ffmpeg -v error -y -f image2pipe -framerate 30 -i - -c:v libx264 -crf 19 -preset veryfast -pix_fmt yuv420p p{i}.mp4".split(),stdin=subprocess.PIPE)
        for n in range(lo,hi):
            f.stdin.write(base64.b64decode(g.evaluate(f"draw({n/30});document.getElementById('c').toDataURL('image/jpeg',.94).split(',')[1]")))
        f.stdin.close();assert f.wait()==0;b.close()
if __name__=='__main__':
    k=max(2,os.cpu_count());e=[N*i//k for i in range(k+1)]
    Pool(k).map(part,[(i,e[i],e[i+1]) for i in range(k)])
    open('list.txt','w').write(''.join(f"file p{i}.mp4\n" for i in range(k)))
    subprocess.run("ffmpeg -v error -y -f concat -i list.txt -c copy -movflags +faststart Test7_scene1_horizontal.mp4".split(),check=True)
    print('OK')
