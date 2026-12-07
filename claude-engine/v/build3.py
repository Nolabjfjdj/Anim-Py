s=open('p2.html').read()
def rep(old,new):
    global s; assert old in s,old; s=s.replace(old,new,1)
a=s.index("// shots");b=s.index("</script>",a);s=s[:a]+open('sc3.js').read()+s[b:]
# cour avec banc, à gauche du lycée
rep("function bg(){","""function yard(){
 let g=X.createLinearGradient(0,0,0,700);g.addColorStop(0,'#8fd0f5');g.addColorStop(1,'#ffe6c7');X.fillStyle=g;X.fillRect(-3400,-400,2800,1400);
 for(const [x,y] of [[-2900,150],[-2100,90],[-1200,170]])for(const [dx,dy,r] of [[0,0,50],[60,-20,65],[130,5,45]])E(x+dx,y+dy,r,r*.7,'#fff',0);
 R(-3400,560,2800,200,0,'#e7b98f',6);for(let x=-3350;x<-700;x+=120)L([[x,570],[x,750]],4,'#c99a73');
 for(const x of [-2550,-2100,-1150,-750]){R(x-18,540,36,230,8,'#8a5a3b',6);for(const [dx,dy,r] of [[-75,0,90],[75,0,90],[0,-75,110]])E(x+dx,500+dy,r,r,'#6fb86a',6)}
 R(-3400,750,2800,800,0,'#cdbfb5',6);for(let y=800;y<1500;y+=y/9)L([[-3400,y],[-600,y]],3,'#b5a79f');
 for(let i=-14;i<=14;i++)L([[-1700+i*130,750],[-1700+i*420,1400]],3,'#b5a79f');
 for(const x of [-1980,-1260])R(x,740,40,230,8,'#4a3d5c',6);
 for(const y of [725,780])R(-2010,y,820,38,10,'#a9703f',6);
 R(-2030,862,860,42,12,'#bd8350',7);
}
function bg(){""")
rep("R(-600,750,3120,800,0,'#cdbfb5',6);","yard();R(-600,750,3120,800,0,'#cdbfb5',6);")
# position assise
a=s.index("for(const s of [-1,1]){const k=sw*s;");b=s.index("\n",a);legs=s[a:b];s=s[:a]+s[b+1:]
rep(" if(id=='lea'){X.beginPath();X.moveTo(-135,-480);"," const sit=o.sit||0;\n const legs=()=>{"+legs.replace("[[s*35,-190],[s*40+k*30,-100]","[[s*35,-190+95*sit],[s*(40+45*sit)+k*30,-100+8*sit]").replace("[s*40+k*60,","[s*(40+35*sit)+k*60,").replace("E(o.x*0+s*40+k*60+8*s","E(s*(48+35*sit)+k*60")+"};\n if(sit<.5)legs();\n X.save();X.translate(0,95*sit);\n if(id=='lea'){X.beginPath();X.moveTo(-135,-480);")
rep(" const arm=(s,mid,end)"," if(sit>=.5){X.save();X.translate(0,-95*sit);legs();X.restore()}\n const arm=(s,mid,end)")
rep("if(o.wave&&s==-1)","if(o.lap){mid=[s*100,-262];end=[s*28,-214]}\n  if(o.reach&&s==1){mid=[150,-230];end=[205,-185]}\n  if(o.wave&&s==-1)")
a=s.index(" X.restore();\n}\nfunction mark");s=s[:a]+" X.restore();X.restore();\n}\nfunction mark"+s[a+len(" X.restore();\n}\nfunction mark"):]
rep("const hx=q.x,hy=q.y-495;","const hx=q.x,hy=q.y-495+95*(q.sit||0);")
a=s.index("const K=[[");b=s.index("let inPhone",a)
H=-1760;C=-1600
keys=[(0,975,520,1.66),(1.2,975,540,1.4),(2.2,780,560,1.35),(5.6,-1650,570,1.35),(7,-1740,620,1.6),(8.6,-1740,620,1.6),(11.4,C,590,1.5),(20,C,590,1.5),(21.8,C,640,1.62),(31,C,640,1.62),(32,-1520,630,1.78),(36,-1520,630,1.8),(36.8,-1690,630,1.78),(38.4,-1690,630,1.8),(39.2,-1520,630,1.75),(44,-1520,630,1.77),(44.8,-1690,630,1.75),(47.2,-1690,630,1.75),(48,C,640,1.62),(53,C,640,1.62),(61,C,635,1.8),(62,-1660,630,1.8),(66,-1690,625,1.85),(66.8,-1520,625,1.8),(70,C,590,1.55),(75.8,C,610,1.6),(82.4,C,640,1.65),(86,C,635,1.75),(91.8,C,635,1.82),(94,C,640,1.7),(97.5,C,620,1.45)]
s=s[:a]+"const K="+str([list(k) for k in keys])+";\n"+s[b:]
open('p3.html','w').write(s)
