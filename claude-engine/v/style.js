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
const D=[],R=[];let T=3, KISS=0;
movieScenes.forEach((s,si)=>{
 const start=T;T+=1.8;
 s.lines.forEach(([who,text,mood],i)=>{
  if(text.startsWith("C'était… vraiment")){KISS=T;T+=4.5}
  const dur=Math.max(2,Math.min(6,text.length/17+.7));
  D.push({si,i,who,text,mood,start:T,end:T+dur});T+=dur+.2;
 });
 T+=1.5;R.push({scene:si,start,end:T,title:s.title,place:s.place});
});
window.SCENE_RANGES=R;window.MOVIE_DURATION=T+3;
const at=(si,txt)=>(D.find(d=>d.si===si&&d.text.startsWith(txt))||{start:1e9}).start;
const M={phone:at(0,"ATTENDS"),lea:at(0,"Coucou"),hand:at(2,"Je peux ?")+1,grab:at(3,"Oui, mon"),hug:at(5,"Viens là")+1,sit:at(6,"Autant")+1,hug2:at(6,"Je t'aime aussi")+1.5};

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
function eyes(mood,t,closed,seed){
 const blink=((t+seed)%3.7)<.12;
 for(const s of [-1,1]){
  const x=s*52,y=-348;
  if(closed||blink){seg([[x-28,y],[x,y+16],[x+28,y]],11,"#fff");continue}
  if(mood==="laugh"||mood==="happy"){seg([[x-28,y+10],[x,y-24],[x+28,y+10]],13,"#fff");continue}
  if(mood==="love"){heart(x,y,27);continue}
  if(mood==="shock"||mood==="panic"){oval(x,y,36,40,"#fff",0);oval(x,y,9,9,INK,0);continue}
  if(["tired","skeptic","sly","neutral"].includes(mood)){X.beginPath();X.ellipse(x,y-6,31,29,0,0,Math.PI);X.closePath();fill("#fff",0);continue}
  oval(x,y,27,33,"#fff",0);
  if(mood==="worry"||mood==="sad")seg([[x-s*30,y-62],[x+s*26,y-46]],9,"#fff");
 }
 if(mood==="shy"||mood==="love")for(const s of [-1,1]){X.globalAlpha=.75;oval(s*88,-300,24,13,PINK,0);X.globalAlpha=1}
 if(mood==="sad")oval(-58,-292,11,18,"#8fd4ff",0);
 if(mood==="panic")oval(122,-390,12,20,"#8fd4ff",4);
}
function person(id,o){
 const k=LOOK[id],t=o.t,walk=o.walk?Math.sin(t*9):0,bob=Math.sin(t*2+id.length)*3+(o.talk?Math.abs(Math.sin(t*8))*-9:0);
 X.save();X.translate(o.x,o.y);X.scale(o.s,o.s);
 X.globalAlpha=.18;oval(0,4,120,18,"#000",0);X.globalAlpha=1;
 if(o.sit){for(const s of [-1,1]){limb([[s*35,-85],[s*75,-50],[s*70,-8]],40,"#3b3652");oval(s*78,0,42,20,"#fff")}}
 else for(const s of [-1,1]){limb([[s*38,-95],[s*(38+walk*14),-14]],42,"#3b3652");oval(s*(46+walk*14),-4-Math.max(0,s*walk)*14,40,20,"#fff")}
 X.translate(0,bob*.4);
 if(k.cut==="long"){X.save();X.translate(0,bob*.5);X.beginPath();X.moveTo(-90,-490);X.bezierCurveTo(-225,-430,-150,-270,-180,-175);X.quadraticCurveTo(-110,-150,-90,-240);X.lineTo(90,-240);X.quadraticCurveTo(110,-150,180,-175);X.bezierCurveTo(150,-270,225,-430,90,-490);X.closePath();fill(k.hair);X.restore()}
 box(-82,-240,164,160,48,k.top,8);box(-52,-150,104,50,18,k.top,6);
 for(const s of [-1,1]){
  const hand=o.hand&&o.hand.side===s?o.hand.to:(o.talk&&s===1?[138,-190-Math.abs(Math.sin(t*4))*55]:[s*108,-105+walk*s*12]);
  limb([[s*70,-208],[s*125,-175],hand],40,k.top);oval(...hand,23,23,HEAD,6);
 }
 oval(0,-227,70,23,k.top);for(const s of [-1,1])seg([[s*18,-210],[s*22,-165]],7,"#fff");
 X.translate(0,-350+bob);X.rotate((o.tilt||0)+Math.sin(t*1.3+id.length)*.025);X.translate(0,350);
 oval(0,-355,142,132,HEAD,8);
 const g=X.createRadialGradient(-50,-430,5,-50,-430,110);g.addColorStop(0,"rgba(150,140,220,.35)");g.addColorStop(1,"rgba(150,140,220,0)");oval(0,-355,138,128,g,0);
 X.beginPath();X.moveTo(-142,-365);X.bezierCurveTo(-165,-535,165,-535,142,-365);X.quadraticCurveTo(105,-440,45,-432);X.lineTo(25,-405);X.quadraticCurveTo(-40,-455,-100,-430);X.quadraticCurveTo(-130,-405,-142,-365);X.closePath();fill(k.hair);
 if(k.cut==="long"){for(const s of [-1,1])limb([[s*122,-420],[s*170,-330],[s*125,-240]],26,k.hair);box(58,-462,56,19,9,PINK,5)}
 if(k.cut==="bun"){oval(0,-515,55,45,k.hair);box(-35,-483,70,18,9,PINK,5)}
 if(k.cut==="spike"){X.beginPath();X.moveTo(-70,-468);X.lineTo(-55,-535);X.lineTo(-10,-488);X.lineTo(40,-545);X.lineTo(65,-468);fill(k.hair)}
 if(k.cut==="beanie"){X.beginPath();X.ellipse(0,-440,128,100,0,Math.PI,TAU);X.closePath();fill("#f08a32");box(-134,-460,268,38,18,"#ffab4d",7);oval(0,-548,28,28,"#fff")}
 eyes(o.mood,t,o.closed,id.length);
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
 if(si===0){const a=ease((t-M.lea+1.5)/2.5);l.x=2150-1000*a;o.emma.x=2400-880*a;l.walk=o.emma.walk=a>0&&a<1}
 if(si===1||si===6){h.sit=l.sit=1}
 if(si===2){if(t>M.hand){hold();h.walk=l.walk=1}}
 if(si===3&&t>M.grab){h.x=780;l.x=1020;h.hand={side:1,to:[114,-118]};l.hand={side:-1,to:[-114,-118]}}
 const hugT=si===5?M.hug:si===6?M.hug2:1e9;
 if(t>hugT){const a=ease((t-hugT)/1.5);h.x=790+80*a;l.x=1130-80*a;h.hand={side:1,to:[215,-170]};l.hand={side:-1,to:[-215,-150]};h.tilt=.08*a;l.tilt=-.08*a;h.closed=l.closed=1}
 else if(si===6&&t>M.sit){h.x=840;l.x=1080;h.hand={side:1,to:[114,-118]};l.hand={side:-1,to:[-114,-118]}}
 if(si===7){h.sit=l.sit=1;if(t>KISS+4.5){hold();l.tilt=-.16;h.x=850;l.x=1070}
  if(t>=KISS&&t<KISS+4.5){const a=Math.min(ease((t-KISS)/1.6),ease((KISS+4.5-t)/.8));h.x=790+55*a;l.x=1130-55*a;h.tilt=.13*a;l.tilt=-.13*a;h.closed=l.closed=a>.5}}
 return o;
}
const PILLS=[[0,"L'heure ?","ALIBI : 0 %"],[1,"Est-ce que tu pourrais faire","FAUX COUPLE : 24 H"],[2,"T'as les mains","♥ TEMPÉRATURE ↑"],[3,"Oui, mon","MON CŒUR ?!"],[4,"Frérot","DISCOURS DÉTECTÉ"],[5,"J'aimerais","TEMPS : PAUSE"],[6,"Je suis amoureuse","LE SECRET"],[7,"Tu réfléchis","GÊNE ×100"]];
function pill(str,a){X.save();X.globalAlpha=a;X.font="800 40px Poppins, sans-serif";const w=X.measureText(str).width+80;box(960-w/2,80,w,78,39,HEAD,0);X.lineWidth=4;X.strokeStyle=PINK;X.stroke();text(str,960,134,40,"#fff",0);X.restore()}
function phone(){
 box(720,100,480,820,50,HEAD,10);box(745,160,430,730,28,"#3b3470",0);text("Léa",960,220,40,"#fff",0);
 [["Tu dors ?",0],["Pas encore, et toi ?",1],["Moi non plus 🙂",0],["On se voit demain ?",1]].forEach(([m,me],i)=>{const y=290+i*130;box(me?830:770,y,320,80,30,me?"#4f8fe8":PINK,0);text(m,me?990:930,y+52,28,"#fff",0)});
}
function subtitle(d){
 X.font='800 48px Poppins, "DejaVu Sans", sans-serif';
 const lines=[""];for(const w of d.text.split(" ")){const n=lines.length-1,test=(lines[n]+" "+w).trim();if(X.measureText(test).width>1400&&lines[n])lines.push(w);else lines[n]=test}
 lines.forEach((l,i)=>text(l,960,1035-(lines.length-1-i)*62,48));
 text(NAMES[d.who],960,1035-lines.length*62,30,"#ffb3cf",8);
}
function draw(t){
 X=C;X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;
 const r=R.find(r=>t>=r.start&&t<r.end);
 if(!r){
  const end=t>=T;X.drawImage(background(end?"park":"home",1),0,0);
  if(end){text("FIN",960,500,150,"#fff",16);text("Cette fois, plus besoin de faire semblant.",960,640,48)}
  else{text("ET SI TA CRUSH FAISAIT SEMBLANT",960,460,78,"#fff",14);text("D'ÊTRE TA COPINE PENDANT 24 H ?",960,570,78,PINK,14)}
  heart(960,760,55+Math.sin(t*5)*6);return;
 }
 const si=r.scene,s=movieScenes[si],bg=s.bg,lines=D.filter(d=>d.si===si&&d.start<=t),d=lines[lines.length-1];
 const talking=d&&t<d.end+.2;
 const kissing=si===7&&t>=KISS&&t<KISS+4.5;
 const cast=stage(si,t);
 if(d){const w=cast[d.who];w.talk=t<d.end-.3;w.mood=d.mood}
 for(const id in cast){const c=cast[id];if(c.closed&&!(d&&d.who===id))c.mood="shy"}
 if(si===6&&d&&d.text.startsWith("Je t'aime"))cast[d.who].mood="love";
 // Plan large 1 réplique sur 3 et pendant les gestes ; sinon gros plan sur celui qui parle.
 const gesture=d&&((si===5&&t>M.hug)||(si===6&&t>M.sit)||(si===2&&d.i>=5&&d.i<9)||(si===3&&d.i===13));
 const close=talking&&!kissing&&!gesture&&d.i%3!==0;
 if(close){
  X.drawImage(background(bg,1),0,0);
  const c=cast[d.who],punch=(d.mood==="shock"||d.mood==="panic")?.25:0,z=1.85+punch+.06*ease((t-d.start)/4);
  person(d.who,{...c,x:960,y:520+355*z,s:z,walk:0,hand:null,closed:c.closed&&!punch});
 }else{
  X.save();
  const z=kissing?1.35+.15*ease((t-KISS)/4):1+.04*ease((t-r.start)/(r.end-r.start));
  X.translate(960,640);X.scale(z,z);X.translate(-960,-640);
  X.drawImage(background(bg,kissing?1:0),0,0);
  if(si===1||si===6||si===7){box(520,845,880,48,14,"#b9764a",8);for(const x of [580,1300])box(x,890,42,100,8,"#7c503c")}
  for(const id in cast)person(id,cast[id]);
  if((si===6&&t>M.sit)||kissing||(si===5&&t>M.hug))for(let i=0;i<7;i++){const p=(t*.4+i/7)%1;X.globalAlpha=1-p;heart(770+i*65+Math.sin(t+i)*20,470-p*300,18+i%3*7)}
  X.globalAlpha=1;
  if(s.cast.length===2&&!cast.hugo.hand&&si<6){const a=cast.hugo.x,b=cast.lea.x;seg([[a,300],[(a+b)/2,250+Math.sin(t*2)*15],[b,300]],6,PINK);for(const x of [a,(a+b)/2,b])oval(x,x===(a+b)/2?275+Math.sin(t*2)*7:300,9,9,"#ffd1e2",0)}
  X.restore();
 }
 if(si===0&&t>=M.phone-1.6&&t<M.phone){X.drawImage(background(bg,1),0,0);phone()}
 const local=t-r.start;
 if(local<1.8){const a=ease(local/.3)*ease((1.8-local)/.3);X.save();X.globalAlpha=a;box(360,400,1200,240,40,"rgba(27,23,50,.92)",0);text(s.title,960,510,62,"#fff",0);text(s.place,960,590,36,"#ffb3cf",0);X.restore()}
 for(const [ps,start,label] of PILLS){const u=t-at(ps,start);if(ps===si&&u>0&&u<2.8)pill(label,Math.min(1,u*5,(2.8-u)*3))}
 if(talking)subtitle(d);
}
window.draw=draw;
})();
