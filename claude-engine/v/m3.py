s=open('s4.html').read()
def rep(old,new):
    global s; assert old in s,old; s=s.replace(old,new,1)
# gestes en parlant, rebond au changement d'humeur, hochements
rep("if(o.mood=='panic')X.translate(","const pop=o.pop||0;X.scale(1+pop*.07,1-pop*.09);X.rotate((o.lean||0)+Math.sin(t*1.3+o.x)*.012);\n if(o.mood=='panic')X.translate(")
rep("if(o.mood=='laugh'){mid","""if(o.talk&&!o.mood.match(/laugh|panic/)&&s==-1){mid=[-128+Math.sin(t*4)*12,-285+Math.sin(t*5.3)*18];end=[-150+Math.sin(t*5)*32,-325+Math.cos(t*6.1)*38]}
  if(o.talk&&o.mood=='shock'){mid=[s*140,-345];end=[s*175,-420+Math.sin(t*18)*16]}
  if(o.mood=='laugh'){mid""")
rep("X.translate(look*8,-495+down*14);X.rotate(look*.03+down*look*.06);",
    "X.translate(look*8+(o.talk?Math.sin(t*3.7)*7:0),-495+down*14+(o.talk?Math.sin(t*7.4)*7:0)-(o.pop||0)*14);X.rotate(look*.05+down*look*.06+(o.talk?Math.sin(t*4.3)*.055:Math.sin(t*1.1+o.x)*.018)+(o.mood=='sly'?-.07:0)+(o.mood=='laugh'?Math.sin(t*8)*.09:0));")
rep("X.save();X.translate(ex,fy+h);","X.save();X.translate(ex,fy+h-(o.talk?Math.max(0,Math.sin(t*5.5))*9:0)-(o.pop||0)*18);")
s+=r"""
<script>
{
const person1=person,cam0=cam,draw1=window.draw,mem={};let NOW=0;
const drop=(x,y,k)=>{X.save();X.translate(x,y);X.scale(k,k);X.beginPath();X.moveTo(0,-28);X.bezierCurveTo(8,-8,18,2,18,12);X.arc(0,12,18,0,Math.PI);X.bezierCurveTo(-18,2,-8,-8,0,-28);P('#9fe0ff',5);X.restore()};
const heart=(x,y,k,a)=>{X.save();X.translate(x,y);X.scale(k,k);X.globalAlpha=a;X.beginPath();X.moveTo(0,20);X.bezierCurveTo(-45,-12,-20,-42,0,-18);X.bezierCurveTo(20,-42,45,-12,0,20);P('#ff5c86',5);X.restore()};
// transitions douces entre les poses
person=(id,o)=>{
 const m=mem[id]||(mem[id]={mood:o.mood||'',at:-9,v:{}});
 if(m.mood!==(o.mood||'')){m.mood=o.mood||'';m.at=NOW}
 const q={...o,mood:o.mood||''};
 for(const k of ['look','down','phone','blush','x']){const goal=+(o[k]||0);if(m.v[k]===undefined)m.v[k]=goal;m.v[k]+=(goal-m.v[k])*(k=='x'&&o.walk?1:.16);if(o[k]!==undefined||m.v[k]>.02)q[k]=m.v[k]}
 if(o.pocket>.9)m.pocketed=true; else if(o.pocket===undefined&&m.pocketed){m.v.phone=0;delete q.phone;m.pocketed=false}
 const a=NOW-m.at;q.pop=a<.6?Math.exp(-a*7)*Math.cos(a*20):0;
 q.lean=q.mood=='sly'?-.035:q.mood=='shy'?-.025*Math.sign(q.look||0):0;
 person1(id,q);
 const hx=q.x,hy=q.y-495;
 if(q.mood=='shy'||q.mood=='panic'){const k=(NOW*.9)%1;drop(hx-150,hy-90+k*55,.9)}
 if(id=='hugo'&&q.blush>.6)for(let i=0;i<3;i++){const k=(NOW*.55+i/3)%1;heart(hx-120+i*30+Math.sin(k*6)*14,hy-120-k*130,.6+i*.08,Math.sin(k*Math.PI))}
};
// caméra continue : [instant, x, y, zoom]
const K=[[0,975,575,1.05],[2.8,975,550,1.18],[3.6,1000,520,1.5],[5.8,1005,515,1.54],[6.5,955,500,1.6],[8.4,955,500,1.62],[9.1,1000,500,1.55],[11.3,1000,500,1.6],[12,950,500,1.63],
 [20.9,950,500,1.6],[21.4,1000,480,1.68],[23.2,1000,480,1.7],[23.9,955,500,1.55],[25.6,955,500,1.58],[26.4,980,540,1.35],[29,980,540,1.38],[29.8,970,520,1.55],[32.6,970,520,1.58],[33.6,975,570,1.18],[37,975,575,1.12]];
let inPhone=false;
cam=(x,y,z)=>{if(inPhone)return cam0(x,y,z);let i=0;while(i<K.length-2&&NOW>K[i+1][0])i++;const a=K[i],b=K[i+1],p=ease((NOW-a[0])/(b[0]-a[0]));cam0(lerp(a[1],b[1],p),lerp(a[2],b[2],p),lerp(a[3],b[3],p))};
// téléphone : les messages arrivent un par un, avec le temps de lire
const MSG=[[0,'coucou toi 🙂',.5],[1,'coucou !!',1.5],[0,'tu fais quoi ?',2.6],[1,'je pense à rien',3.9],[0,'menteur 😂',5.4]];
function phone(u){
 const inn=ease(u/.55),out=ease((u-6.95)/.55),v=inn*(1-out);
 X.save();X.setTransform(1,0,0,1,0,0);
 X.globalAlpha=v;let g=X.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'#2f2454');g.addColorStop(1,'#74507f');X.fillStyle=g;X.fillRect(0,0,1920,1080);
 for(let i=0;i<14;i++)heart((i*277)%1920,1100-((u*55+i*190)%1200),1+i%3*.4,.18*v);
 X.globalAlpha=1;X.translate(960,560+(1-v)*1100);X.scale(1+u*.008,1+u*.008);X.rotate(-.025+Math.sin(u*1.4)*.008);
 R(-350,-500,700,1000,70,'#23202e',9);R(-325,-470,650,940,48,'#f4f1fb',0);
 E(-230,-385,48,48,'#e9b44c',5);X.fillStyle=INK;X.textAlign='left';X.font='bold 66px sans-serif';X.fillText('Léa ❤',-150,-362);L([[-325,-310],[325,-310]],4,'#ccc3dd');
 MSG.forEach(([me,txt,at],i)=>{const y=-270+i*132;X.font='54px sans-serif';const w=X.measureText(txt).width+64;
  if(u>=at){const p=ease((u-at)/.3),k=1+Math.sin(p*Math.PI)*.07;X.save();X.translate(me?300:-300,y+50);X.scale(k*(.6+.4*p),k*(.6+.4*p));X.globalAlpha=p;R(me?-w:0,-50,w,100,42,me?'#6d5df6':'#fff',4);X.fillStyle=me?'#fff':INK;X.fillText(txt,(me?-w:0)+32,18);X.restore()}
  else if(!me&&u>=at-.8){R(-300,y,150,80,38,'#fff',4);for(let d=0;d<3;d++)E(-265+d*40,y+40-Math.max(0,Math.sin(u*9-d))*12,10,10,'#8d84a8',0)}});
 for(const [x,k] of [[-370,-1],[370,1]])E(x,340+Math.sin(u*2+k)*8,85,125,WHO.hugo.skin,8,k*.5);
 X.restore();
}
window.draw=T=>{
 const P0=13.5,D=7.5,EXTRA=D-2.3;
 if(T>=P0&&T<P0+D){NOW=P0-.01;draw1(P0-.01);phone(T-P0)}
 else{NOW=T;draw1(T<P0?T:T-EXTRA)}
};
}
</script>
"""
open('s5.html','w').write(s)
