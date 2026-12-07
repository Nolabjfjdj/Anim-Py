import base64,pathlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)));g.goto(pathlib.Path('p2.html').resolve().as_uri())
    for i,t in enumerate([1.5,4,7,12,18,22,25,28,35,38,41,45]):
        for k in range(25,-1,-1): g.evaluate(f"draw({t-k/30})")
        open(f'u{i:02}.jpg','wb').write(base64.b64decode(g.evaluate("document.getElementById('c').toDataURL('image/jpeg',.9).split(',')[1]")))
    print(errs);b.close()
