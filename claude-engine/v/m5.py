s=open('s6.html').read()
def rep(old,new):
    global s; assert old in s,old; s=s.replace(old,new,1)
# marche : corps stable, seules les jambes avancent, foulée plus lente
rep("ph=t*6.2,","ph=t*5,")
rep("bob=w>.02?(1-Math.cos(ph*2))*3*w+Math.sin(t*2.2+o.x)*3*(1-w):","bob=w>.02?0:")
rep("end=[s*112-sw*s*45,-208]","end=[s*112-sw*s*18,-208]")
rep("X.rotate((o.lean||0)+Math.sin(t*1.3+o.x)*.012)","X.rotate((o.lean||0)+(w>.02?0:Math.sin(t*1.3+(id=='hugo'?0:2))*.008))")
rep("Math.sin(t*2.2+o.x)*3;","Math.sin(t*2.2+(id=='hugo'?0:2))*2;")
# caméra fixe pendant la marche
rep("[0,975,575,1.05],[2.8,975,550,1.18]","[0,975,560,1.12],[2.9,975,560,1.12]")
# bras plus calmes quand ils parlent
rep("mid=[-132,-272+Math.sin(t*2.3)*8];end=[-168+Math.sin(t*2.1)*16,-312+Math.sin(t*2.9)*22]",
    "mid=[-122,-268+Math.sin(t*1.5)*3];end=[-142+Math.sin(t*1.4)*5,-282+Math.sin(t*1.9)*8]")
open('s7.html','w').write(s)
