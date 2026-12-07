s=open('s8.html').read()
def rep(old,new,c=1):
    global s; assert old in s,old; s=s.replace(old,new,c)
a=s.index("// shots");b=s.index("</script>",a);s=s[:a]+open('sc.js').read()+s[b:]
# Emma
rep("pant:'#3f5f8a'}};","pant:'#3f5f8a'},\n emma:{skin:'#fffdfb',hair:'#33202a',top:'#f2b632',pant:'#5a4a6e'}};")
rep("if(id=='lea'){X.moveTo(","if(id=='emma'){E(0,-150,58,50,c.hair,6);X.beginPath();X.moveTo(-142,20);X.bezierCurveTo(-170,-185,170,-185,142,20);X.quadraticCurveTo(120,-55,60,-80);X.quadraticCurveTo(-20,-55,-70,-100);X.quadraticCurveTo(-125,-60,-142,20)}\n if(id=='lea'){X.moveTo(")
rep("if(id=='lea')E(92,-112,20,20,'#ff6f91',6);","if(id=='lea')E(92,-112,20,20,'#ff6f91',6);\n if(id=='emma')E(0,-118,34,12,'#f2b632',5);")
# main devant la bouche (chuchotement), humeur inquiète
rep("if(o.wave&&s==-1)","if(o.whisper&&s==o.whisper){mid=[s*150,-300];end=[s*80,-415]}\n  if(o.wave&&s==-1)")
rep("if(m=='shy'||m=='panic')a=-s*.28;","if(m=='panic')a=-s*.28;if(m=='shy'||m=='worry')a=s*.25;")
rep("else if(m=='shy'){X.beginPath()","else if(m=='worry'){X.beginPath();X.moveTo(mx-20,my+8);X.quadraticCurveTo(mx,my-6,mx+20,my+8);P(0,8,K)}\n else if(m=='shy'){X.beginPath()")
rep("Math.sin(t*1.1+o.x)*.018*cl(t-4)","Math.sin(t*1.1+(id=='hugo'?0:id=='lea'?1.5:3))*.018*(1-(o.walk||0))")
rep("((t+(id=='hugo'?0:1.4))%3.3)","((t+{hugo:0,mathis:1.4,lea:2.2,emma:.7}[id])%3.3)")
rep("q.lean=q.mood=='sly'","q.lean=o.lean!==undefined?o.lean:q.mood=='sly'")
rep("if(id=='hugo'&&q.blush>.6)","if((id=='hugo'||id=='lea')&&q.blush>.85)")
rep("q.mood=='shy'||q.mood=='panic'","(q.mood=='shy'&&id=='hugo')||q.mood=='panic'")
# caméra continue de cette partie
a=s.index("const K=[[");b=s.index("let inPhone",a)
keys=[(0,975,575,1.12),(1.4,1090,560,1.18),(2.6,1090,560,1.18),(3.8,975,520,1.55),(8,975,520,1.55),(9.8,970,510,1.62),(16.2,970,510,1.62),(17.2,900,505,1.7),(19.8,900,505,1.7),(20.6,1040,505,1.7),(23.2,1040,505,1.7),(23.9,920,505,1.68),(25.8,920,505,1.68),(26.6,1040,505,1.72),(31.4,975,520,1.55),(31.8,975,520,1.55),(33.4,1570,520,1.7),(39.6,1570,515,1.75),(40.8,975,520,1.5),(42.4,975,520,1.5),(43.2,1560,520,1.65),(46.6,1560,520,1.65),(47.6,975,520,1.55),(50,975,520,1.66)]
s=s[:a]+"const K="+str([list(k) for k in keys])+";\n"+s[b:]
a=s.index("window.draw=T=>{",b-2000 if b>2000 else 0);b=s.index("</script>",a)
s=s[:a]+"window.draw=T=>{NOW=T;draw1(T)};\n}\n"+s[b:]
open('p2.html','w').write(s)
