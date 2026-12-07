"""s6.html (sortie de m4.py) : le téléphone est dessiné après le bras, avec le pouce. Lancer juste après m4.py."""
s=open('s6.html').read()
a=s.index("if(s==1&&o.phone>0.2&&");b=s.index("arm(s,mid,end);",a)
ph=s[a:b].strip()
s=s[:a]+"arm(s,mid,end);\n  "+ph.replace("X.restore()}","X.restore();E(end[0]+9,end[1]+2,11,15,c.skin,5,-.5)}")+s[b+len("arm(s,mid,end);"):]
open('s6.html','w').write(s)
