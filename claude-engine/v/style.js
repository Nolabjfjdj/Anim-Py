// Habillage "têtes sombres / grands yeux" : remplace le rendu de story.js (les dialogues restent là-bas).
(()=>{
const C=document.getElementById('c').getContext('2d');
let X=C;
const INK="#161228",HEAD="#1b1732",PINK="#ff6f9f",TAU=Math.PI*2;
const LOOK={hugo:{hair:"#4a3128",top:"#2f6fd0"},mathis:{hair:"#2b2030",top:"#2f9a6b",cut:"beanie"},
 lea:{hair:"#f2d27a",top:"#f6b8cf",cut:"long"},emma:{hair:"#7a4a30",top:"#f2b33d",cut:"bun"},
 lucas:{hair:"#1f1a26",top:"#d4524d",cut:"spike"},sarah:{hair:"#8a3f3a",top:"#b59ae8",cut:"long"},theo:{hair:"#c58b45",top:"#48a3b5",cut:"spike"}};
const NAMES={hugo:"Hugo",mathis:"Mathis",lea:"Léa",emma:"Emma",lucas:"Lucas",sarah:"Sarah",theo:"Théo"};

// ---------- Chronologie (script remis dans l'ordre, avec une pause pour le baiser) ----------
const L7=movieScenes[7].lines, i0=L7.findIndex(l=>l[1]==="Je veux juste être sûr.");
if(i0>=0&&L7[i0+1][1]==="Alors je te le confirme."){const [,ok]=L7.splice(i0,2);const j=L7.findIndex(l=>l[1]==="Je veux juste être sûr.");L7.splice(j+1,0,ok)}
const INTRO=3.4,PHL=5.2;
const D=[],R=[];let T=5, KISS=0, PH=0;
movieScenes.forEach((s,si)=>{
 const start=T;T+=INTRO;
 s.lines.forEach(([who,text,mood],i)=>{
  if(text.startsWith("C'était… vraiment")){KISS=T;T+=4.5}
  if(text.startsWith("ATTENDS")){PH=T;T+=PHL}
  const dur=Math.max(2.2,Math.min(7,text.length/15+.8));
  D.push({si,i,who,text,mood,start:T,end:T+dur});T+=dur+.35;
 });
 T+=2;R.push({scene:si,start,end:T,title:s.title,place:s.place});
});
window.SCENE_RANGES=R;window.MOVIE_DURATION=T+3;
const at=(si,txt)=>(D.find(d=>d.si===si&&d.text.startsWith(txt))||{start:1e9}).start;
const M={phone:PH,lea:at(0,"Coucou"),hand:at(2,"Je peux ?")+1,grab:at(3,"Oui, mon"),hug:at(5,"Viens là")+1,sit:at(6,"Autant")+1,hug2:at(6,"Je t'aime aussi")+1.5};

// ---------- Outils ----------
const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
function fill(c,line=7){X.fillStyle=c;X.fill();if(line){X.lineWidth=line;X.strokeStyle=INK;X.stroke()}}
function oval(x,y,a,b,c,line=7,rot=0){X.beginPath();X.ellipse(x,y,a,b,rot,0,TAU);fill(c,line)}
function box(x,y,w,h,r,c,line=5){X.beginPath();X.roundRect(x,y,w,h,r);fill(c,line)}
function seg(pts,w,c){X.beginPath();X.moveTo(...pts[0]);if(pts.length===3)X.quadraticCurveTo(...pts[1],...pts[2]);else X.lineTo(...pts[1]);X.lineCap="round";X.lineWidth=w;X.strokeStyle=c;X.stroke()}
function limb(pts,w,c){seg(pts,w+14,INK);seg(pts,w,c)}
function heart(x,y,s,c=PINK){X.beginPath();X.moveTo(x,y+s*.8);X.bezierCurveTo(x-s*1.6,y-s*.2,x-s*.7,y-s*1.3,x,y-s*.4);X.bezierCurveTo(x+s*.7,y-s*1.3,x+s*1.6,y-s*.2,x,y+s*.8);fill(c,0)}
function text(str,x,y,size,c="#fff",out=10){X.font=`800 ${size}px Poppins, "DejaVu Sans", sans-serif`;X.textAlign="center";X.lineJoin="round";if(out){X.lineWidth=out;X.strokeStyle=INK;X.strokeText(str,x,y)}X.fillStyle=c;X.fillText(str,x,y)}

// ---------- Personnage (origine aux pieds) ----------
function brow(mood,s,x,y){
 const w=9,c="#fff",i=-s;
 if(mood==="shock"||mood==="panic")seg([[x-24,y-62],[x,y-72],[x+24,y-62]],w,c);
 else if(mood==="skeptic"){if(s===1)seg([[x-24,y-56],[x+24,y-70]],w,c);else seg([[x-24,y-44],[x+24,y-42]],w,c)}
 else if(mood==="curious"){if(s===1)seg([[x-24,y-56],[x+24,y-68]],w,c);else seg([[x-24,y-46],[x+24,y-46]],w,c)}
 else if(mood==="sly")seg([[x+i*24,y-42],[x-i*24,y-58]],w,c);
 else if(mood==="worry"||mood==="sad")seg([[x+i*24,y-64],[x-i*24,y-44]],w,c);
 else if(mood==="happy"||mood==="laugh")seg([[x-24,y-50],[x,y-60],[x+24,y-50]],w,c);
 else if(mood==="tired")seg([[x-24,y-36],[x+24,y-34]],w,c);
 else if(mood==="shy")seg([[x+i*24,y-56],[x-i*24,y-46]],w,c);
}
function eyes(mood,t,closed,seed,look,down,kiss){
 const blink=((t+seed)%3.7)<.12,ox=look*15;
 for(const s of [-1,1]){
  const x=s*52+ox,y=-348,f=s===look?.85:1;
  if(closed||blink||kiss){seg([[x-28*f,y],[x,y+16],[x+28*f,y]],11,"#fff");continue}
  if(mood==="laugh"||mood==="happy"){seg([[x-28*f,y+10],[x,y-24],[x+28*f,y+10]],13,"#fff")}
  else if(mood==="love"){heart(x,y,27*f)}
  else if(mood==="shock"||mood==="panic"){oval(x,y,36*f,40,"#fff",0);oval(x+look*6,y+down*8,9,9,INK,0)}
  else if(["tired","skeptic","sly","neutral"].includes(mood)){X.beginPath();X.ellipse(x,y-6,31*f,29,0,0,Math.PI);X.closePath();fill("#fff",0);oval(x+look*11,y+4+down*6,10,9,INK,0)}
  else{oval(x,y,27*f,33,"#fff",0);oval(x+look*9,y+down*10,12,15,INK,0)}
  if(mood!=="love")brow(mood,s,x,y);
 }
 if(mood==="shy"||mood==="love")for(const s of [-1,1]){X.globalAlpha=.75;oval(s*88+ox,-300,24,13,PINK,0);X.globalAlpha=1}
 if(mood==="sad")oval(-58+ox,-292,11,18,"#8fd4ff",0);
 if(mood==="panic")oval(122+ox,-390,12,20,"#8fd4ff",4);
}
function mouth(mood,t,talk,look,kiss,seed){
 const x=look*22,y=-282,MC="#ff8fb2";
 if(kiss){oval(look*44,y+2,13,10,MC,0);return}
 if(talk){
  const q=.35+.65*Math.abs(Math.sin(t*13+seed*2));
  if(mood==="shock"||mood==="panic"){oval(x,y+4,15,10+q*16,MC,0);return}
  if(mood==="laugh"||mood==="happy"){X.beginPath();X.ellipse(x,y-4,22,4+q*15,0,0,Math.PI);X.closePath();fill(MC,0);return}
  oval(x,y+2,13+q*3,4+q*11,MC,0);return;
 }
 if(mood==="laugh"){X.beginPath();X.ellipse(x,y-4,26,22,0,0,Math.PI);X.closePath();fill(MC,0)}
 else if(mood==="happy"||mood==="love")seg([[x-20,y-4],[x,y+12],[x+20,y-4]],7,MC);
 else if(mood==="shy")seg([[x-12,y],[x,y+7],[x+12,y]],6,MC);
 else if(mood==="sad"||mood==="worry")seg([[x-16,y+8],[x,y-4],[x+16,y+8]],6,MC);
 else if(mood==="shock"||mood==="panic")oval(x,y+4,12,18,MC,0);
 else if(mood==="sly")seg([[x-16,y+4],[x+4,y+6],[x+20,y-8]],6,MC);
 else if(mood==="skeptic")seg([[x-16,y+2],[x+16,y-3]],6,MC);
 else if(mood==="curious")oval(x+4,y+2,8,8,MC,0);
 else if(mood==="tired")seg([[x-14,y+3],[x+14,y+3]],6,MC);
 else seg([[x-12,y+2],[x,y+5],[x+12,y+2]],6,MC);
}
// Position de la main du côté s (repère local du personnage)
function handPose(o,s,t,walk){
 if(o.phone&&s===1)return [46,-205];
 if(o.hug){const d=o.hug,dir=d>0?1:-1;return s===dir?[d+dir*22,-262]:[d+dir*6,-186]}
 if(o.hand&&o.hand.side===s)return o.hand.to;
 if(o.talk){
  const g=o.gest||0,p=t*3.2;
  if(g===0)return s===1?[132,-205-Math.abs(Math.sin(p))*38]:[-108,-105];
  if(g===1)return s===-1?[-132,-205-Math.abs(Math.sin(p+1))*38]:[108,-105];
  if(g===2)return [s*(118+Math.sin(p)*20),-168-Math.sin(p*.9)*16];
  if(g===3)return s===1?[34,-182+Math.sin(p)*7]:[-108,-105];
  return [s*(96+Math.sin(p)*10),-132];
 }
 return [s*108,-105+walk*s*12];
}
function person(id,o){
 const k=LOOK[id],t=o.t,walk=o.walk?Math.sin(t*9):0,bob=Math.sin(t*2+id.length)*3+(o.talk?Math.abs(Math.sin(t*8))*-5:0)+(o.walk?Math.abs(Math.sin(t*9))*-8:0);
 X.save();X.translate(o.x,o.y);X.scale(o.s,o.s);
 X.globalAlpha=.18;oval(0,4,120,18,"#000",0);X.globalAlpha=1;
 if(o.sit){for(const s of [-1,1]){limb([[s*35,-85],[s*75,-50],[s*70,-8]],40,"#3b3652");oval(s*78,0,42,20,"#fff")}}
 else for(const s of [-1,1]){limb([[s*38,-95],[s*(38+walk*14),-14]],42,"#3b3652");oval(s*(46+walk*14),-4-Math.max(0,s*walk)*14,40,20,"#fff")}
 X.translate(0,bob*.4);
 if(k.cut==="long"){X.save();X.translate(0,bob*.5);X.beginPath();X.moveTo(-90,-490);X.bezierCurveTo(-225,-430,-150,-270,-180,-175);X.quadraticCurveTo(-110,-150,-90,-240);X.lineTo(90,-240);X.quadraticCurveTo(110,-150,180,-175);X.bezierCurveTo(150,-270,225,-430,90,-490);X.closePath();fill(k.hair);X.restore()}
 box(-82,-240,164,160,48,k.top,8);box(-52,-150,104,50,18,k.top,6);
 for(const s of [-1,1]){
  const hand=handPose(o,s,t,walk),el=o.hug?[(70*s+hand[0])/2,(hand[1]-208)/2+30]:[s*125,-175];
  limb([[s*70,-208],el,hand],40,k.top);
  if(o.phone&&s===1){X.save();X.translate(hand[0],hand[1]);X.rotate(-.12);box(-24,-62,48,78,10,"#2a2748",5);box(-18,-55,36,58,6,"#79b7ff",0);X.restore()}
  oval(hand[0],hand[1],23,23,HEAD,6);
 }
 oval(0,-227,70,23,k.top);for(const s of [-1,1])seg([[s*18,-210],[s*22,-165]],7,"#fff");
 X.translate(0,-350+bob);X.rotate((o.tilt||0)+Math.sin(t*1.3+id.length)*.025+(o.talk?Math.sin(t*2.1+(o.gest||0)*1.7)*.045+((o.gest||0)%2?.03:-.03):0));X.translate((o.look||0)*10,350);
 oval(0,-355,142,132,HEAD,8);
 const g=X.createRadialGradient(-50,-430,5,-50,-430,110);g.addColorStop(0,"rgba(150,140,220,.35)");g.addColorStop(1,"rgba(150,140,220,0)");oval(0,-355,138,128,g,0);
 X.beginPath();X.moveTo(-142,-365);X.bezierCurveTo(-165,-535,165,-535,142,-365);X.quadraticCurveTo(105,-440,45,-432);X.lineTo(25,-405);X.quadraticCurveTo(-40,-455,-100,-430);X.quadraticCurveTo(-130,-405,-142,-365);X.closePath();fill(k.hair);
 if(k.cut==="long"){for(const s of [-1,1])limb([[s*122,-420],[s*170,-330],[s*125,-240]],26,k.hair);box(58,-462,56,19,9,PINK,5)}
 if(k.cut==="bun"){oval(0,-515,55,45,k.hair);box(-35,-483,70,18,9,PINK,5)}
 if(k.cut==="spike"){X.beginPath();X.moveTo(-70,-468);X.lineTo(-55,-535);X.lineTo(-10,-488);X.lineTo(40,-545);X.lineTo(65,-468);fill(k.hair)}
 if(k.cut==="beanie"){X.beginPath();X.ellipse(0,-440,128,100,0,Math.PI,TAU);X.closePath();fill("#f08a32");box(-134,-460,268,38,18,"#ffab4d",7);oval(0,-548,28,28,"#fff")}
 eyes(o.mood,t,o.closed,id.length,o.look||0,o.down||0,o.kiss);mouth(o.mood,t,o.talk,o.look||0,o.kiss,id.length);
 X.restore();
}

// ---------- Décors pré-calculés (net + flou) ----------
const CACHE={};
function paint(kind){
 const sky={school:["#8ccbf2","#ffe9cf"],courtyard:["#96d3f5","#fff0d8"],hallway:["#f6c894","#efab70"],home:["#35315f","#5a4478"],night:["#141a42","#3d3268"],park:["#9bd5f7","#e8f6e2"]}[kind];
 const g=X.createLinearGradient(0,0,0,1080);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);X.fillStyle=g;X.fillRect(0,0,1920,1080);
 const floor=(c,y=780)=>{X.fillStyle=c;X.fillRect(0,y,1920,1080-y)};
 const cloud=(x,y)=>{for(const [a,b,r] of [[0,0,55],[65,-25,70],[135,0,52]])oval(x+a,y+b,r,r*.75,"#fff",0)};
 const tree=x=>{box(x-24,470,48,330,14,"#8b5c41");oval(x,400,165,155,"#62b27a");oval(x-70,460,95,85,"#74c189",0)};
 if(kind==="park"||kind==="courtyard"||kind==="school"){cloud(250,170);cloud(1350,110)}
 if(kind==="school"){box(260,200,1400,600,12,"#e9b98f");box(230,170,1460,60,10,"#c0604d");for(let x=340;x<1550;x+=200)for(const y of [300,500])if(y===300||x<800||x>1000)box(x,y,120,140,10,"#bfe5f5");box(860,550,200,250,8,"#6b4a58");box(780,255,360,70,12,"#4f6fe0");text("LYCÉE",960,305,42,"#fff",0);floor("#c9bdb4")}
 if(kind==="courtyard"){box(0,420,1920,360,0,"#e7c3a1");for(let x=60;x<1900;x+=250)box(x,480,130,170,10,"#bfe5f5");floor("#cbbfb4");tree(130);tree(1800)}
 if(kind==="park"){floor("#a9d27e");tree(160);tree(430);tree(1500);tree(1790);X.beginPath();X.moveTo(860,780);X.lineTo(1060,780);X.lineTo(1400,1080);X.lineTo(520,1080);fill("#e8d3a8",0)}
 if(kind==="hallway"){for(let y=40;y<780;y+=60)for(let x=(y%120?0:-70);x<1920;x+=140)box(x+3,y,132,52,4,"rgba(255,255,255,.08)",0);for(let x=60;x<1900;x+=170){box(x,260,150,520,10,(x/170|0)%2?"#5b7fd6":"#6f91e0");for(const y of [310,340,370])seg([[x+40,y],[x+110,y]],8,INK);oval(x+120,520,8,8,"#ffd56a",3)}floor("#b9adb8")}
 if(kind==="home"){for(let x=40;x<1920;x+=110)seg([[x,0],[x,780]],4,"rgba(255,255,255,.05)");box(1250,120,420,400,12,"#1c2658",14);oval(1550,220,42,42,"#fff3c4",0);seg([[1460,125],[1460,515]],10,INK);for(const x of [1190,1665])box(x,100,75,480,35,"#8a6bd1");for(const [x,c] of [[260,"#f0a070"],[520,"#7ac0e0"]])box(x,200,180,130,8,c,10);floor("#4a3560");box(220,540,1480,300,70,"#7a5cb8",8);box(160,660,160,220,50,"#6a4ea6");box(1600,660,160,220,50,"#6a4ea6")}
 if(kind==="night"){for(let i=0;i<70;i++)oval((i*337)%1920,(i*149)%500,3,3,"#fff4d0",0);oval(330,190,70,70,"#fff1c0",0);box(1080,330,620,470,8,"#6d4a72");X.beginPath();X.moveTo(1040,340);X.lineTo(1390,110);X.lineTo(1740,340);fill("#4a2f55");box(1310,560,160,240,8,"#3b2745");for(const x of [1140,1540])box(x,450,110,120,8,"#ffd27a");box(590,330,18,460,6,"#2a2442");oval(600,320,42,30,"#ffe29a");floor("#2b2848")}
}
function background(kind,blur){
 const key=kind+blur;
 if(!CACHE[key]){const c=document.createElement('canvas');c.width=1920;c.height=1080;
  if(blur){const sharp=background(kind,0),b=c.getContext('2d');b.filter="blur(11px)";b.drawImage(sharp,-30,-18,1980,1116)}
  else{X=c.getContext('2d');paint(kind);X=C}
  CACHE[key]=c}
 return CACHE[key];
}

// ---------- Mise en scène ----------
const AT={hugo:790,lea:1130};
function stage(si,t){
 const s=movieScenes[si],o={};
 const xs=s.cast.length===2?[790,1130]:s.cast.length===4?[{hugo:760,mathis:420,lea:1150,emma:1520},{hugo:720,lea:1030,lucas:1470,sarah:430}][si===0?0:1]:null;
 s.cast.forEach((id,i)=>{o[id]={t,x:Array.isArray(xs)?AT[id]:xs?xs[id]:240+i*288,y:930,s:s.cast.length>4?.82:1.05,mood:"neutral"}});
 if(s.cast.length===2){o.hugo.mood=o.lea.mood="shy"}
 const h=o.hugo,l=o.lea,hold=()=>{h.x=840;l.x=1080;h.hand={side:1,to:[114,-118]};l.hand={side:-1,to:[-114,-118]}};
 if(si===0){
  const a=ease((t-M.lea+1.5)/2.5);l.x=2150-1000*a;o.emma.x=2400-880*a;l.walk=o.emma.walk=a>0&&a<1;
  if(l.walk)l.face=o.emma.face=-1;
  h.phone=t<at(0,"AHAHAHA");
 }
 if(si===1||si===6){h.sit=l.sit=1}
 if(si===2){const w=t>R[2].start+INTRO;h.walk=l.walk=w;if(t>M.hand)hold()}
 if(si===3){
  if(t>M.grab){h.x=780;l.x=1020;h.hand={side:1,to:[114,-118]};l.hand={side:-1,to:[-114,-118]}}
  const lv=at(3,"Bon… Je vous laisse");
  if(t>lv){const w=Math.max(0,t-lv-.6);o.lucas.x=1470+w*150;o.lucas.walk=w>0;o.lucas.face=1}
 }
 const hugT=si===5?M.hug:si===6?M.hug2:1e9;
 if(t>hugT){
  const a=ease((t-hugT)/1.5),b0=si===6?[840,1080]:[790,1130];
  h.x=b0[0]+(855-b0[0])*a;l.x=b0[1]+(1065-b0[1])*a;
  h.tilt=.1*a;l.tilt=-.1*a;h.closed=l.closed=a>.5;
  if(a>.15){h.hug=(l.x-h.x)/h.s;l.hug=(h.x-l.x)/l.s}
 }
 else if(si===6&&t>M.sit){hold()}
 if(si===7){
  h.sit=l.sit=1;
  if(t>KISS+4.5){hold();l.tilt=-.16;h.x=850;l.x=1070}
  if(t>=KISS&&t<KISS+4.5){
   const a=Math.min(ease((t-KISS)/1.6),ease((KISS+4.5-t)/.8));
   h.x=790+65*a;l.x=1130-65*a;h.tilt=.13*a;l.tilt=-.13*a;h.closed=l.closed=a>.5;h.kiss=l.kiss=a>.6;
   if(a>.3){h.hand={side:1,to:[150,-290]};l.hand={side:-1,to:[-150,-290]}}
  }
 }
 return o;
}
const PILLS=[[0,"L'heure ?","ALIBI : 0 %"],[1,"Est-ce que tu pourrais faire","FAUX COUPLE : 24 H"],[2,"T'as les mains","♥ TEMPÉRATURE ↑"],[3,"Oui, mon","MON CŒUR ?!"],[4,"Frérot","DISCOURS DÉTECTÉ"],[5,"J'aimerais","TEMPS : PAUSE"],[6,"Je suis amoureuse","LE SECRET"],[7,"Tu réfléchis","GÊNE ×100"]];
function pill(str,a){X.save();X.globalAlpha=a;X.font="800 40px Poppins, sans-serif";const w=X.measureText(str).width+80;box(960-w/2,80,w,78,39,HEAD,0);X.lineWidth=4;X.strokeStyle=PINK;X.stroke();text(str,960,134,40,"#fff",0);X.restore()}
function phone(u){
 box(720,100,480,820,50,HEAD,10);box(745,160,430,730,28,"#3b3470",0);text("Léa",960,220,40,"#fff",0);
 [["Tu dors ?",0],["Pas encore, et toi ?",1],["Moi non plus 🙂",0],["On se voit demain ?",1]].forEach(([m,me],i)=>{
  const a=ease((u-.5-i*1.0)/.35);if(a<=0)return;
  const y=290+i*130+(1-a)*24;
  X.save();X.globalAlpha=a;box(me?830:770,y,320,80,30,me?"#4f8fe8":PINK,0);text(m,me?990:930,y+52,28,"#fff",0);X.restore();
 });
}
function subtitle(d){
 X.font='800 48px Poppins, "DejaVu Sans", sans-serif';
 const lines=[""];for(const w of d.text.split(" ")){const n=lines.length-1,test=(lines[n]+" "+w).trim();if(X.measureText(test).width>980&&lines[n])lines.push(w);else lines[n]=test}
 lines.forEach((l,i)=>text(l,960,1035-(lines.length-1-i)*62,48));
 text(NAMES[d.who],960,1035-lines.length*62,30,"#ffb3cf",8);
}
const GM={shy:[3,4],worry:[3,4],sad:[4,3],laugh:[2,0,1],happy:[0,2,1],shock:[2,0],panic:[2,1],sly:[1,3],skeptic:[1,4],curious:[0,4],tired:[4,3],neutral:[2,4,0],love:[3,2]};
function gestFor(si,d){const a=GM[d.mood]||[0,1,2];return a[(d.i*5+si*3+d.who.length)%a.length]}
function drawBG(kind,blur,scroll,scrolling){
 const img=background(kind,blur);
 if(scrolling){const o=scroll%340;for(let k=-1;k<=1;k++)X.drawImage(img,k*340-o,0);return}
 X.drawImage(img,0,0);
 X.save();X.scale(-1,1);X.drawImage(img,0,0);X.restore();
 X.save();X.translate(3840,0);X.scale(-1,1);X.drawImage(img,0,0);X.restore();
}
function draw(t){
 X=C;X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;
 const r=R.find(r=>t>=r.start&&t<r.end);
 if(!r){
  const end=t>=T;X.drawImage(background(end?"park":"home",1),0,0);
  if(end){text("FIN",960,470,150,"#fff",16);text("Cette fois, plus besoin",960,590,50);text("de faire semblant.",960,655,50)}
  else{text("ET SI TA CRUSH FAISAIT",960,390,60,"#fff",12);text("SEMBLANT D'ÊTRE TA COPINE",960,470,60,"#fff",12);text("PENDANT 24 H ?",960,550,60,PINK,12)}
  heart(960,760,55+Math.sin(t*5)*6);return;
 }
 const si=r.scene,s=movieScenes[si],bg=s.bg,n=s.cast.length;
 const lines=D.filter(d=>d.si===si&&d.start<=t),d=lines[lines.length-1],pd=lines[lines.length-2];
 const talking=d&&t<d.end+.2;
 const kissing=si===7&&t>=KISS&&t<KISS+4.5;
 const cast=stage(si,t),ids=Object.keys(cast);
 if(d){const w=cast[d.who];w.talk=t<d.end-.3;w.mood=d.mood;w.gest=gestFor(si,d)}
 for(const id of ids){const c=cast[id];if(c.closed&&!(d&&d.who===id))c.mood="shy"}
 if(si===6&&d&&d.text.startsWith("Je t'aime"))cast[d.who].mood="love";
 // Regards : tout le monde se tourne vers celui qui parle, et celui qui parle vers son voisin le plus proche
 for(const id of ids){
  const c=cast[id];
  if(c.face!==undefined){c.look=c.face;continue}
  let target=null;
  const spk=d?cast[d.who]:null;
  if(spk&&spk!==c)target=spk;
  else if(spk===c)target=ids.map(i=>cast[i]).filter(q=>q!==c).sort((a,b)=>Math.abs(a.x-c.x)-Math.abs(b.x-c.x))[0];
  else if(n===2)target=cast[ids.find(i=>i!==id)];
  c.look=target&&Math.abs(target.x-c.x)>20?(target.x>c.x?1:-1):0;
  if(c.phone){c.look=0;c.down=1}
 }
 // Caméra : glisse en douceur d'un locuteur à l'autre (plus de coupes), zoom sur le câlin / le baiser
 const camFor=dd=>{
  if(!dd)return {x:960,z:1+.04*ease((t-r.start)/(r.end-r.start))};
  const x=cast[dd.who]?cast[dd.who].x:960,punch=(dd.mood==="shock"||dd.mood==="panic")?.12:0;
  return n<=2?{x:960+(x-960)*.4,z:1.3+punch}:{x:Math.max(380,Math.min(1540,x)),z:(n<=4?1.2:1.1)+punch*.5};
 };
 const c1=camFor(d),c0=d?camFor(pd):c1,u=d?ease((t-d.start)/.7):1;
 let cx=c0.x+(c1.x-c0.x)*u,z=c0.z+(c1.z-c0.z)*u,hb=0;
 if(si===5&&t>M.hug)hb=ease((t-M.hug)/1.2);
 if(si===6&&t>M.hug2)hb=ease((t-M.hug2)/1.2);
 if(kissing)hb=Math.min(ease((t-KISS)/1.6),ease((KISS+4.5-t)/.8));
 if(hb){const mid=(cast.hugo.x+cast.lea.x)/2;cx+=(mid-cx)*hb;z+=((kissing?1.9:1.7)-z)*hb}
 const cy=540+90*Math.min(1,Math.max(0,(z-1)/.3));
 X.save();
 X.translate(960,540);X.scale(z,z);X.translate(-cx,-cy);
 const scrolling=si===2,scroll=scrolling?Math.max(0,t-r.start-INTRO)*170:0;
 drawBG(bg,n<=2?1:0,scroll,scrolling);
 if(si===1||si===6||si===7){box(520,845,880,48,14,"#b9764a",8);for(const x of [580,1300])box(x,890,42,100,8,"#7c503c")}
 for(const id of ids)person(id,cast[id]);
 if((si===6&&t>M.sit)||kissing||(si===5&&t>M.hug))for(let i=0;i<7;i++){const p=(t*.4+i/7)%1;X.globalAlpha=1-p;heart(770+i*65+Math.sin(t+i)*20,470-p*300,18+i%3*7)}
 X.globalAlpha=1;
 if(n===2&&!cast.hugo.hand&&!cast.hugo.hug&&si<6){const a=cast.hugo.x,b=cast.lea.x;seg([[a,300],[(a+b)/2,250+Math.sin(t*2)*15],[b,300]],6,PINK);for(const x of [a,(a+b)/2,b])oval(x,x===(a+b)/2?275+Math.sin(t*2)*7:300,9,9,"#ffd1e2",0)}
 X.restore();
 // Insert téléphone : assez long pour lire les messages
 if(si===0&&t>=PH&&t<PH+PHL){X.drawImage(background(bg,1),0,0);phone(t-PH)}
 const local=t-r.start;
 if(local<INTRO){const a=ease(local/.4)*ease((INTRO-local)/.4);X.save();X.globalAlpha=a;box(440,400,1040,240,40,"rgba(27,23,50,.92)",0);text(s.title,960,510,54,"#fff",0);text(s.place,960,590,34,"#ffb3cf",0);X.restore()}
 for(const [ps,start,label] of PILLS){const uu=t-at(ps,start);if(ps===si&&uu>0&&uu<2.8)pill(label,Math.min(1,uu*5,(2.8-uu)*3))}
 if(talking)subtitle(d);
}
window.draw=draw;
})();
