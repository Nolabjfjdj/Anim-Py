import sys,glob
from PIL import Image
d=sys.argv[1]; cols=int(sys.argv[2]); w=int(sys.argv[3]); h=int(w*800/1320)
fs=sorted(glob.glob(d+'/t*.png')); ims=[Image.open(f).resize((w,h)) for f in fs]
rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims): S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(d+'/sheet.png')
