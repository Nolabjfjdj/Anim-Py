// Film "Et si ta crush faisait semblant d'être ta copine pendant 24 heures ?"
// Le texte des dialogues pilote directement les fenêtres de bouche et les sous-titres.
WHO.hugo.skin="#F4C5A6"; WHO.hugo.hair="#4B3028"; WHO.hugo.top="#2877D5"; WHO.hugo.pant="#34466e";
WHO.mathis.skin="#C98D66"; WHO.mathis.hair="#211D29"; WHO.mathis.top="#46a876"; WHO.mathis.pant="#4a4450";
WHO.lea.skin="#F7D0B7"; WHO.lea.hair="#E9A34C"; WHO.lea.top="#8d6fd1"; WHO.lea.pant="#3f5f8a";
WHO.emma.skin="#EBC09F"; WHO.emma.hair="#59372c"; WHO.emma.top="#f2b632"; WHO.emma.pant="#5a4a6e";
WHO.lucas={skin:"#E7B58F",hair:"#28202b",top:"#D85C56",pant:"#343b5a"};
WHO.sarah={skin:"#F2C9AE",hair:"#633B32",top:"#D9829B",pant:"#4D557D"};
WHO.theo={skin:"#E6B994",hair:"#C28A42",top:"#4E9AAB",pant:"#39465C"};

const basePersonForMovie=person;
person=(id,o)=>{
 basePersonForMovie(id,o);
 if(id==="lucas"||id==="sarah"||id==="theo"){
  const color=WHO[id].hair;
  const look=o.look||0,down=o.down||0,headX=look*8+(o.talk?Math.sin(o.t*3.7)*7:0),headY=-495+down*14+(o.talk?Math.sin(o.t*4)*5:0)-(o.pop||0)*14;
  const headA=look*.05+down*look*.06+(o.talk?Math.sin(o.t*4.3)*.055:Math.sin(o.t*1.1+(id==="hugo"?0:id==="lea"?1.5:3))*.018*(1-(o.walk||0)))+(o.mood==="sly"?-.07:0)+(o.mood==="laugh"?Math.sin(o.t*8)*.09:0);
  X.save();X.translate(o.x+headX,o.y+headY);X.rotate(headA);
  X.beginPath();
  if(id==="lucas"){
   X.moveTo(-132,-18);X.quadraticCurveTo(-150,-150,-70,-143);
   X.quadraticCurveTo(-10,-190,65,-135);X.quadraticCurveTo(145,-115,132,-12);
   X.quadraticCurveTo(90,-74,48,-91);X.quadraticCurveTo(-20,-68,-72,-100);X.closePath();
  }else if(id==="sarah"){
   X.moveTo(-140,25);X.bezierCurveTo(-175,-165,-100,-170,0,-160);
   X.bezierCurveTo(130,-175,170,-90,140,35);X.quadraticCurveTo(105,-5,98,-65);
   X.quadraticCurveTo(0,-35,-82,-70);X.quadraticCurveTo(-110,-20,-140,25);X.closePath();
  }else{
   X.moveTo(-130,-35);X.quadraticCurveTo(-160,-145,-75,-150);
   X.quadraticCurveTo(-10,-185,60,-145);X.quadraticCurveTo(135,-125,130,-20);
   X.quadraticCurveTo(80,-80,35,-92);X.quadraticCurveTo(-40,-65,-85,-100);X.closePath();
  }
  X.fillStyle=color;X.fill();X.lineWidth=7;X.strokeStyle=INK;X.stroke();
  X.restore();
 }
};
const MOVIE_FPS=24;
const movieScenes=[
 {title:"LE PREMIER REGARD",place:"Devant le lycée - 8 h 15",bg:"school",cast:["hugo","mathis","lea","emma"],lines:[
  ["mathis","Frérot, tu regardes encore ton téléphone toutes les deux secondes.","sly"],
  ["hugo","Mais non, je regarde l'heure.","tired"],
  ["mathis","L'heure ? Depuis cinq minutes ?","skeptic"],
  ["hugo","Bon, ferme-la.","shy"],
  ["mathis","ATTENDS ! C'est une conversation avec Léa ?!","shock"],
  ["hugo","MAIS REGARDE PAS MON TÉLÉPHONE !","panic"],
  ["mathis","AHAHAHA ! T'es vraiment amoureux, c'est grave !","laugh"],
  ["hugo","Je suis pas amoureux, on discute juste.","shy"],
  ["mathis","Bah oui, et moi je suis marié avec Emma.","sly"],
  ["lea","Coucou Hugo !","happy"],
  ["hugo","Oh, salut Léa !","shy"],
  ["lea","Ça va ? T'as bien dormi ?","happy"],
  ["hugo","Pas vraiment, j'étais fatigué hier soir.","tired"],
  ["lea","Oh… T'aurais dû dormir plus tôt.","worry"],
  ["hugo","Tu t'inquiètes pour moi ?","sly"],
  ["lea","Bah oui, pourquoi ? J'ai pas le droit ?","shy"],
  ["hugo","Si, bien sûr.","shy"],
  ["mathis","Regarde-les, on dirait déjà un couple.","sly"],
  ["emma","Je sais, c'est trop mignon.","laugh"],
  ["lea","Vous chuchotez quoi derrière ?","skeptic"],
  ["emma","Rien du tout !","shy"],
  ["mathis","Absolument rien !","laugh"]
 ]},
 {title:"LA DEMANDE",place:"Un banc dans la cour du lycée",bg:"courtyard",cast:["hugo","lea"],lines:[
  ["lea","Hugo ?","shy"],
  ["hugo","Oui ?","happy"],
  ["lea","Je peux m'asseoir ?","shy"],
  ["hugo","Bah oui, viens.","happy"],
  ["hugo","Ça va ? T'as l'air bizarre.","worry"],
  ["lea","Oui, enfin… J'ai quelque chose à te demander.","shy"],
  ["hugo","Je t'écoute.","happy"],
  ["lea","Tu sais que Lucas essaie de sortir avec moi depuis quelque temps ?","worry"],
  ["hugo","Oui, je crois.","skeptic"],
  ["lea","Il arrête pas de m'envoyer des messages. Même quand je lui dis que je suis pas intéressée.","worry"],
  ["hugo","Il devrait comprendre que t'as pas envie.","skeptic"],
  ["lea","C'est exactement ce que je lui ai dit.","worry"],
  ["lea","En fait… J'avais pensé à quelque chose.","shy"],
  ["hugo","Quoi ?","curious"],
  ["lea","Est-ce que tu pourrais faire semblant d'être mon copain pendant 24 heures ?","shy"],
  ["hugo","Attends… Pardon ?!","shock"],
  ["lea","Je sais, c'est bizarre… Oublie, je suis désolée.","panic"],
  ["hugo","Non, attends !","shock"],
  ["hugo","Je veux bien.","shy"],
  ["lea","Vraiment ?","shock"],
  ["hugo","Oui. Si ça peut t'aider, je le fais.","happy"],
  ["lea","Merci… T'es vraiment adorable.","shy"],
  ["hugo","Et puis… Ça me dérange pas de passer du temps avec toi.","shy"],
  ["lea","Moi non plus…","shy"]
 ]},
 {title:"LE PREMIER GESTE TENDRE",place:"Le couloir du lycée",bg:"hallway",cast:["hugo","lea"],lines:[
  ["lea","Bon, maintenant qu'on est censés être ensemble, il faut peut-être agir comme un vrai couple.","happy"],
  ["hugo","Ah oui ? Et on fait comment ?","sly"],
  ["lea","Je sais pas… On pourrait commencer par se tenir la main.","shy"],
  ["hugo","Maintenant ?","shock"],
  ["lea","Bah… Si tu veux.","shy"],
  ["hugo","Comme ça ?","shy"],
  ["lea","Oui…","shy"],
  ["hugo","Je peux ?","shy"],
  ["lea","Oui.","happy"],
  ["lea","T'as les mains chaudes.","shy"],
  ["hugo","C'est censé être un compliment ?","sly"],
  ["lea","Peut-être.","laugh"],
  ["hugo","Ça me plaît bien, finalement.","shy"],
  ["lea","À moi aussi.","shy"]
 ]},
 {title:"LA PREMIÈRE JALOUSIE",place:"Devant les casiers",bg:"hallway",cast:["hugo","lea","lucas","sarah"],lines:[
  ["sarah","Alors, ça se passe comment avec Hugo ?","sly"],
  ["lea","Très bien…","happy"],
  ["sarah","Tu souris beaucoup quand tu parles de lui.","sly"],
  ["lea","Mais arrête !","shy"],
  ["lucas","Salut Léa.","sly"],
  ["lea","Salut.","neutral"],
  ["lucas","Tu sais, j'ai réfléchi à ce que tu m'as dit hier.","sly"],
  ["lea","D'accord…","neutral"],
  ["lucas","Je pense toujours qu'on pourrait bien s'entendre tous les deux.","sly"],
  ["lea","Lucas, je t'ai déjà expliqué…","worry"],
  ["hugo","Tout va bien ?","neutral"],
  ["lea","Oui, t'inquiète.","happy"],
  ["hugo","Tu viens ?","happy"],
  ["lea","Oui, mon cœur.","shy"],
  ["lucas","Bon… Je vous laisse.","sad"],
  ["lea","Merci.","neutral"],
  ["hugo","Mon cœur ?","sly"],
  ["lea","Bah quoi ? On est censés être ensemble, non ?","shy"],
  ["hugo","J'ai rien dit.","laugh"],
  ["lea","T'as même aimé ça.","sly"],
  ["hugo","Peut-être un peu.","shy"]
 ]},
 {title:"LA PREMIÈRE SOIRÉE",place:"Chez Mathis - dans le salon",bg:"home",cast:["hugo","lea","mathis","emma","sarah","theo"],lines:[
  ["mathis","Bon, maintenant que tout le monde est là, on va faire un jeu.","happy"],
  ["theo","Quel jeu ?","curious"],
  ["mathis","Chacun doit dire une chose qu'il aime chez la personne à côté de lui.","sly"],
  ["sarah","OUIIII !","laugh"],
  ["hugo","Oh non…","shy"],
  ["lea","Pourquoi ? T'as peur ?","sly"],
  ["hugo","Un petit peu.","shy"],
  ["mathis","Hugo commence !","laugh"],
  ["hugo","J'aime beaucoup sa gentillesse.","shy"],
  ["lea","Oh… Merci.","shy"],
  ["hugo","J'aime aussi le fait qu'elle arrive à rendre une journée normale beaucoup plus agréable.","shy"],
  ["hugo","Et j'aime son sourire. Parce que je sais pas pourquoi, mais quand elle sourit, j'ai envie de sourire aussi.","shy"],
  ["emma","Mais c'est trop mignon !","laugh"],
  ["lea","Hugo…","shy"],
  ["mathis","Frérot, t'as préparé ton discours avant de venir ou quoi ?","laugh"],
  ["hugo","Mais non !","laugh"],
  ["sarah","À toi Léa !","happy"],
  ["lea","Moi, j'aime sa façon de toujours essayer de faire rire les gens.","shy"],
  ["hugo","Ah ouais ?","happy"],
  ["lea","Oui. Même quand il ne va pas bien, il essaie de faire sourire les autres.","shy"],
  ["hugo","Merci…","shy"],
  ["lea","Et surtout, j'aime sa façon de me regarder quand je parle. J'ai l'impression qu'il m'écoute vraiment.","shy"],
  ["emma","Bon, je vais pleurer moi…","laugh"]
 ]},
 {title:"LE MOMENT OÙ TOUT CHANGE",place:"Devant la maison de Mathis - 22 h 15",bg:"night",cast:["hugo","lea"],lines:[
  ["lea","C'était une bonne soirée.","happy"],
  ["hugo","Oui, vraiment.","happy"],
  ["lea","Merci de m'avoir accompagnée aujourd'hui.","shy"],
  ["hugo","C'était normal.","happy"],
  ["lea","Tu sais… J'ai vraiment passé une bonne journée avec toi.","shy"],
  ["hugo","Moi aussi.","shy"],
  ["lea","Je peux te demander quelque chose ?","shy"],
  ["hugo","Oui.","happy"],
  ["lea","Est-ce que… tu pourrais me faire un câlin ?","shy"],
  ["hugo","Viens là.","happy"],
  ["lea","Je suis bien là…","shy"],
  ["hugo","Moi aussi.","shy"],
  ["lea","J'aimerais que le temps s'arrête un peu.","shy"],
  ["hugo","Pourquoi ?","curious"],
  ["lea","Parce que je suis heureuse.","shy"],
  ["hugo","Alors profite du moment.","shy"]
 ]},
 {title:"LA RÉVÉLATION",place:"Le parc - le lendemain",bg:"park",cast:["hugo","lea"],lines:[
  ["hugo","Salut.","happy"],
  ["lea","Coucou.","happy"],
  ["lea","Il faut que je te dise quelque chose.","worry"],
  ["hugo","Je t'écoute.","happy"],
  ["lea","Tu sais pourquoi je t'ai demandé de faire semblant d'être mon copain ?","worry"],
  ["hugo","Pour que Lucas te laisse tranquille.","neutral"],
  ["lea","Oui… Mais pas seulement.","shy"],
  ["hugo","Comment ça ?","curious"],
  ["lea","En réalité, je voulais surtout avoir une excuse pour me rapprocher de toi.","shy"],
  ["hugo","Quoi ?","shock"],
  ["lea","Je suis amoureuse de toi depuis longtemps, Hugo.","shy"],
  ["lea","Je pensais que si je te demandais directement de sortir avec moi, tu refuserais. Alors j'ai trouvé cette idée complètement stupide…","worry"],
  ["hugo","Léa…","shy"],
  ["lea","Je suis désolée de ne pas avoir été honnête dès le début.","sad"],
  ["hugo","Regarde-moi.","shy"],
  ["hugo","Tu sais que je suis amoureux de toi aussi ?","shy"],
  ["lea","Attends… Sérieusement ?","shock"],
  ["hugo","Oui. Depuis très longtemps.","shy"],
  ["lea","Mais pourquoi tu me l'as jamais dit ?","curious"],
  ["hugo","Pour exactement la même raison que toi. J'avais peur de te perdre.","shy"],
  ["lea","Donc… On est deux idiots ?","laugh"],
  ["hugo","Apparemment.","laugh"],
  ["lea","Est-ce que je peux me rapprocher ?","shy"],
  ["hugo","Autant que tu veux.","happy"],
  ["hugo","Je veux plus faire semblant avec toi. Je veux pouvoir te dire que tu me manques, te prendre dans mes bras et te dire que je t'aime sans avoir peur que ce soit bizarre.","shy"],
  ["lea","Alors fais-le…","shy"],
  ["hugo","Je t'aime, Léa.","shy"],
  ["lea","Je t'aime aussi, Hugo.","shy"]
 ]},
 {title:"LE PREMIER BAISER",place:"Le parc - juste après",bg:"park",cast:["hugo","lea"],lines:[
  ["lea","Je crois que je vais jamais oublier cette journée.","shy"],
  ["hugo","Moi non plus.","happy"],
  ["hugo","Quoi ?","sly"],
  ["lea","Rien…","shy"],
  ["hugo","Mais si, dis-moi.","sly"],
  ["lea","J'ai envie de faire quelque chose, mais j'ose pas.","shy"],
  ["hugo","Qu'est-ce que tu veux faire ?","curious"],
  ["lea","Je pense que tu sais déjà…","shy"],
  ["hugo","Tu veux que je t'embrasse ?","shy"],
  ["lea","Oui…","shy"],
  ["hugo","Je veux juste être sûr.","shy"],
  ["lea","Alors je te le confirme.","happy"],
  ["lea","Tu réfléchis trop.","laugh"],
  ["hugo","Je veux juste être sûr.","laugh"],
  ["lea","C'était… vraiment bien.","shy"],
  ["hugo","Ah ouais ?","sly"],
  ["lea","Oui, idiot !","laugh"],
  ["hugo","Alors on pourra recommencer.","happy"],
  ["lea","J'espère bien.","shy"],
  ["hugo","Cette fois, plus besoin de faire semblant.","shy"],
  ["lea","Plus jamais.","happy"]
 ]}
];
const movieDialogue=[];
const movieRanges=[];
let movieCursor=2.2;
for(let si=0;si<movieScenes.length;si++){
 const scene=movieScenes[si],start=movieCursor;
 scene.lines.forEach(([speaker,text,mood])=>{
  const duration=Math.max(2.5,Math.min(5.2,text.length/19));
  movieDialogue.push({scene:si,start:movieCursor,end:movieCursor+duration,speaker,text,mood});
  movieCursor+=duration+.22;
 });
 movieCursor+=2.6;
 movieRanges.push({scene:si,start,end:movieCursor,title:scene.title,place:scene.place});
}
window.SCENE_RANGES=movieRanges;
window.MOVIE_DURATION=movieCursor+2.8;

function roundedBox(x,y,w,h,r,color,stroke){
 X.beginPath();X.roundRect(x,y,w,h,r);X.fillStyle=color;X.fill();
 if(stroke){X.lineWidth=3;X.strokeStyle=stroke;X.stroke()}
}
function backgroundMovie(kind,t){
 if(kind==="school"){bg();return}
 if(kind==="courtyard"){
  const g=X.createLinearGradient(0,0,0,1080);g.addColorStop(0,"#8fd0f5");g.addColorStop(1,"#ffe6c7");
  X.fillStyle=g;X.fillRect(-1200,-500,4320,2100);
  X.fillStyle="#e9c39f";X.fillRect(-500,180,2900,520);
  X.fillStyle="#b9604b";X.fillRect(-550,140,3000,70);
  for(let i=0;i<10;i++){const x=-350+i*285;roundedBox(x,280,170,180,10,"#bfe3f2",INK);L([[x+85,280],[x+85,460]],5,INK);L([[x,370],[x+170,370]],5,INK)}
  X.fillStyle="#cdbfb5";X.fillRect(-1200,700,4320,1000);
  for(let y=760;y<1500;y+=100)L([[-1200,y],[3120,y]],3,"#b5a79f");
  for(const x of [-500,2250]){X.fillStyle="#8a5a3b";X.fillRect(x-18,470,36,260);E(x,420,130,140,"#6fb86a",INK)}
  roundedBox(590,675,760,36,12,"#a9703f",INK);roundedBox(640,710,660,100,14,"#bd8350",INK);
  return;
}
 const grad=X.createLinearGradient(0,0,0,1080);
 if(kind==="night"){grad.addColorStop(0,"#20213f");grad.addColorStop(1,"#4d3450")}
 else if(kind==="home"){grad.addColorStop(0,"#d4a47d");grad.addColorStop(1,"#704a54")}
 else if(kind==="park"){grad.addColorStop(0,"#8ac9ed");grad.addColorStop(1,"#d9e7b5")}
 else{grad.addColorStop(0,"#d9c8b9");grad.addColorStop(1,"#8b7778")}
 X.fillStyle=grad;X.fillRect(-1200,-500,4320,2100);
 if(kind==="hallway"){
  X.fillStyle="#d8c8bd";X.fillRect(-1000,-300,4000,1000);
  for(let i=-5;i<14;i++){const x=i*250;roundedBox(x,120,165,590,10,i%2?"#6798bb":"#7e9bc5",INK);for(let y=190;y<620;y+=100)roundedBox(x+22,y,120,8,4,"#d5e0e9",null)}
  X.fillStyle="#b7a59a";X.fillRect(-1200,720,4400,600);
  for(let y=780;y<1400;y+=90)L([[-1200,y],[3200,y]],3,"#a18d83");
 }else if(kind==="home"){
  for(let x=-900;x<3000;x+=430){X.fillStyle="#e1b58d";X.fillRect(x,-400,390,1150);L([[x+390,-400],[x+390,750]],5,"#b17f68")}
  roundedBox(-250,390,2420,470,55,"#526b91",INK);
  roundedBox(-170,560,2240,330,45,"#7188a8",INK);
  roundedBox(110,90,540,390,18,"#b9d8e3",INK);X.fillStyle="#f8d7a4";X.fillRect(130,110,500,350);
  L([[380,110],[380,460]],12,INK);L([[130,280],[630,280]],12,INK);
 }else if(kind==="night"){
  for(let i=0;i<30;i++){const x=(i*317)%3000-700,y=(i*173)%540-300;E(x,y,3,3,"#fff1c4",0)}
  roundedBox(1080,90,500,650,12,"#4b3546",INK);roundedBox(1120,130,420,610,8,"#a96e50",INK);
  roundedBox(120,250,650,420,15,"#51405a",INK);roundedBox(170,300,550,370,12,"#d5a77c",INK);
  X.fillStyle="#28243a";X.fillRect(-1200,740,4320,800);
 }else if(kind==="park"){
  for(const x of [-700,-250,250,850,1450,2050]){X.fillStyle="#76513c";X.fillRect(x,260,55,520);E(x+20,190,170,155,"#6eaa69",INK);E(x-65,245,110,90,"#80bd75",INK)}
  X.fillStyle="#9fbd7e";X.fillRect(-1200,720,4320,900);
  roundedBox(510,690,900,42,12,"#9a6038",INK);roundedBox(570,730,780,105,14,"#bd8050",INK);
  for(const x of [580,1340])roundedBox(x,790,45,190,10,"#76503a",INK);
 }
 if(kind==="night"||kind==="home")return;
}
function actor(id,o){
 X.save();X.translate(o.x,o.y);X.scale(o.scale||1,o.scale||1);X.translate(-o.x,-o.y);
 person(id,{...o,t:o.t, y:o.y, x:o.x});
 X.restore();
}
function subtitle(entry,t){
 const scene=movieScenes[entry.scene],fade=Math.min(1,(t-entry.start)/.18,(entry.end-t)/.18);
 X.save();X.setTransform(1,0,0,1,0,0);X.globalAlpha=Math.max(0,fade);
 roundedBox(90,30,1740,190,24,"rgba(25,20,42,.9)","#f5e8ff");
 X.textAlign="left";X.fillStyle="#f7c7e4";X.font="bold 27px sans-serif";
 const names={hugo:"HUGO",mathis:"MATHIS",lea:"LÉA",emma:"EMMA",lucas:"LUCAS",sarah:"SARAH",theo:"THÉO"};
 X.fillText(names[entry.speaker]||entry.speaker.toUpperCase(),130,78);
 X.fillStyle="#fff";X.font="28px sans-serif";
 const words=entry.text.split(" "),lines=[];let line="";
 for(const word of words){const test=line?line+" "+word:word;if(X.measureText(test).width>1600&&line){lines.push(line);line=word}else line=test}
 if(line)lines.push(line);
 X.fillText(lines[0]||"",130,110);if(lines[1])X.fillText(lines[1],130,145);if(lines[2])X.fillText(lines[2],130,180);
 X.restore();
}
function titleOverlay(scene,t,range){
 if(t<range.start+1.6){
  const a=Math.min(1,(t-range.start)/.3,(range.start+1.6-t)/.3);
  X.save();X.setTransform(1,0,0,1,0,0);X.globalAlpha=Math.max(0,a);
  roundedBox(180,390,1560,230,30,"rgba(31,24,49,.78)","#f2d5ee");
  X.textAlign="center";X.fillStyle="#fff";X.font="bold 58px sans-serif";X.fillText(scene.title,960,485);
  X.font="32px sans-serif";X.fillStyle="#f5c5dd";X.fillText(scene.place,960,555);
  X.restore();
 }
}
function drawMovie(t){
 if(t<movieRanges[0].start){
  X.setTransform(1,0,0,1,0,0);X.fillStyle="#242039";X.fillRect(0,0,1920,1080);
  X.textAlign="center";X.fillStyle="#fff";X.font="bold 78px sans-serif";
  X.fillText("ET SI TA CRUSH FAISAIT SEMBLANT",960,430);
  X.fillText("D'ÊTRE TA COPINE PENDANT 24 HEURES ?",960,535);
  X.fillStyle="#f5bfd7";X.font="bold 52px sans-serif";X.fillText("❤️",960,650);
  return;
 }
 const range=movieRanges.find(r=>t>=r.start&&t<r.end)||movieRanges[movieRanges.length-1];
 const scene=movieScenes[range.scene];
 const entry=movieDialogue.find(d=>t>=d.start&&t<d.end);
 const local=t-range.start;
 X.setTransform(1,0,0,1,0,0);X.save();
 const target=entry?({hugo:810,mathis:1120,lea:1120,emma:1510,lucas:1210,sarah:650,theo:1650}[entry.speaker]||960):960;
 const pan=960+(target-960)*.16+Math.sin(local*.22)*12;
 const zoom=scene.bg==="home"?.82:scene.cast.length>4?.76:1.04;
 X.translate(960,540);X.scale(zoom,zoom);X.translate(-pan,-540);
 backgroundMovie(scene.bg,t);
 let actors=[];
 if(range.scene===0){
  const approach=ease((local-25.1)/2.8);
  const mathisMove=ease((local-24.8)/2.5);
  actors=[["hugo",{x:780,y:960,scale:1.0,mood:"tired",phone:1,down:.5}],
   ["mathis",{x:1130+mathisMove*310,y:925,scale:.82,mood:local<24.8?"sly":"happy",look:local<24.8?-.2:1,walk:local>24.8&&local<27.4?.75:0}],
   ["lea",{x:1510-approach*390,y:960,scale:.9,mood:"happy",walk:local>25.1&&local<28?.8:0}],
   ... (local>24.7?[["emma",{x:1830-ease((local-24.7)/2.8)*180,y:925,scale:.72,mood:"happy",walk:local>24.7&&local<27.5?.7:0}]]:[])];
 }else if(range.scene===1){
  actors=[["hugo",{x:790,y:960,scale:1.0,sit:1,mood:"neutral"}],
   ["lea",{x:1110,y:960,scale:1.0,sit:1,mood:"shy"}]];
 }else if(range.scene===2){
  const hand=local>14?1:0;
  const walk=ease(local/14);
  const path=local<14?local*19:266;
  actors=[["hugo",{x:820+path,y:960,scale:1.0,walk:local<14?.85:0,mood:"shy"}],
   ["lea",{x:1100+path,y:960,scale:1.0,walk:local<14?.85:0,mood:"shy"}]];
  if(hand){actors[0][1].holdR=[[124,-268],[124,-208]];actors[1][1].holdL=[[-124,-268],[-124,-208]]}
 }else if(range.scene===3){
  actors=[["sarah",{x:520,y:900,scale:.76,mood:"sly"}],
   ["lea",{x:980,y:925,scale:.88,mood:"shy"}],
   ["lucas",{x:1530,y:900,scale:.84,mood:"sly"}],
   ["hugo",{x:760+(local>17?70:0),y:960,scale:.96,mood:"neutral"}]];
  if(local>18){actors[1][1].holdL=[[-124,-268],[-124,-208]];actors[3][1].holdR=[[124,-268],[124,-208]]}
 }else if(range.scene===4){
  actors=[["mathis",{x:440,y:960,scale:.68,sit:1,mood:"happy"}],
   ["sarah",{x:720,y:960,scale:.68,sit:1,mood:"happy"}],
   ["hugo",{x:1000,y:960,scale:.68,sit:1,mood:"shy"}],
   ["lea",{x:1280,y:960,scale:.68,sit:1,mood:"shy"}],
   ["emma",{x:1560,y:960,scale:.68,sit:1,mood:"happy"}],
   ["theo",{x:1810,y:960,scale:.62,sit:1,mood:"happy"}]];
 }else if(range.scene===5){
  const hug=ease((local-30.5)/2.2);
  actors=[["hugo",{x:820+40*hug,y:960,scale:1.0,mood:"shy",lean:.025*hug}],
   ["lea",{x:1100-40*hug,y:960,scale:1.0,mood:"shy",lean:-.025*hug}]];
  if(local>31){
   actors[0][1].holdR=[[105,-315],[100,-342]];
   actors[1][1].holdL=[[-105,-315],[-100,-342]];
  }
 }else if(range.scene===6){
  actors=[["hugo",{x:770,y:960,scale:.96,sit:1,mood:"shy"}],
   ["lea",{x:1150,y:950,scale:.94,sit:1,mood:"shy"}]];
  if(local>36){actors[0][1].holdR=[[125,-300],[135,-260]];actors[1][1].holdL=[[-125,-300],[-135,-260]]}
 }else{
  actors=[["hugo",{x:880,y:960,scale:1.0,sit:1,mood:local>12?"shy":"happy"}],
   ["lea",{x:1080,y:960,scale:1.0,sit:1,mood:local>12?"shy":"happy"}]];
  if(local>15&&local<18.5){actors[0][1].closed=1;actors[1][1].closed=1;actors[0][1].lean=.06;actors[1][1].lean=-.06}
  if(local>20){actors[0][1].holdR=[[120,-270],[110,-210]];actors[1][1].holdL=[[-120,-270],[-110,-210]]}
 }
 actors=actors.map(([id,o])=>[id,{...o,t,x:o.x,y:o.y,look:id==="hugo"?1:id==="lea"?-1:0}]);
 for(const [id,o] of actors.sort((a,b)=>a[1].y-b[1].y)){
  if(entry&&entry.speaker===id)o.talk=1;
  else o.talk=0;
  if(entry&&entry.speaker===id)o.mood=entry.mood;
  actor(id,o);
 }
 if(range.scene===5&&local>8&&local<25){
  const k=Math.min(1,(local-8)/2);X.save();X.globalAlpha=k*.9;X.fillStyle="#ff5c86";
  for(let i=0;i<3;i++){const x=940+i*45,y=330-Math.sin(t*2+i)*18;X.font="bold 68px sans-serif";X.fillText("♥",x,y)}
  X.restore();
 }
 if(range.scene===7&&local>15&&local<23){
  X.save();X.globalAlpha=Math.min(1,(local-15)/.5,(23-local)/1.2);X.fillStyle="#ff5c86";X.font="bold 110px sans-serif";X.fillText("♥",915,300);X.restore();
 }
 X.restore();
 titleOverlay(scene,t,range);
 if(entry)subtitle(entry,t);
 if(t>=window.MOVIE_DURATION-2.8){
  X.save();X.setTransform(1,0,0,1,0,0);X.fillStyle="rgba(25,20,42,.82)";X.fillRect(0,0,1920,1080);
  X.textAlign="center";X.fillStyle="#fff";X.font="bold 100px sans-serif";X.fillText("FIN",960,500);
  X.font="bold 54px sans-serif";X.fillStyle="#f5bfd7";X.fillText("Cette fois, plus besoin de faire semblant. ❤️",960,590);X.restore();
 }
}
window.draw=drawMovie;
