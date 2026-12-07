s=open('s3.html').read()
for old in ("skin:'#f6c7a1'","skin:'#c98d66'","skin:'#fad3b4'"):
    assert old in s; s=s.replace(old,"skin:'#fffdfb'")
# yeux noirs pleins + points blancs
a=s.index("  else{const big=(m=='panic'");b=s.index("  let a=0,h=-45",a)
s=s[:a]+r"""  else{const big=(m=='panic'||m=='shock')?1.2:1,rx=22*big,ry=29*big;
   const lid={tired:.4,skeptic:.36,sly:.34,shy:.1}[m]??0,ly=ey-ry+lid*2*ry,px=ex+look*7,py=ey+down*10;
   X.save();if(lid){X.beginPath();X.rect(px-60,ly+down*10,120,120);X.clip()}
   E(px,py,rx,ry,'#0d0b10',0);E(px-7,py+(lid?3:-10),8,9,'#fff',0);E(px+8,py+12,4.5,4.5,'#fff',0);X.restore();
   const y=lid?ly+down*10:null;
   if(lid)L([[ex-rx-5,y],[ex+rx+5,y]],9,'#0d0b10');}
"""+s[b:]
# sourcils noirs pleins
old="L([[-22,0],[0,-6],[22,0]],10,c.hair)"; assert old in s
s=s.replace(old,"L([[-24,1],[0,-7],[24,1]],15,'#0d0b10')")
# bouche : formes simples et stables
a=s.index(" // bouche : formes");b=s.index(" // hair",a)
s=s[:a]+r""" // bouche : une seule forme qui s'ouvre et se ferme
 const mx=fx,my=fy+66,K='#0d0b10';
 const open=(w,h)=>{const path=()=>{X.beginPath();X.moveTo(mx-w,my-4);X.quadraticCurveTo(mx,my,mx+w,my-4);X.bezierCurveTo(mx+w*.8,my+h*1.25,mx-w*.8,my+h*1.25,mx-w,my-4);X.closePath()};path();X.fillStyle='#6e2038';X.fill();
   if(h>20){X.save();X.clip();E(mx,my+h*.95,w*.6,h*.38,'#ee7686',0);X.restore()}path();P(0,7,K)};
 const smile=k=>{X.beginPath();X.moveTo(mx-24,my);X.quadraticCurveTo(mx,my+k,mx+24,my);P(0,8,K)};
 if(o.talk){const V=[0,.7,1,.45,0,.55,.9,.3],f=t*9,i=Math.floor(f),v=lerp(V[i%8],V[(i+1)%8],ease(f-i));
   const big=(m=='panic'||m=='shock'||m=='laugh')?1.3:1;if(v<.12)smile(10);else open((24+v*6)*big,(8+v*26)*big)}
 else if(m=='laugh')open(40,38+Math.abs(Math.sin(t*10))*8);
 else if(m=='shock')open(22,34);
 else if(m=='panic')open(34,24);
 else if(m=='shy'){X.beginPath();X.moveTo(mx-24,my+2);X.bezierCurveTo(mx-12,my-7,mx-5,my+8,mx+2,my);X.bezierCurveTo(mx+9,my-8,mx+16,my+7,mx+24,my-1);P(0,7,K)}
 else if(m=='sly'){X.beginPath();X.moveTo(mx-28,my);X.quadraticCurveTo(mx+4,my+18,mx+30,my-13);P(0,8,K)}
 else smile((m=='tired'||m=='skeptic')?1:14);
"""+s[b:]
# ombres plus douces pour que la peau reste blanche
s=s.replace("'#7a3f78',12*z,'source-atop',.55","'#8a6aa8',12*z,'source-atop',.34")
s=s.replace("main.globalCompositeOperation='soft-light';","main.globalCompositeOperation='soft-light';main.globalAlpha=.55;").replace("main.globalCompositeOperation='screen';","main.globalAlpha=1;main.globalCompositeOperation='screen';").replace("rgba(255,200,120,.38)","rgba(255,200,120,.2)")
open('s4.html','w').write(s)
