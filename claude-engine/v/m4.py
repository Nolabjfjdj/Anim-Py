s=open('s5.html').read()
def rep(old,new):
    global s; assert old in s,old; s=s.replace(old,new,1)
# plus de tremblements
rep("if(o.mood=='panic')X.translate(Math.sin(t*45)*6,0);","")
rep("X.translate(Math.sin(t*50)*7*(1-(t-18)/2.5),0);","")
rep("ph=t*8,","ph=t*6.2,"); rep("bob=w?Math.abs(Math.cos(ph))*10:","bob=w>.02?(1-Math.cos(ph*2))*3*w+Math.sin(t*2.2+o.x)*3*(1-w):")
rep("Math.abs(Math.sin(t*13))*14);X.rotate(Math.sin(t*9)*.04)","(1-Math.cos(t*14))*5);X.rotate(Math.sin(t*5)*.03)")
rep("(o.talk?Math.sin(t*7.4)*7:0)","(o.talk?Math.sin(t*4)*5:0)")
rep("((t+o.x*.01)%3.3)<.12","((t+(id=='hugo'?0:1.4))%3.3)<.12||o.shut")
# gestes plus calmes
rep("mid=[-128+Math.sin(t*4)*12,-285+Math.sin(t*5.3)*18];end=[-150+Math.sin(t*5)*32,-325+Math.cos(t*6.1)*38]",
    "mid=[-132,-272+Math.sin(t*2.3)*8];end=[-168+Math.sin(t*2.1)*16,-312+Math.sin(t*2.9)*22]")
rep("end=[s*175,-420+Math.sin(t*18)*16]","end=[s*170,-410+Math.sin(t*6)*8]")
rep("end=[-175,-400+Math.sin(t*22)*25]","end=[-172,-390+Math.sin(t*8)*12]")
# bras : courbe souple + mouvement à ressort entre les poses
rep("const arm=(s,mid,end)=>{limb([[s*68,-338],mid,end],34,c.top);E(end[0],end[1],23,23,c.skin,6)};",
"""const arm=(s,mid,end)=>{const a=[s*62,-336],cp=[2*mid[0]-(a[0]+end[0])/2,2*mid[1]-(a[1]+end[1])/2];
  for(const [w,col] of [[45,INK],[34,c.top]]){X.beginPath();X.moveTo(...a);X.quadraticCurveTo(...cp,...end);X.lineWidth=w;X.strokeStyle=col;X.lineCap='round';X.stroke()}
  const d=Math.atan2(end[1]-cp[1],end[0]-cp[0]);X.save();X.translate(...end);X.rotate(d);E(4,-s*19,10,13,c.skin,5,s*.5);E(8,0,26,22,c.skin,6);X.restore()};
 const spring=(key,goal)=>{const p=SPR[key]||(SPR[key]={x:[...goal],v:[0,0]});for(const i of [0,1]){p.v[i]=p.v[i]*.62+(goal[i]-p.x[i])*.1;p.x[i]+=p.v[i]}return [...p.x]};""")
rep("if(s==1&&o.phone>0.2","mid=spring(id+s+'m',mid);end=spring(id+s+'e',end);\n  if(s==1&&o.phone>0.2")
rep("function person(id,o){","const SPR={};\nfunction person(id,o){")
# marche qui s'arrête en douceur, clignement pour masquer le changement d'expression
rep("['look','down','phone','blush','x']","['look','down','phone','blush','x','walk']")
rep("const a=NOW-m.at;q.pop=a<.6?Math.exp(-a*7)*Math.cos(a*20):0;",
    "const a=NOW-m.at;q.pop=a<.7?Math.sin(Math.min(a*3,1)*Math.PI)*Math.exp(-a*3)*.7:0;q.shut=a<.09;q.walk=m.v.walk;")
open('s6.html','w').write(s)
