s=open('p3.html').read()
def rep(old,new):
    global s; assert old in s,old; s=s.replace(old,new,1)
a=s.index("// shots");b=s.index("</script>",a);s=s[:a]+open('sc4.js').read()+s[b:]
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
open('p4.html','w').write(s)
