import sys,asyncio,os
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# usage: gallery.py out.png cols cellW  'label|js scenario|t' ...
async def m():
    out=sys.argv[1];cols=int(sys.argv[2]);cw=int(sys.argv[3]);items=sys.argv[4:]
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1920,'height':1080});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file://'+root+'/tests/stage.html');ims=[]
        for it in items:
            lab,js,t=it.split('|');await pg.evaluate(js);await pg.evaluate('frame(%s)'%t)
            await pg.screenshot(path='/tmp/_g.png',clip={'x':380,'y':260,'width':1160,'height':680})
            im=Image.open('/tmp/_g.png').resize((cw,int(cw*680/1160)));d=ImageDraw.Draw(im);d.rectangle((0,0,cw,18),fill=(0,0,0));d.text((4,3),lab,fill=(255,255,255));ims.append(im)
        rows=(len(ims)+cols-1)//cols;ch=ims[0].size[1];S=Image.new('RGB',(cw*cols,ch*rows))
        for i,im in enumerate(ims):S.paste(im,((i%cols)*cw,(i//cols)*ch))
        S.save(out);print('errors',errs);await b.close()
asyncio.run(m())
