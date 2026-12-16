// Habillage "têtes sombres / grands yeux" v2 : bouche synchronisée, expressions fondues, gestes variés,
// regards, vrais câlins / baiser, marche avec décor qui défile, caméra continue (peu de coupes).
// Les dialogues restent dans story.js. Tout est déterministe : même t => même image.
(()=>{
const C=document.getElementById('c').getContext('2d');
let X=C;
const INK="#161228",HEAD="#1b1732",PINK="#ff6f9f",TAU=Math.PI*2;
const LOOK={hugo:{hair:"#4a3128",top:"#2f6fd0"},mathis:{hair:"#2b2030",top:"#2f9a6b",cut:"beanie"},
 lea:{hair:"#f2d27a",top:"#f6b8cf",cut:"long"},emma:{hair:"#7a4a30",top:"#f2b33d",cut:"bun"},
 lucas:{hair:"#1f1a26",top:"#d4524d",cut:"spike"},sarah:{hair:"#8a3f3a",top:"#b59ae8",cut:"long"},theo:{hair:"#c58b45",top:"#48a3b5",cut:"spike"}};
const NAMES={hugo:"Hugo",mathis:"Mathis",lea:"Léa",emma:"Emma",lucas:"Lucas",sarah:"Sarah",theo:"Théo"};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>{v=cl(v);return v*v*(3-2*v)};
const lerp=(a,b,v)=>a+(b-a)*v;
const hs=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const nz=(t,s)=>{const i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return lerp(hs(i+s*17.3),hs(i+1+s*17.3),u)*2-1};
const sdOf=id=>[...id].reduce((a,c)=>a+c.charCodeAt(0),0);

// ---------- Lip-sync : texte français -> visèmes chronométrés ----------
const VW={a:[.95,0,0,"A"],e:[.55,.5,0,"E"],i:[.32,.9,0,"I"],o:[.62,0,.9,"O"],u:[.38,0,1,"U"],y:[.3,.8,0,"I"]};
function mkVis(text,t0,t1){
 const s=text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,""),units=[];
 for(const c of s){let u=null;
  if("aeiouy".includes(c)){const v=VW[c];u={w:1,o:v[0],wd:v[1],r:v[2]}}
  else if("bpm".includes(c))u={w:.45,o:0,wd:0,r:0,press:1};
  else if("fv".includes(c))u={w:.45,o:.1,wd:.3,r:0,teeth:1};
  else if(/[a-z]/.test(c))u={w:.4,o:.2,wd:.2,r:0};
  else if(",.;:…?!".includes(c))u={w:(c===","||c===";"||c===":")?1.1:1.8,o:0,wd:0,r:0};
  else if(c===" ")u={w:.25,o:.04,wd:0,r:0};
  if(u)units.push(u)}
 const win=Math.max(.5,t1-t0),tot=units.reduce((a,u)=>a+u.w,0)||1;let tt=t0;
 units.forEach((u,i)=>{u.t0=tt;tt+=win*u.w/tot;u.t1=tt;u.v=.8+.35*hs(i*7.31+text.length)});
 return units;
}
const REST={o:0,wd:0,r:0};
function mouthSample(d,tt){
 const U=d.vis;if(tt<U[0].t0||tt>=U[U.length-1].t1)return REST;
 let lo=0,hi=U.length-1;while(lo<hi){const m=(lo+hi)>>1;if(U[m].t1<=tt)lo=m+1;else hi=m}
 const u=U[lo];return{o:u.o*u.v,wd:u.wd,r:u.r,press:u.press,teeth:u.teeth};
}
function lipAt(d,t){
 if(!d)return{o:0,wd:0,r:0};
 let o=0,wd=0,r=0,pr=0,te=0;
 for(const k of [.07,.035,0]){const m=mouthSample(d,t-k);o+=m.o/3;wd+=m.wd/3;r+=m.r/3;pr+=(m.press?1:0)/3;te+=(m.teeth?1:0)/3}
 return{o,wd,r,press:pr,teeth:te};
}

// ---------- Chronologie (script remis dans l'ordre, pauses pour le narrateur, le téléphone et le baiser) ----------
const L7=movieScenes[7].lines, i0=L7.findIndex(l=>l[1]==="Je veux juste être sûr.");
if(i0>=0&&L7[i0+1][1]==="Alors je te le confirme."){const [,ok]=L7.splice(i0,2);const j=L7.findIndex(l=>l[1]==="Je veux juste être sûr.");L7.splice(j+1,0,ok)}
const PAUSES=[[0,"Coucou",3.4],[1,"En fait… J'avais",2.2],[3,"Salut Léa",3.4],[6,"Il faut que je te dise",2.2],[7,"Alors on pourra",1.0]];
const D=[],R=[];let T=3.4,KISS=0,PH0=0;const PHD=6.2,KD=5.6,TITLE=3.4;
movieScenes.forEach((s,si)=>{
 const start=T;T+=TITLE;
 s.lines.forEach(([who,text,mood],i)=>{
  if(si===0&&text.startsWith("ATTENDS")){PH0=T;T+=PHD}
  if(text.startsWith("C'était… vraiment")){KISS=T;T+=KD}
  for(const [ps,pt,sec] of PAUSES)if(si===ps&&text.startsWith(pt))T+=sec;
  const dur=Math.max(2.3,Math.min(8,text.length/13.5+.9));
  const d={si,i,who,text,mood,start:T,end:T+dur};d.vis=mkVis(text,T+.12,T+dur-.3);D.push(d);T+=dur+.5;
 });
 T+=1.8;R.push({scene:si,start,end:T,title:s.title,place:s.place});
});
window.SCENE_RANGES=R;window.MOVIE_DURATION=T+3;
const at=(si,txt)=>(D.find(d=>d.si===si&&d.text.startsWith(txt))||{start:1e9}).start;
const endOf=(si,txt)=>(D.find(d=>d.si===si&&d.text.startsWith(txt))||{end:1e9}).end;
const M={phone:PH0,ph1:PH0+PHD,lea:at(0,"Coucou"),lucas:at(3,"Salut Léa"),regarde:at(0,"Regarde-les"),comme:at(2,"Comme ça"),oui:at(2,"Oui…"),stopW:at(2,"Comme ça")-.6,goW:at(2,"Ça me plaît")-.2,
 hugo3:at(3,"Tout va bien"),grab:at(3,"Oui, mon"),lucasGo:at(3,"Bon… Je vous"),hug:at(5,"Viens là")+.6,sit:at(6,"Autant"),hug2:at(6,"Je t'aime aussi")+.3};
const sceneEnd=si=>R[si].end;

// ---------- Outils de dessin ----------
function fill(c,line=7){X.fillStyle=c;X.fill();if(line){X.lineWidth=line;X.strokeStyle=INK;X.stroke()}}
function oval(x,y,a,b,c,line=7,rot=0){X.beginPath();X.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),rot,0,TAU);fill(c,line)}
function box(x,y,w,h,r,c,line=5){X.beginPath();X.roundRect(x,y,w,h,r);fill(c,line)}
function seg(pts,w,c){X.beginPath();X.moveTo(...pts[0]);if(pts.length===3)X.quadraticCurveTo(...pts[1],...pts[2]);else X.lineTo(...pts[1]);X.lineCap="round";X.lineJoin="round";X.lineWidth=w;X.strokeStyle=c;X.stroke()}
function poly(pts,w,c){X.beginPath();X.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)X.lineTo(...pts[i]);X.lineCap="round";X.lineJoin="round";X.lineWidth=w;X.strokeStyle=c;X.stroke()}
function limb(pts,w,c){seg(pts,w+14,INK);seg(pts,w,c)}
function arm(pts,w,c){poly(pts,w+14,INK);poly(pts,w,c)}
function heart(x,y,s,c=PINK){X.beginPath();X.moveTo(x,y+s*.8);X.bezierCurveTo(x-s*1.6,y-s*.2,x-s*.7,y-s*1.3,x,y-s*.4);X.bezierCurveTo(x+s*.7,y-s*1.3,x+s*1.6,y-s*.2,x,y+s*.8);fill(c,0)}
function text(str,x,y,size,c="#fff",out=10){X.font=`800 ${size}px Poppins, "DejaVu Sans", sans-serif`;X.textAlign="center";X.lineJoin="round";if(out){X.lineWidth=out;X.strokeStyle=INK;X.strokeText(str,x,y)}X.fillStyle=c;X.fillText(str,x,y)}

// ---------- Expressions (paramètres continus, fondus entre humeurs) ----------
const MOODS={
 neutral:{sm:.1},happy:{sm:.8,hp:.9,bl:.2,br:.2,op:.2},laugh:{sm:1,hp:1,bl:.4,br:.4,op:.75},
 shy:{sm:.3,bl:.3,br:.1,tl:.5,tr:.5,bu:.9},sly:{sm:.55,bl:.7,br:-.3,eo:.78},tired:{sm:-.1,eo:.55,bl:-.3,br:-.3},
 skeptic:{sm:-.15,eo:.72,bl:.8,br:-.2},worry:{sm:-.3,tl:1,tr:1,bl:.4,br:.4},sad:{sm:-.6,tl:1.3,tr:1.3,tear:1,bl:.2,br:.2},
 shock:{sh:.35,bl:1,br:1,op:.8,ro:1},panic:{sm:-.2,sh:.3,bl:1,br:1,tl:.8,tr:.8,op:.6,sweat:1},
 curious:{sm:.2,bl:.9,br:.1},love:{sm:.8,hp:.4,bu:1,bl:.3,br:.3,lv:1}
};
const KEYS=["sm","bl","br","tl","tr","hp","eo","sh","op","ro","bu","tear","sweat","lv"];
function moodVec(m){const b=MOODS[m]||MOODS.neutral,v={};for(const k of KEYS)v[k]=b[k]!==undefined?b[k]:(k==="eo"?1:0);return v}
function mixVec(a,b,u){const v={};for(const k of KEYS)v[k]=lerp(a[k],b[k],u);return v}
const REACT={laugh:"happy",panic:"worry",sad:"worry",worry:"worry",happy:"happy"};
const BASE=["neutral","neutral","neutral","neutral","happy","neutral","neutral","neutral"];
const MEV={};
function moodEvents(si,id){
 const key=si+id;if(MEV[key])return MEV[key];
 const ev=[[-1e9,BASE[si]]],own=D.filter(d=>d.si===si&&d.who===id);
 D.filter(d=>d.si===si).forEach(d=>{
  if(d.who===id){let m=d.mood;if(si===6&&d.text.startsWith("Je t'aime"))m="love";ev.push([d.start,m]);
   const nx=own.find(q=>q.start>d.start);if(!nx||nx.start>d.end+6)ev.push([d.end+6,BASE[si]])}
  else{const r=REACT[d.mood];if(r)ev.push([d.start+.35+.25*hs(d.i*5+sdOf(id)),r])}
 });
 ev.sort((a,b)=>a[0]-b[0]);
 return MEV[key]=ev;
}
function moodAt(si,id,t){
 const ev=moodEvents(si,id);let k=0;while(k+1<ev.length&&ev[k+1][0]<=t)k++;
 const cur=moodVec(ev[k][1]);if(k===0)return cur;
 return mixVec(moodVec(ev[k-1][1]),cur,ease((t-ev[k][0])/.3));
}

// ---------- Clignements irréguliers par personnage ----------
const BL={};
function blinkAmt(id,t){
 if(!BL[id]){const sd=sdOf(id),ev=[];let tt=1+hs(sd)*2,k=0;while(tt<900){ev.push(tt);if(hs(sd+k*3.3)<.2)ev.push(tt+.27);tt+=1.8+hs(sd+k*1.7+9)*4.2;k++}BL[id]=ev}
 const ev=BL[id];let lo=0,hi=ev.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(ev[m]<=t)lo=m;else hi=m-1}
 const u=t-ev[lo];return(u>=0&&u<.16)?Math.sin(u/.16*Math.PI):0;
}

// ---------- Gestes variés (pas de main levée en boucle) ----------
const GEST={neutral:["explain","chest","none","chin","none"],happy:["explain","open","wave","none","none"],laugh:["belly","cover","none"],
 shy:["scratch","together","none","chest","none"],sly:["chin","point","none","shrug"],tired:["none","scratch","none","none"],skeptic:["shrug","chin","none"],
 worry:["chest","together","none","none"],sad:["none","chest","cover","none"],shock:["up","cover","up"],panic:["up","wave","up"],curious:["chin","explain","point","none"],love:["chest","together","none"]};
function gestOf(d){
 const h=hs(d.si*31+d.i*7.7),list=GEST[d.mood]||GEST.neutral;
 const g=list[Math.floor(hs(d.si*13+d.i*3.1)*list.length)];
 if(g==="none")return null;
 if(h>.72&&d.mood!=="shock"&&d.mood!=="panic")return null;
 const dur=Math.min(d.end-d.start-.4,1.2+hs(d.i*2.3+d.si)*1.2);
 return{type:g,side:hs(d.i*9.1+d.si)<.5?1:-1,t0:d.start+.25+hs(d.i*4.4)*.6,dur:Math.max(.8,dur)};
}
const GCACHE=new Map();
function gestFor(d){if(!GCACHE.has(d))GCACHE.set(d,gestOf(d));return GCACHE.get(d)}
function gestHands(g,t,tw){
 const p=(t-g.t0)/g.dur;if(p<=0||p>=1)return null;
 const env=ease(Math.min(p/.3,(1-p)/.3,1)),s=g.side,H={},w=Math.sin(t*5.5);
 const T={explain:[[s*160,-205-10*w]],open:[[s*172,-172+6*w]],point:[[s*128,-345]],chest:[[s*30,-185]],chin:[[s*22,-248]],
  scratch:[[s*92,-468+7*Math.sin(t*11)]],wave:[[s*150+14*Math.sin(t*9),-345]],cover:[[s*8,-285]]}[g.type];
 if(T)H[s]=[T[0][0],T[0][1],env];
 else{const B={shrug:[150,-162],up:[138,-345],belly:[32,-150],together:[22,-152]}[g.type];if(B)for(const q of [-1,1])H[q]=[q*B[0],B[1],env]}
 return{H,env,shrug:g.type==="shrug"?env:0};
}

// ---------- Personnage (origine aux pieds) ----------
const L1=66,L2=70;
function ik(sh,tg,sd){
 const dx=tg[0]-sh[0],dy=tg[1]-sh[1],dist=Math.hypot(dx,dy)||1e-3,d=Math.min(dist,L1+L2-.5),ux=dx/dist,uy=dy/dist;
 const a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(L1*L1-a*a,0));
 let px=sd*.5,py=.87;const dp=px*ux+py*uy;px-=ux*dp;py-=uy*dp;const pm=Math.hypot(px,py)||1,k=Math.min(1,pm/.3);
 const nx=px/pm*k,ny=py/pm*k;
 return{sh,el:[sh[0]+ux*a+nx*h,sh[1]+uy*a+ny*h],h:[sh[0]+ux*d,sh[1]+uy*d],clamped:dist>L1+L2};
}
function getArms(o,tw,tx,bob){
 const out={},walk=o.walk||0,ph=o.ph||0;
 for(const sd of [-1,1]){
  const sh=[tx+sd*70*tw,-208+bob*.4-(o.shr||0)];
  let tg=o.hand&&o.hand[sd];
  if(!tg){const sw=Math.sin(ph+(sd>0?Math.PI:0))*walk;tg=[tx+sd*(112*tw+4-Math.abs(sw)*6),-92-sw*20+bob*.3]}
  out[sd]=ik(sh,tg,sd);
 }
 return out;
}
function drawArm(a,w,col){arm([a.sh,a.el,a.h],w,col);oval(a.h[0],a.h[1],23,23,HEAD,6)}
function drawPhone(h){X.save();X.translate(h[0]-6,h[1]-26);X.rotate(-.18);box(-27,-42,54,92,10,"#23202e",5);box(-20,-34,40,72,5,"#aee3ff",0);X.restore();oval(h[0]+9,h[1]+2,11,15,HEAD,5,-.5)}

function eyes(o,P,dir,cl_,bk){
 const lidOpen=P.eo;
 for(const s of [-1,1]){
  const far=(s*dir<0)?Math.abs(dir):0,es=1-.07*far;
  const x=dir*34+s*52*(1-.3*Math.abs(dir)),y=-348+(P.hp>.5?0:0);
  const shut=Math.max(cl_,bk),hp=cl(P.hp),lv=cl(P.lv);
  const wOpen=(shut<.85?1:0)*(1-hp)*(1-lv),sq=1-shut*1.1;
  if(wOpen>.01){
   X.globalAlpha=wOpen;
   const sc=1+P.sh,rx=27*es*sc,ry=Math.max(2,33*sc*Math.max(.06,sq));
   oval(x,y,rx,ry,"#fff",0);
   X.save();X.beginPath();X.ellipse(x,y,rx,ry,0,0,TAU);X.clip();
   if(lidOpen<1){X.fillStyle=HEAD;X.fillRect(x-rx-2,y-ry-2,rx*2+4,(1-lidOpen)*ry*2+2)}
   const pr=(P.sh>.2?8:11)*es,px=x+o.gx*9*es+dir*3,py=y+o.gy*11+(1-lidOpen)*ry*.4;
   oval(px,py,pr,pr*1.25,HEAD,0);oval(px+pr*.35,py-pr*.45,3.2,3.2,"#fff",0);
   X.restore();X.globalAlpha=1;
  }
  if(hp>.01&&shut<.99){X.globalAlpha=hp*(1-shut)*(1-lv);seg([[x-28*es,y+10],[x,y-24],[x+28*es,y+10]],13,"#fff");X.globalAlpha=1}
  if(shut>.7){X.globalAlpha=cl((shut-.7)/.2);seg([[x-26*es,y-4],[x,y+14],[x+26*es,y-4]],11,"#fff");X.globalAlpha=1}
  if(lv>.01&&shut<.99){X.globalAlpha=lv*(1-shut);heart(x,y,27*es);X.globalAlpha=1}
  // sourcils
  const raise=(s<0?P.bl:P.br)*17,tilt=(s<0?P.tl:P.tr)*14;
  if(Math.abs(raise)+Math.abs(tilt)>.5||P.sm<-.2||true){
   const by=y-58-raise-(1-lidOpen)*10,inner=x-s*24*es,outer=x+s*26*es;
   seg([[inner,by-tilt*.7],[outer,by+tilt*.3]],9,"#fff");
  }
 }
}
function mouth(o,P,dir,V,kiss){
 const mx=dir*(34+kiss*86),my=-284-kiss*30,sm=P.sm;
 let open=Math.max(V.o,P.op*(P.ro?1:(.7+.3*Math.sin(o.t*13))))*(1-(V.press||0)*.9);
 if(o.laugh)open=Math.max(open,.45+.35*Math.abs(Math.sin(o.t*10)));
 const wd=26+V.wd*18-V.r*10+(sm>0?sm*8:0)-kiss*14;
 X.save();X.translate(mx,my);
 if(kiss>.35){X.globalAlpha=cl((kiss-.35)/.4);oval(0,0,15,11,"#ff7da3",5,0);X.globalAlpha=1;X.restore();return}
 const cy=-sm*3,corner=-sm*13;
 if(open<.1&&!P.ro){
  const sagging=(V.teeth?1:0);
  seg([[-wd,cy+corner],[0,cy+sm*14+(V.press?4:0)+3],[wd,cy+corner]],7,"#fff");
  if(sagging){X.fillStyle="#fff";X.fillRect(-14,cy+3,28,5)}
 }else{
  const r=P.ro?cl(open,.5,1):0,ow=wd*(1-r*.45),oh=open*46+r*8;
  X.beginPath();X.moveTo(-ow,cy+corner);
  X.quadraticCurveTo(0,cy-4+(r?-oh*.2:0),ow,cy+corner);
  X.quadraticCurveTo(0,cy+oh*1.55+sm*6,-ow,cy+corner);X.closePath();
  X.fillStyle="#d9466f";X.fill();
  X.save();X.clip();
  if(V.wd>.4||sm>.5){X.fillStyle="#fff";X.fillRect(-ow,cy+corner-3,ow*2,9)}
  oval(0,cy+oh*1.1,ow*.5,oh*.35,"#ff8fb1",0);X.restore();
  X.beginPath();X.moveTo(-ow,cy+corner);X.quadraticCurveTo(0,cy-4+(r?-oh*.2:0),ow,cy+corner);X.quadraticCurveTo(0,cy+oh*1.55+sm*6,-ow,cy+corner);X.closePath();
  X.lineWidth=6;X.strokeStyle="#fff";X.lineJoin="round";X.stroke();
 }
 X.restore();
}
function hairFront(k,dir,hide){
 X.save();X.translate(dir*12,0);
 X.beginPath();X.moveTo(-142,-365);X.bezierCurveTo(-165,-535,165,-535,142,-365);X.quadraticCurveTo(105,-440,45,-432);X.lineTo(25,-405);X.quadraticCurveTo(-40,-455,-100,-430);X.quadraticCurveTo(-130,-405,-142,-365);X.closePath();fill(k.hair);
 if(k.cut==="long"){for(const s of [-1,1]){if(hide&&s*dir>0)continue;limb([[s*122,-420],[s*170,-330],[s*125,-240]],26,k.hair)}box(58,-462,56,19,9,PINK,5)}
 if(k.cut==="bun"){oval(0,-515,55,45,k.hair);box(-35,-483,70,18,9,PINK,5)}
 if(k.cut==="spike"){X.beginPath();X.moveTo(-70,-468);X.lineTo(-55,-535);X.lineTo(-10,-488);X.lineTo(40,-545);X.lineTo(65,-468);fill(k.hair)}
 if(k.cut==="beanie"){X.beginPath();X.ellipse(0,-440,128,100,0,Math.PI,TAU);X.closePath();fill("#f08a32");box(-134,-460,268,38,18,"#ffab4d",7);oval(0,-548,28,28,"#fff")}
 X.restore();
}
function drawHead(id,o,P,bob){
 const k=LOOK[id],dir=o.dir||0,kiss=o.kiss||0;
 const bk=blinkAmt(id,o.t),cl_=o.closed||0;
 X.save();
 X.translate((o.hdx||0)+(o.lean||0)*.6,bob+(o.hdy||0));
 X.translate(0,-235);X.rotate((o.tilt||0));X.translate(0,235);
 oval(0,-355,142,132,HEAD,8);
 const g=X.createRadialGradient(-50,-430,5,-50,-430,110);g.addColorStop(0,"rgba(150,140,220,.35)");g.addColorStop(1,"rgba(150,140,220,0)");oval(0,-355,138,128,g,0);
 hairFront(k,dir,Math.abs(dir)>.6&&(o.hug>.3||o.kiss>.3));
 eyes(o,P,dir,cl_,bk);
 // joues
 if(P.bu>.02){X.globalAlpha=.75*cl(P.bu);for(const s of [-1,1])oval(dir*30+s*(88-Math.abs(dir)*12),-300,24,13,PINK,0);X.globalAlpha=1}
 if(P.tear>.1){oval(dir*30-58,-292+((o.t*30)%40)*.2,11,18,"#8fd4ff",0)}
 if(P.sweat>.1)oval(122,-390+Math.sin(o.t*2)*4,12,20,"#8fd4ff",4);
 mouth(o,P,dir,o.V||REST,kiss);
 X.restore();
}
function drawLegs(o,tw,tx){
 const walk=o.walk||0,ph=o.ph||0,u=cl(o.sit||0);
 for(const s of [-1,1]){
  const p=ph+(s>0?0:Math.PI),sw=Math.sin(p)*walk*(1-u),lift=Math.max(0,Math.cos(p))*16*walk*(1-u);
  const hip=[lerp(tx*.5+s*38*tw,tx+s*35*tw,u),lerp(-95,-85,u)];
  const foot=[lerp(tx*.5+s*38*tw+sw*40,tx+s*70*tw,u),lerp(-14-lift,-8,u)];
  const mid=[lerp((hip[0]+foot[0])/2+sw*5,tx+s*75*tw,u),lerp((hip[1]+foot[1])/2,-50,u)];
  limb([hip,mid,foot],lerp(42,40,u),"#3b3652");
  oval(lerp(tx*.5+s*46*tw+sw*40,tx+s*78*tw,u),lerp(-4-lift,0,u),lerp(40,42,u),20,"#fff");
 }
}
function drawPerson(id,o,pass){
 pass=pass||"all";
 const k=LOOK[id],t=o.t,s=o.s,dir=o.dir||0,turn=o.turn!==undefined?o.turn:dir*.5,tw=1-.38*Math.abs(turn),tx=turn*10+(o.lean||0)+Math.sin(o.ph||0)*4*(o.walk||0);
 const walk=o.walk||0,ph=o.ph||0;
 const bob=Math.sin(t*1.9+sdOf(id))*2.2+(walk?Math.abs(Math.sin(ph))*-7*walk:0)+(o.shake?Math.sin(t*22)*o.shake*5:0);
 const arms=getArms(o,tw,tx,bob),far=o.farSide||0;
 const back=pass==="all"||pass==="back",body=pass==="all"||pass==="body",armsP=pass==="all"||pass==="arms",headP=pass==="all"||pass==="head";
 X.save();X.translate(o.x,o.y);X.scale(s,s);
 if(back){X.globalAlpha=.18;oval(0,4,120,18,"#000",0);X.globalAlpha=1}
 if(pass==="back"||pass==="all"){
  if(k.cut==="long"){X.save();X.translate(tx*.6+(o.hdx||0)*.5,bob*.5);X.beginPath();X.moveTo(-90,-490);X.bezierCurveTo(-225,-430,-150,-270,-180,-175);X.quadraticCurveTo(-110,-150,-90,-240);X.lineTo(90,-240);X.quadraticCurveTo(110,-150,180,-175);X.bezierCurveTo(150,-270,225,-430,90,-490);X.closePath();fill(k.hair);X.restore()}
 }
 if(pass==="back"&&far)drawArm(arms[far],40,k.top);
 if(body){
  drawLegs(o,tw,tx);
  X.save();X.translate(0,bob*.4);
  box(tx-82*tw,-240,164*tw,160,48,k.top,8);box(tx-52*tw,-150,104*tw,50,18,k.top,6);
  oval(tx,-227,70*tw,23,k.top);for(const q of [-1,1])seg([[tx+q*18*tw,-210],[tx+q*22*tw,-165]],7,"#fff");
  X.restore();
 }
 if(armsP){
  for(const sd of [-1,1]){if(pass==="arms"&&sd===far)continue;drawArm(arms[sd],40,k.top)}
  if(o.phone>.2)drawPhone(arms[1].h);
 }
 if(headP)drawHead(id,o,o.P,bob*.6);
 X.restore();
}

// ---------- Décors ----------
const CACHE={};
function paint(kind,off){
 const sky={school:["#8ccbf2","#ffe9cf"],courtyard:["#96d3f5","#fff0d8"],hallway:["#f6c894","#efab70"],lockers:["#f6c894","#efab70"],home:["#35315f","#5a4478"],night:["#141a42","#3d3268"],park:["#9bd5f7","#e8f6e2"]}[kind];
 const g=X.createLinearGradient(0,0,0,1080);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);X.fillStyle=g;X.fillRect(0,0,1920,1080);
 const floor=(c,y=780)=>{X.fillStyle=c;X.fillRect(0,y,1920,1080-y)};
 const cloud=(x,y)=>{for(const [a,b,r] of [[0,0,55],[65,-25,70],[135,0,52]])oval(x+a,y+b,r,r*.75,"#fff",0)};
 const tree=x=>{box(x-24,470,48,330,14,"#8b5c41");oval(x,400,165,155,"#62b27a");oval(x-70,460,95,85,"#74c189",0)};
 if(kind==="park"||kind==="courtyard"||kind==="school"){cloud(250,170);cloud(1350,110)}
 if(kind==="school"){box(260,200,1400,600,12,"#e9b98f");box(230,170,1460,60,10,"#c0604d");for(let x=340;x<1550;x+=200)for(const y of [300,500])if(y===300||x<800||x>1000)box(x,y,120,140,10,"#bfe5f5");box(860,550,200,250,8,"#6b4a58");box(780,255,360,70,12,"#4f6fe0");text("LYCÉE",960,305,42,"#fff",0);floor("#c9bdb4")}
 if(kind==="courtyard"){box(0,420,1920,360,0,"#e7c3a1");for(let x=60;x<1900;x+=250)box(x,480,130,170,10,"#bfe5f5");floor("#cbbfb4");tree(130);tree(1800)}
 if(kind==="park"){floor("#a9d27e");tree(160);tree(430);tree(1500);tree(1790);X.beginPath();X.moveTo(860,780);X.lineTo(1060,780);X.lineTo(1400,1080);X.lineTo(520,1080);fill("#e8d3a8",0)}
 if(kind==="hallway"||kind==="lockers")hall(off||0,kind==="lockers");
 if(kind==="home"){for(let x=40;x<1920;x+=110)seg([[x,0],[x,780]],4,"rgba(255,255,255,.05)");box(1250,120,420,400,12,"#1c2658",14);oval(1550,220,42,42,"#fff3c4",0);seg([[1460,125],[1460,515]],10,INK);for(const x of [1190,1665])box(x,100,75,480,35,"#8a6bd1");for(const [x,c] of [[260,"#f0a070"],[520,"#7ac0e0"]])box(x,200,180,130,8,c,10);floor("#4a3560");box(220,540,1480,300,70,"#7a5cb8",8);box(160,660,160,220,50,"#6a4ea6");box(1600,660,160,220,50,"#6a4ea6")}
 if(kind==="night"){for(let i=0;i<70;i++)oval((i*337)%1920,(i*149)%500,3,3,"#fff4d0",0);oval(330,190,70,70,"#fff1c0",0);box(1080,330,620,470,8,"#6d4a72");X.beginPath();X.moveTo(1040,340);X.lineTo(1390,110);X.lineTo(1740,340);fill("#4a2f55");box(1310,560,160,240,8,"#3b2745");for(const x of [1140,1540])box(x,450,110,120,8,"#ffd27a");box(590,330,18,460,6,"#2a2442");oval(600,320,42,30,"#ffe29a");floor("#2b2848")}
}

// ---------- Couloir long et varié (aucune répétition visible) ----------
function hall(off,only){
 const W=200,c0=Math.floor(off/W)-1,c1=c0+Math.ceil(1920/W)+2;
 X.fillStyle="#f3cfa8";X.fillRect(0,0,1920,780);
 X.fillStyle="#e5b98c";X.fillRect(0,700,1920,80);
 for(let c=Math.floor((off-60)/380)-1;c<Math.ceil((off+1980)/380);c++){const x=c*380+hs(c*2.7)*120-off;box(x,50,170,24,10,"#fffbe8",3)}
 for(let c=c0;c<=c1;c++){
  const x=c*W-off,r=only?0:hs(c*3.17+1.3),ty=r<.45?0:r<.62?1:r<.74?2:r<.86?3:r<.94?4:5;
  if(ty===0){const cols=["#5b7fd6","#6f91e0","#4f9bb0","#7a6fd0"],c0_=cols[Math.floor(hs(c*1.9)*4)];
   for(let i=0;i<3;i++){const lx=x+4+i*66;box(lx,260,62,520,8,i%2?cols[(Math.floor(hs(c*1.9)*4)+1)%4]:c0_,5);for(const y of [310,338,366])seg([[lx+14,y],[lx+48,y]],6,INK);oval(lx+50,520,6,6,"#ffd56a",3);box(lx+10,640,42,10,4,"rgba(0,0,0,.12)",0)}}
  else if(ty===1){const cc=["#c9915f","#8a6bd1","#5fae8a"][Math.floor(hs(c*5.3)*3)];box(x+36,300,128,480,10,cc,6);box(x+62,340,76,100,8,"#bfe5f5",5);oval(x+148,560,7,7,"#ffd56a",3);box(x+78,300-36,44,30,6,"#fff",4);text(String(1+Math.floor(hs(c*7.1)*9)),x+100,300-12,24,INK,0)}
  else if(ty===2){box(x+18,320,164,300,8,"#d9b27c",6);for(let i=0;i<6;i++){const px=x+34+(i%3)*50,py=342+Math.floor(i/3)*130;box(px,py,38,110,3,["#fff","#ffd1e2","#bfe5f5","#fff3a8"][Math.floor(hs(c*9+i)*4)],3)}}
  else if(ty===3){box(x+20,270,160,300,12,"#bfe5f5",7);seg([[x+100,270],[x+100,570]],7,INK);seg([[x+20,420],[x+180,420]],7,INK);box(x+14,570,172,16,6,"#d9b27c",5)}
  else if(ty===4){box(x+30,640,140,50,10,"#a9703f",6);box(x+40,690,16,90,4,"#7c503c",4);box(x+144,690,16,90,4,"#7c503c",4);oval(x+100,560,34,70,"#62b27a",5);box(x+82,610,36,50,8,"#c0604d",5)}
  else{oval(x+100,330,46,46,"#fff",6);seg([[x+100,330],[x+100,300]],5,INK);seg([[x+100,330],[x+122,336]],5,INK);box(x+30,560,34,120,8,"#d4524d",5)}
 }
 const fo=((off%150)+150)%150;X.fillStyle="#b9adb8";X.fillRect(0,780,1920,300);
 for(let x=-fo;x<2100;x+=150)seg([[x,780],[x-70,1080]],3,"rgba(0,0,0,.09)");
 for(const y of [840,920,1010])seg([[0,y],[1920,y]],3,"rgba(0,0,0,.07)");
}
function background(kind,blur){
 const key=kind+blur;
 if(!CACHE[key]){const c=document.createElement('canvas');c.width=1920;c.height=1080;
  if(blur){const sharp=background(kind,0),b=c.getContext('2d');b.filter="blur(11px)";b.drawImage(sharp,-30,-18,1980,1116)}
  else{X=c.getContext('2d');paint(kind,0);X=C}
  CACHE[key]=c}
 return CACHE[key];
}
function drawBG(kind,scroll,si){if(kind==="hallway"){X=C;paint(si===3?"lockers":"hallway",scroll)}else X.drawImage(background(kind,0),0,0)}

// ---------- Mise en scène ----------
// o[id] : x,y,s (échelle), hand{-1,1}, sit, lean, dir..., calculé puis complété par finish()
const PAIRS={5:["hugo","lea"],6:["hugo","lea"],7:["hugo","lea"]};
function scroll(si,t){
 if(si!==2)return 0;
 const r=R[2],v=150,t0=r.start;let S=0;
 const stopA=M.stopW,stopB=M.stopW+.9,goA=M.goW,goB=M.goW+1.2,v2=105;
 const seg1=Math.max(0,Math.min(t,stopB)-t0);                 // phase 1 : marche + décélération
 const dec=Math.min(1,Math.max(0,(t-stopA)/.9));
 // vitesse(t)=v*(1-ease(dec)) jusqu'à stopB : intégrale numérique grossière mais déterministe
 const N=Math.floor(seg1/.05);for(let i=0;i<N;i++){const tt=t0+i*.05+.025;S+=v*(1-ease((tt-stopA)/.9))*.05}
 S+=v*(1-ease((t0+N*.05+(seg1-N*.05)/2-stopA)/.9))*(seg1-N*.05);
 if(t>goA){const e=Math.min(t,goB+400)-goA,N2=Math.floor(e/.05);for(let i=0;i<N2;i++){const tt=goA+i*.05+.025;S+=v2*ease((tt-goA)/1.2)*.05}S+=v2*ease((goA+N2*.05+(e-N2*.05)/2-goA)/1.2)*(e-N2*.05)}
 return S;
}
function layout(si,t){
 const s=movieScenes[si],o={};
 const big=s.cast.length>4,sc=big?.82:1.05;
 const xs4=[{hugo:760,mathis:420,lea:1150,emma:1520},{hugo:770,lea:1110,lucas:1580,sarah:400}][si===0?0:1];
 s.cast.forEach((id,i)=>{
  let x=s.cast.length===2?[790,1130][i]:s.cast.length===4?xs4[id]:240+i*288;
  o[id]={id,t,x,y:930,s:sc,hand:{},P:null}});
 const h=o.hugo,l=o.lea;
 if(si===0){
  const a=ease((t-M.lea+3.4)/3.0);
  l.x=2150-1000*a;o.emma.x=2400-880*a;
  h.phone=1-ease((t-at(0,"MAIS REGARDE")-.5)/.7);
  h.phoneHold=h.phone;
  // Mathis se rapproche pour voir
  o.mathis.x=420+70*ease((t-M.ph1)/1.4);
  const wh=ease((t-(M.regarde-2.2))/2.2);  // Mathis et Emma s'écartent pour chuchoter, un peu derrière
  o.mathis.x=lerp(o.mathis.x,1560,wh);o.emma.x=lerp(o.emma.x,1750,wh);
  for(const q of [o.mathis,o.emma]){q.y=lerp(930,880,wh);q.s=lerp(1.05,.9,wh)}
 }
 if(si===1||si===6||si===7){for(const id in o)o[id].sit=1}
 if(si===1){
  const bah=at(1,"Bah oui, viens"),tS1=bah+1.4,tU=at(1,"Je sais, c'est bizarre")+1.0,att=at(1,"Non, attends"),tR=at(1,"Je veux bien")+.8;
  const t0=D.find(d=>d.si===1).start-.3,tP=at(1,"Je peux");
  let x=lerp(1950,1270,ease((t-t0)/Math.max(2,tP-t0-.2)));
  x=lerp(x,1130,ease((t-(bah+.5))/1.0));
  x+=230*ease((t-(tU+.6))/1.5)-230*ease((t-(att+.2))/1.6);
  l.x=x;l.sit=cl(ease((t-tS1)/.8)-ease((t-tU)/.8)+ease((t-tR)/.8));
  const env=ease((t-att)/.4)*ease((att+2.6-t)/.7);
  if(env>0)h.hand[1]=[lerp(112,175,env),lerp(-92,-195,env)];
 }
 if(si===2){
  const clasp=ease((t-M.oui)/1.1),offer=ease((t-M.comme)/.9);
  h.x=790;l.x=1090;
  if(offer>0){
   const mid=(h.x+l.x)/2+(h.s? -0:0);
   const hy=-130-(1-clasp)*30;
   h.hand[1]=[lerp(110,(l.x-h.x)/h.s*.5,Math.max(offer*.6,clasp)),lerp(-92,hy,offer)];
   l.hand[-1]=[lerp(-110,-(l.x-h.x)/l.s*.5,clasp),lerp(-92,-130,clasp)];
   h.clasp=clasp;
  }
 }
 if(si===3){
  const ar=ease((t-(M.hugo3-3))/2.6);
  h.x=-300+1070*ar;
  const go=ease((t-M.grab+.2)/1.0);
  l.x=1110-50*go;
  const lg=ease((t-M.lucasGo-.8)/3.2),arr=ease((t-(M.lucas-3.3))/3.0),st=ease((t-at(3,"Tu sais, j'ai"))/1.0);
  o.lucas.x=lerp(2400,1560,arr)-110*st+960*lg;
  if(go>0){const cl2=ease((t-M.grab)/.9);const gap=(l.x-h.x)/h.s;h.hand[1]=[lerp(110,gap*.5,cl2),lerp(-92,-128,cl2)];l.hand[-1]=[lerp(-110,-gap*.5,cl2),lerp(-92,-128,cl2)];h.clasp=cl2}
 }
 if(si===5||si===6){
  const t0=si===5?M.hug:M.hug2,a=ease((t-t0)/1.7);
  if(si===6){h.x=830;l.x=1100}
  const cx=(h.x+l.x)/2;
  if(a>0){
   h.x=lerp(h.x,cx-62,a);l.x=lerp(l.x,cx+62,a);
   h.hug=l.hug=a;h.turn=a;l.turn=-a;h.farSide=-1;l.farSide=1;
  }
 }
 if(si===7){
  h.x=830;l.x=1110;
  const a=ease((t-KISS)/1.9)*ease((KISS+KD-t)/1.3);   // approche puis retour
  h.kiss=l.kiss=a;
  h.x=lerp(h.x,858,a);l.x=lerp(l.x,1080,a);
  // mains jointes après le baiser
  const hold=ease((t-(KISS+KD-.2))/.9);
  if(hold>0){h.hand[1]=[110-60*hold,-118];l.hand[-1]=[-110+60*hold,-118];h.clasp=hold}
 }
 return o;
}

// regard / orientation : fondu entre les cibles de chaque réplique
function lineIndex(si,t){let k=-1;for(let i=0;i<D.length;i++){if(D[i].si===si&&D[i].start<=t)k=i;if(D[i].start>t)break}return k}
function targetOf(si,id,d,cast,prev){
 if(!d)return null;
 if(d.who!==id)return d.who in cast?d.who:null;
 if(prev&&prev.who!==id&&prev.si===d.si&&prev.who in cast)return prev.who;
 const ids=Object.keys(cast).filter(q=>q!==id);if(!ids.length)return null;
 ids.sort((a,b)=>Math.abs(cast[a].x-cast[id].x)-Math.abs(cast[b].x-cast[id].x));return ids[0];
}
function dirToward(cast,id,tg){if(!tg||!cast[tg])return 0;const dx=cast[tg].x-cast[id].x;return Math.abs(dx)<10?0:Math.sign(dx)}
function finish(si,t,cast){
 const k=lineIndex(si,t),d=k>=0?D[k]:null,pv=k>0&&D[k-1].si===si?D[k-1]:null,pp=k>1&&D[k-2].si===si?D[k-2]:null;
 const group=Object.keys(cast).length>2,mag=group?.55:.62;
 const ph0=Object.keys(cast);
 for(const id of ph0){
  const o=cast[id],sd=sdOf(id);
  // direction de la tête
  const cur=dirToward(cast,id,targetOf(si,id,d,cast,pv)),prv=dirToward(cast,id,targetOf(si,id,pv,cast,pp));
  let dir=lerp(prv,cur,ease((t-(d?d.start:0))/.45))*mag;
  if(o.hug)dir=lerp(dir,id==="hugo"?.35:-.8,o.hug);
  if(o.kiss)dir=lerp(dir,(id==="hugo"?1:-1)*1,ease(o.kiss*1.4));
  o.dir=dir;if(o.turn===undefined)o.turn=dir*.5;
  // humeur
  let P=moodAt(si,id,t);
  if(o.kiss>.05||(si===7&&t>KISS+KD-.2)){P=mixVec(P,moodVec("love"),Math.max(o.kiss||0,si===7&&t>KISS+KD-.2?.8:0));P.bu=1}
  if(o.hug)P=mixVec(P,moodVec(si===6?"love":"shy"),o.hug*.7);
  o.P=P;
  // paroles
  const speaking=d&&d.who===id&&t<d.end+.1;
  o.V=speaking?lipAt(d,t):REST;o.laugh=speaking&&d.mood==="laugh"&&t<d.end-.2?1:0;
  if(speaking&&d.mood==="laugh")o.shake=.8;
  else if(d&&d.mood==="laugh"&&P.hp>.4)o.shake=.4;
  // regard
  let gx=dir*1.0,gy=0;if(!dir)gx=0;
  const av=Math.max(0,nz(t*.45,sd)-.35)*2;
  gx=gx*(1-av*.8)+nz(t*1.1,sd+3)*.22;gy=nz(t*.8,sd+7)*.18;
  if(P.bu>.6)gy+=av*.9;
  if(speaking&&t-d.start<.7&&hs(d.i*3+sd)<.35){gx*=.3;gy=-.7}
  o.gx=gx;o.gy=gy;
  if(o.phoneHold>.02){o.hand[1]=[lerp(112,36,o.phoneHold),lerp(-92,-168,o.phoneHold)];o.hdy=10*o.phoneHold;o.dir=lerp(o.dir,0,o.phoneHold);o.gy=lerp(o.gy,.9,o.phoneHold);o.gx*=1-o.phoneHold}
  // gestes + mouvements de tête
  let tilt=nz(t*.5,sd+11)*.045,hdy=o.hdy||0,hx=0;
  if(speaking){
   tilt+=(hs(d.i*2.9+sd)-.5)*.18*ease((t-d.start)/.6);
   hdy-=(o.V.o||0)*5;
   const g=gestFor(d);if(g&&!o.hug&&!o.hand[g.side]&&!(o.hand[-g.side])&&!o.phoneHold){
    const r=gestHands(g,t,1);if(r){for(const q in r.H){const hq=r.H[q];o.hand[q]=[lerp(112*(q>0?1:-1),hq[0],hq[2]),lerp(-92,hq[1],hq[2])]}o.shr=r.shrug*14}}
  }else if(d&&!o.hug){ // écoute : petit hochement sur les phrases courtes et les questions
   const e=t-(d.start+.6+.3*hs(d.i+sd));
   if(d.text.endsWith("?")||d.text.length<22){if(e>0&&e<.8)hdy+=Math.sin(e/.8*Math.PI)*7*(hs(d.i*5+sd)<.6?1:0)}
  }
  if(P.eo<.7&&!speaking)hdy+=5;
  o.tilt=(o.tilt||0)+tilt;o.hdy=hdy;
  if(o.shake)o.raise=Math.abs(Math.sin(t*14))*o.shake*4;
 }
 // contacts : câlin
 for(const id of ph0){const o=cast[id];if(o.hug>0){
  const A=cast.hugo,B=cast.lea,me=o===A?A:B,ot=o===A?B:A,sd=o===A?1:-1,a=o.hug;
  const pat=Math.max(0,Math.sin((t-(si===5?M.hug:M.hug2))*1.1-2))*(Math.sin(t*5)*.5);
  const sw=Math.sin(t*.9)*3*a;
  o.lean=(o.lean||0)+sd*9*a;
  o.hdx=(sd>0?2:0)*a+sw;o.tilt=(o.tilt||0)*(1-a)+(sd>0?.1:-.05)*a;o.hdy=(o.hdy||0)*(1-a)+(sd>0?-10:4)*a;
  const tx=(ot.x-me.x)/me.s;
  o.hand[sd]=[lerp(112*sd,tx+sd*46,a),lerp(-92,-205+pat*6,a)];
  o.hand[-sd]=[lerp(-112*sd,tx*.9,a),lerp(-92,-165+pat*4,a)];
  const t0=si===5?M.hug:M.hug2;
  o.closed=ease((t-t0-1.4)/.5)*ease((t0+5.6-t)/.5)*.95;
  o.walk=a>0&&a<1?Math.min(1,Math.sin(a*Math.PI)*3):0;
 }}
 // contact main dans la main : serrement
 for(const id of ph0){const o=cast[id];if(o.clasp){o.lean=(o.lean||0)+(id==="hugo"?1:-1)*3*o.clasp;if(id==="lea"&&si!==7)o.tilt=(o.tilt||0)-.05*o.clasp}}
 // baiser : yeux fermés seulement au contact
 for(const id of ph0){const o=cast[id];if(o.kiss>0){
  const sd=id==="hugo"?1:-1;
  o.hdx=-sd*16*o.kiss;o.tilt=(o.tilt||0)*(1-o.kiss)+sd*.1*o.kiss;o.turn=sd*o.kiss;
  o.closed=ease((o.kiss-.8)/.2);o.V=REST;o.P=mixVec(o.P,moodVec("love"),o.kiss);
 }}
 return{d,k};
}
// marche : phase dérivée de la vitesse réelle (pas de glissement des pieds)
function walkState(si,t,cast){
 const dt=.03,a=layout(si,t-dt),b=layout(si,t+dt),S0=scroll(si,t-dt),S1=scroll(si,t+dt);
 for(const id in cast){const o=cast[id],A=44*o.s;
  const v=((b[id].x+S1)-(a[id].x+S0))/(2*dt);
  o.walk=Math.min(1,Math.abs(v)/50);o.ph=(o.x+scroll(si,t))/A;
  if(o.walk>.02&&!o.dirOverride)o.faceV=Math.sign(v)}
}

// ---------- Caméra continue ----------
function camera(si,t,cast,d,k){
 const base=[1.04,1.2,1.12,1.0,1.0,1.16,1.14,1.2][si];
 const focus=(dd)=>{
  const ids=Object.keys(cast).filter(i=>cast[i].x>0&&cast[i].x<1920),xs=ids.map(i=>cast[i].x);
  const mean=xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:960;
  let z=base,cx=mean;
  if(dd&&cast[dd.who]){cx=lerp(mean,cast[dd.who].x,.5);if(dd.mood==="shock"||dd.mood==="panic")z+=.12;else z+=.04}
  if(si===5&&cast.hugo.hug>0)z=lerp(z,1.34,cast.hugo.hug);
  if(si===6&&cast.hugo.hug>0)z=lerp(z,1.3,cast.hugo.hug);
  if(si===7)z=lerp(z,1.42,Math.max(cast.hugo.kiss||0,0));
  return{z,cx};
 };
 const cur=focus(d),prv=focus(k>0&&D[k-1].si===si?D[k-1]:null);
 const u=d?ease((t-d.start)/.9):1;
 let z=lerp(prv.z,cur.z,u),cx=lerp(prv.cx,cur.cx,u);
 if(si===7){cx=lerp(cx,(cast.hugo.x+cast.lea.x)/2,.7)}
 if(si===5||si===6){cx=lerp(cx,(cast.hugo.x+cast.lea.x)/2,.65*Math.max(cast.hugo.hug||0,0))}
 cx+=nz(t*.25,si)*9;
 const half=960/z;cx=cl(cx,half,1920-half);
 return{z,cx};
}

// ---------- Interface ----------
const PILLS=[[0,"L'heure ?","ALIBI : 0 %"],[1,"Est-ce que tu pourrais faire","FAUX COUPLE : 24 H"],[2,"T'as les mains","♥ TEMPÉRATURE ↑"],[3,"Oui, mon","MON CŒUR ?!"],[4,"Frérot","DISCOURS DÉTECTÉ"],[5,"J'aimerais","TEMPS : PAUSE"],[6,"Je suis amoureuse","LE SECRET"],[7,"Tu réfléchis","GÊNE ×100"]];
function pill(str,a){X.save();X.globalAlpha=a;X.font="800 40px Poppins, sans-serif";const w=X.measureText(str).width+80;box(960-w/2,80,w,78,39,HEAD,0);X.lineWidth=4;X.strokeStyle=PINK;X.stroke();text(str,960,134,40,"#fff",0);X.restore()}
const MSGS=[["Tu dors ?",0],["Pas encore, et toi ?",1],["Moi non plus 🙂",0],["On se voit demain ?",1]];
function phoneShot(u){
 box(700,70,520,940,56,HEAD,10);box(728,140,464,800,30,"#3b3470",0);
 oval(960,112,8,8,"#555",0);
 box(728,140,464,92,0,"#2f2a5c",0);oval(790,186,28,28,PINK,0);text("Léa",900,200,40,"#fff",0);
 let n=0;
 MSGS.forEach(([m,me],i)=>{
  const t0=.7+i*1.2,a=ease((u-t0)/.35);if(a<=0)return;
  const y=280+i*135;
  X.save();X.globalAlpha=a;X.translate(me?1150:770,y+40);X.scale(.85+.15*a,.85+.15*a);X.translate(me?-1150:-770,-(y+40));
  box(me?820:760,y,330,84,32,me?"#4f8fe8":PINK,0);text(m,me?985:925,y+55,27,"#fff",0);X.restore();n=i+1;
 });
 if(n<MSGS.length){const t0=.7+n*1.2-.6,a=ease((u-t0)/.2);if(a>0){X.save();X.globalAlpha=a;box(760,280+n*135,140,70,30,PINK,0);for(let j=0;j<3;j++)oval(800+j*30,315+n*135-Math.abs(Math.sin(u*6+j))*6,7,7,"#fff",0);X.restore()}}
 oval(820,935,38,28,HEAD,5);oval(1100,935,38,28,HEAD,5);
}
function subtitle(d){
 X.font='800 48px Poppins, "DejaVu Sans", sans-serif';
 const lines=[""];for(const w of d.text.split(" ")){const n=lines.length-1,test=(lines[n]+" "+w).trim();if(X.measureText(test).width>1400&&lines[n])lines.push(w);else lines[n]=test}
 lines.forEach((l,i)=>text(l,960,1035-(lines.length-1-i)*62,48));
 text(NAMES[d.who],960,1035-lines.length*62,30,"#ffb3cf",8);
}
function titleCard(s,local){
 const a=ease(local/.5)*ease((TITLE-.3-local)/.5);
 X.save();X.globalAlpha=Math.max(0,a);box(360,400,1200,240,40,"rgba(27,23,50,.92)",0);text(s.title,960,510,62,"#fff",0);text(s.place,960,590,36,"#ffb3cf",0);X.restore();
}

function drawActors(si,cast,t){
 const ids=Object.keys(cast),pair=PAIRS[si],contact=pair&&pair.every(i=>cast[i])&&((cast.hugo.hug||0)>.02||(cast.hugo.kiss||0)>.02);
 const rest=ids.filter(i=>!(contact&&pair.includes(i))).sort((a,b)=>cast[a].y-cast[b].y||cast[a].x-cast[b].x);
 for(const id of rest){const o=cast[id];if(o.x<-420||o.x>2340)continue;drawPerson(id,o,"all")}
 if(contact){
  const [A,B]=pair;
  for(const p of ["back","body","arms","head"]){for(const id of [A,B])drawPerson(id,cast[id],p)}
 }
}

function draw(t){
 X=C;X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;
 const r=R.find(r=>t>=r.start&&t<r.end);
 if(!r){
  const end=t>=R[R.length-1].end;X.drawImage(background(end?"park":"home",1),0,0);
  if(end){text("FIN",960,500,150,"#fff",16);text("Cette fois, plus besoin de faire semblant.",960,640,48)}
  else{text("ET SI TA CRUSH FAISAIT SEMBLANT",960,460,78,"#fff",14);text("D'ÊTRE TA COPINE PENDANT 24 H ?",960,570,78,PINK,14)}
  heart(960,760,55+Math.sin(t*5)*6);return;
 }
 const si=r.scene,s=movieScenes[si],local=t-r.start;
 // insert téléphone (plein écran, assez long pour lire)
 if(si===0&&t>=M.phone&&t<M.ph1){X.drawImage(background("school",1),0,0);phoneShot(t-M.phone);return}
 if(local<TITLE){
  X.drawImage(background(s.bg,1),0,0);titleCard(s,local);return;
 }
 const cast=layout(si,t);
 walkState(si,t,cast);
 const {d,k}=finish(si,t,cast);
 // direction de marche : tourner le corps dans le sens du déplacement
 for(const id in cast){const o=cast[id];if(o.walk>.3&&o.faceV&&!o.hug){o.dir=lerp(o.dir,o.faceV*.9,o.walk*(o.clasp?.5:1));o.turn=o.dir*.7;o.tilt=(o.tilt||0)+Math.sin(o.ph)*.035*o.walk;o.hdy=(o.hdy||0)-Math.abs(Math.sin(o.ph))*4*o.walk}}
 const cam=camera(si,t,cast,d,k),S=scroll(si,t);
 X.save();
 X.translate(960,640);X.scale(cam.z,cam.z);X.translate(-cam.cx,-640);
 drawBG(s.bg,S,si);
 if(si===1||si===6||si===7){box(520,845,880,48,14,"#b9764a",8);for(const x of [580,1300])box(x,890,42,100,8,"#7c503c")}
 drawActors(si,cast,t);
 const hearts=(si===6&&t>M.hug2)||(si===5&&t>M.hug)||(si===7&&t>KISS+1.5&&t<KISS+KD+3);
 if(hearts)for(let i=0;i<7;i++){const p=(t*.4+i/7)%1;X.globalAlpha=(1-p)*.9;heart(780+i*60+Math.sin(t+i)*20,470-p*300,18+i%3*7)}
 X.globalAlpha=1;
 X.restore();
 for(const [ps,start,label] of PILLS){const u=t-at(ps,start);if(ps===si&&u>0&&u<2.8)pill(label,Math.min(1,u*5,(2.8-u)*3))}
 if(d&&t<d.end)subtitle(d);
}
window.draw=draw;window.__M=M;window.__KISS=KISS;
})();
