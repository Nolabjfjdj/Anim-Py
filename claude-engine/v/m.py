s=open('s2.html').read()
# joues
a=s.index("if(o.blush)E(");b=s.index("\n",a);s=s[:a]+s[b+1:]
a=s.index(" const mx=fx,my=fy+66");b=s.index(" // hair",a)
face=r""" {const hot=o.blush?cl(+o.blush):0;
 for(const k of [-1,1]){const x=fx+k*80,y=fy+44;
  const g=X.createRadialGradient(x,y,0,x,y,40+hot*14);g.addColorStop(0,`rgba(240,60,95,${.34+hot*.6})`);g.addColorStop(.6,`rgba(240,60,95,${.2+hot*.55})`);g.addColorStop(1,'rgba(240,60,95,0)');
  X.save();X.translate(x,y);X.scale(1,.62);X.translate(-x,-y);E(x,y,40+hot*14,40+hot*14,g,0);X.restore();
  if(hot>.5)for(let i=-1;i<=1;i++)L([[x+i*17+7,y-11],[x+i*17-7,y+11]],5,'rgba(170,20,60,.85)')}}
 // bouche : formes de voyelles enchaînées en douceur  [demi-largeur, ouverture]
 const mx=fx,my=fy+66;
 const V=[[24,3],[30,34],[15,26],[36,17],[20,44],[27,8],[13,15],[33,28]];
 const seq=i=>V[Math.abs((i*5+(i>>2)*3+(id=='mathis'?2:0))%V.length)];
 const dents=(w,top,bot)=>{X.save();X.clip();R(mx-w,top-14,w*2,23,6,'#fff',0);E(mx,bot+3,w*.62,15,'#f0707f',0);X.restore();P(0,7)};
 const open=(w,h,up)=>{X.beginPath();X.moveTo(mx-w,my-6);X.quadraticCurveTo(mx,my-6-up,mx+w,my-6);X.bezierCurveTo(mx+w*.85,my+h*1.15,mx-w*.85,my+h*1.15,mx-w,my-6);X.fillStyle='#7a2440';X.fill();dents(w,my-6-up*.4,my+h*.85-6)};
 if(o.talk){const f=t*10,i=Math.floor(f),k=ease((f-i)*1.6),p=seq(i),q=seq(i+1);const big=(m=='panic'||m=='shock'||m=='laugh')?1.3:1;
   const w=lerp(p[0],q[0],k)*big,h=lerp(p[1],q[1],k)*big;if(h<7){X.beginPath();X.moveTo(mx-w,my-3);X.quadraticCurveTo(mx,my+9,mx+w,my-3);P(0,8)}else open(w,h,m=='shock'?14:3)}
 else if(m=='laugh')open(42,34+Math.abs(Math.sin(t*13))*14,2);
 else if(m=='shock')open(24,38,22);
 else if(m=='panic')open(38,22+Math.sin(t*30)*4,10);
 else if(m=='shy'){X.beginPath();X.moveTo(mx-26,my+3);X.bezierCurveTo(mx-14,my-8,mx-6,my+10,mx+2,my);X.bezierCurveTo(mx+10,my-9,mx+18,my+9,mx+27,my-2);P(0,7)}
 else if(m=='sly'){X.beginPath();X.moveTo(mx-30,my);X.quadraticCurveTo(mx+4,my+20,mx+34,my-16);P(0,8)}
 else{const k=(m=='tired'||m=='skeptic')?1:15;X.beginPath();X.moveTo(mx-27,my);X.quadraticCurveTo(mx,my+k,mx+27,my);P(0,8)}
"""
s=s[:a]+face+s[b:]
# yeux : grands iris, paupière lourde, cils
a=s.index("  else{const big=(m=='panic'");b=s.index("  let a=0,h=-45",a)
eyes=r"""  else{const big=(m=='panic'||m=='shock')?1.3:1,rx=29*big,ry=31*big;
   E(ex,ey,rx,ry,'#fff',0);X.save();X.clip();
   const px=ex+look*8,py=ey+down*11+3,r=big>1?11:21;E(px,py,r,r*1.15,'#3a1d66',0);E(px,py+3,r*.55,r*.65,'#160b2c',0);
   if(big==1){E(px-7,py-9,7,7,'#fff',0);E(px+8,py+9,3.5,3.5,'#fff',0)}
   const lid={tired:.46,skeptic:.42,sly:.4,shy:.18,'':.2}[m]??0,ly=ey-ry+lid*2*ry;
   if(lid){X.fillStyle=c.skin;X.fillRect(ex-40,ey-60,80,ly-ey+60)}X.restore();
   E(ex,ey,rx,ry,0,4);
   if(lid){X.fillStyle=c.skin;X.fillRect(ex-rx-4,ey-ry-5,rx*2+8,ly-ey+ry+3)}
   const w=lid?rx*Math.sqrt(Math.max(.2,1-Math.pow((ly-ey)/ry,2)))+5:rx*.86,y=lid?ly:ey-ry*.62;
   L([[ex-w,y+(lid?0:3)],[ex,y-(lid?3:11)],[ex+w,y+(lid?0:3)]],10,INK);L([[ex+s*w,y],[ex+s*(w+13),y-9]],8,INK)}
"""
s=s[:a]+eyes+s[b:]
# amoureux : joues très rouges dès qu'il s'agit de Léa
s=s.replace("blush:1","blush:1").replace("person('hugo',{...H,mood:'shy',look:.5})","person('hugo',{...H,mood:'shy',look:.5,blush:1})")
open('s3.html','w').write(s)
