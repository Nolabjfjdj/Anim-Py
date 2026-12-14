#!/usr/bin/env python3
"""Rend des captures PNG d'un scénario JS à des instants donnés. usage: snap.py out_dir 'scenario js' t1 t2 ..."""
import sys, os, asyncio
from playwright.async_api import async_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main(out, js, times, crop):
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1920,'height':1080})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file://' + root + '/tests/stage.html')
        await pg.evaluate(js)
        os.makedirs(out, exist_ok=True)
        for t in times:
            await pg.evaluate('frame(%s)' % t)
            await pg.locator('#c').screenshot(path=os.path.join(out, 't%05.2f.png' % t), clip=crop) if False else await pg.screenshot(path=os.path.join(out, 't%05.2f.png' % t), clip=crop)
        print('errors:', errs); await b.close()
crop = {'x':300,'y':200,'width':1320,'height':800}
asyncio.run(main(sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3:]], crop))
