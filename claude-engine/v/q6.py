import base64,pathlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)));g.goto(pathlib.Path('p5.html').resolve().as_uri())
    for i,t in enumerate([59.6,60.4,60.8,61.5,62.8,63.8,64.6,65.4,67]):
        for k in range(30,-1,-1): g.evaluate(f"draw({max(0,t-k/30)})")
        open(f'r{i:02}.jpg','wb').write(base64.b64decode(g.evaluate("document.getElementById('c').toDataURL('image/jpeg',.9).split(',')[1]")))
    print(errs);b.close()
