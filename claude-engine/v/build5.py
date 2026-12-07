s=open('p3.html').read()
def rep(old,new):
    global s; assert old in s,old; s=s.replace(old,new,1)
a=s.index("// shots");b=s.index("</script>",a);s=s[:a]+open('sc5.js').read()+s[b:]
rep("if(!(arm==1&&o.phone)){mid=P[0];end=P[1]}","if(!(arm==1&&o.phone)&&arm!==o.nog){mid=P[0];end=P[1]}")
rep("if(o.wave&&s==-1)","if(o.holdR&&s==1){mid=o.holdR[0];end=o.holdR[1]}\n  if(o.holdL&&s==-1){mid=o.holdL[0];end=o.holdL[1]}\n  if(o.wave&&s==-1)")
a=s.index("cam=(x,y,z)=>{if(inPhone)");b=s.index("};",a)+2
s=s[:a]+"cam=(x,y,z)=>{cam0(CAMS.cx,CAMS.cy,CAMS.z)};"+s[b:]
rep("window.draw=T=>{NOW=T;draw1(T)};","window.draw=T=>{NOW=T+98;draw1(T+98)};")
rep("yard();R(-600,750","yard();hall();R(-600,750")
rep("function bg(){","""function hall(){
 const cx=window.CX!==undefined?window.CX:-1600;
 R(-3560,-400,560,1150,0,'#f1c9a0',6);R(-3400,190,260,60,12,'#fff6e8',6);X.fillStyle=INK;X.font='bold 40px sans-serif';X.textAlign='center';X.fillText('ENTRÉE',-3270,232);
 R(-3420,330,240,420,[100,100,0,0],'#cfc9e6',7);R(-3420,330,50,420,[100,0,0,0],'#5b4a78',6);
 const x1=-3560,x0=Math.max(-14000,cx-1400);
 if(x0<x1){
  let g=X.createLinearGradient(0,-400,0,750);g.addColorStop(0,'#f3f0fa');g.addColorStop(1,'#cfc6e6');X.fillStyle=g;X.fillRect(x0,-400,x1-x0,1150);
  L([[x0,125],[x1,125]],6,INK);
  for(let i=Math.ceil(x0/520)*520;i<x1;i+=520)R(i-110,45,220,40,14,'#fffbe0',5);
  for(let k=Math.floor(x0/112);k*112<x1;k++){const x=k*112,m=((k%11)+11)%11;
   if(m==9||m==10)continue;
   if(m==8){R(x,250,200,470,8,'#a9703f',6);R(x+45,310,110,130,6,'#bfe3f2',5);E(x+165,500,10,10,'#f2b632',4);continue}
   R(x+3,300,106,420,6,k%2?'#5fa8d3':'#6c8fe0',5);for(const yy of [340,358,376])L([[x+30,yy],[x+82,yy]],4,'rgba(30,20,60,.55)');E(x+88,520,7,12,'#e8e4f4',4);
   if(k%5==2)R(x+10,170,92,110,6,['#ffd23f','#ff9fb2','#9fe0ff'][((k%3)+3)%3],5)}
  R(x0,720,x1-x0,32,0,'#6d5a85',5);
  R(x0,750,-3400-x0,800,0,'#d9cfc4',6);
  for(let xx=Math.ceil(x0/220)*220;xx<-3400;xx+=220)L([[xx,752],[xx,1500]],3,'#c5b9ad');
  for(const y of [800,860,940,1050,1200,1400])L([[x0,y],[-3400,y]],3,'#c5b9ad');
  R(-3430,750,70,34,0,'#8c7a68',5)}
}
function bg(){""")

rep("bob=w>.02?0:","bob=w>.02?(1-Math.cos(ph*2))*2.2*w:")
rep("X.translate(look*8+(o.talk?","X.translate(look*8+(o.hdx||0)+(o.talk?")
rep("-495+down*14+(o.talk?","-495+down*14+(o.hdy||0)+(o.talk?")
rep("X.rotate(look*.05+down*look*.06+","X.rotate(look*.05+(o.hrot||0)+Math.sin(ph)*.018*w+down*look*.06+")
rep("||o.shut;","||o.shut||o.closed;")
rep("else if(blink){L([[ex-20,ey],[ex+20,ey]],8,INK)}","else if(blink){o.closed?L([[ex-22,ey+2],[ex,ey+14],[ex+22,ey+2]],8,INK):L([[ex-20,ey],[ex+20,ey]],8,INK)}")
rep("const hot=o.blush?cl(+o.blush):0;","const hot=o.blush?cl(+o.blush):0,bst=o.boost||0;")
s=s.replace("40+hot*14","(40+hot*14+bst*42)")
rep("${.34+hot*.6}","${Math.min(1,.34+hot*.6+bst*.3)}")
rep("${.2+hot*.55}","${Math.min(1,.2+hot*.55+bst*.45)}")
rep("px=ex+look*7,py=ey+down*10;","px=ex+look*7+Math.sin(t*1.9+ex)*2.2,py=ey+down*10+Math.sin(t*2.3+ex*.1)*1.5;")
rep("fy+h-(o.talk?Math.max(0,Math.sin(t*5.5))*9:0)","fy+h-(o.talk?Math.max(0,Math.sin(t*3.1))*14:0)")
rep("let mid=[s*108-sw*s*18,-275],end=[s*112-sw*s*18,-208];","let mid=[s*108-sw*s*14,-275+Math.abs(sw)*8],end=[s*112-sw*s*28,-208-Math.abs(sw)*10];")

rep("const c=WHO[id],t=o.t,","let c=WHO[id],t=o.t,")
rep("const look=o.look||0,down=o.down||0;X.translate(look*8","if(o.redhead){const k=o.redhead;c={...c,skin:`rgb(255,${Math.round(253+(98-253)*k)},${Math.round(251+(112-251)*k)})`}}\n const look=o.look||0,down=o.down||0;X.translate(look*8")
rep("const hot=o.blush?cl(+o.blush):0,bst=o.boost||0;","const rh=1-(o.redhead||0),hot=(o.blush?cl(+o.blush):0)*rh,bst=(o.boost||0)*rh;")
rep("${Math.min(1,.34+","${rh*Math.min(1,.34+")
rep("${Math.min(1,.2+","${rh*Math.min(1,.2+")
open('p5.html','w').write(s)
