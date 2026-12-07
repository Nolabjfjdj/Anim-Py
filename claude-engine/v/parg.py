import base64,subprocess,pathlib,sys,os
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
H,SEC,OUT=sys.argv[1],float(sys.argv[2]),sys.argv[3]
N=int(SEC*30)
def part(a):
    i,lo,hi=a
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page();g.goto(pathlib.Path(H).resolve().as_uri())
        for n in range(max(0,lo-45),lo): g.evaluate(f"draw({n/30})")
        f=subprocess.Popen(f"ffmpeg -v error -y -f image2pipe -framerate 30 -i - -c:v libx264 -crf 19 -preset veryfast -pix_fmt yuv420p {OUT}_{i}.mp4".split(),stdin=subprocess.PIPE)
        for n in range(lo,hi):
            f.stdin.write(base64.b64decode(g.evaluate(f"draw({n/30});document.getElementById('c').toDataURL('image/jpeg',.94).split(',')[1]")))
        f.stdin.close();assert f.wait()==0;b.close()
if __name__=='__main__':
    k=2;e=[N*i//k for i in range(k+1)]
    Pool(k).map(part,[(i,e[i],e[i+1]) for i in range(k)])
    open(OUT+'.txt','w').write(''.join(f"file {OUT}_{i}.mp4\n" for i in range(k)))
    subprocess.run(f"ffmpeg -v error -y -f concat -i {OUT}.txt -c copy {OUT}.mp4".split(),check=True)
