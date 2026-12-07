// shots : scène 3 v2, le couloir (suite directe de la scène 2, t = 98 + u)
const spd=x=>x<3?0:x<3.9?520*ease((x-3)/.9):x<7.1?520:x<8.3?lerp(520,150,ease((x-7.1)/1.2)):150;
const Dtab=[0];{let d=0;for(let i=1;i<=7200;i++){d+=spd(i*.01)*.01;Dtab.push(d)}}
const Dat=u=>Dtab[Math.min(7200,Math.max(0,Math.round(u*100)))];
const CK=[[0,1.45,620],[1.5,1.3,610],[2.2,1.35,640],[3.2,1.1,560],[6.6,1.05,540],[8.2,1.5,520],[22,1.55,520],[24,1.7,505],[26,1.6,510],[28,1.7,540],[30.5,1.8,600],[32.5,1.85,610],[44,1.85,610],[45.5,1.75,560],[56,1.7,540],[58.8,1.4,500],[60.5,1.4,470],[64,1.5,510],[66,1.3,520],[68,1.1,540]];
function ck(u){let i=0;while(i<CK.length-2&&u>CK[i+1][0])i++;const a=CK[i],b=CK[i+1],p=ease((u-a[0])/(b[0]-a[0]));return [lerp(a[1],b[1],p),lerp(a[2],b[2],p)]}
const bigHeart=(x,y,k,a)=>{X.save();X.translate(x,y);X.scale(k,k);X.globalAlpha=a;X.beginPath();X.moveTo(0,36);X.bezierCurveTo(-82,-22,-38,-78,0,-34);X.bezierCurveTo(38,-78,82,-22,0,36);P('#ff4d7d',8);X.beginPath();X.ellipse(-26,-30,10,16,.5,0,7);X.fillStyle='rgba(255,255,255,.55)';X.fill();X.restore()};
// clés du bras droit de Léa pour attraper le sac : [temps, fin, milieu]
const BK=[[1.55,[112,-208],[108,-275]],[2.05,[105,-173],[101,-254]],[2.15,[105,-173],[101,-254]],[2.8,[135,-262],[128,-300]],[3.3,[74,-318],[100,-332]]];
function bagArm(u){if(u<1.55||u>3.4)return null;let i=0;while(i<BK.length-2&&u>BK[i+1][0])i++;const a=BK[i],b=BK[i+1],p=ease((u-a[0])/(b[0]-a[0]));
 return [[lerp(a[2][0],b[2][0],p),lerp(a[2][1],b[2][1],p)],[lerp(a[1][0],b[1][0],p),lerp(a[1][1],b[1][1],p)]]}
window.draw=function(t){
 const u=t-98,T=t+50,MV=(a,b)=>ease((u-a)/(b-a));
 const HX=-1760-Dat(u),sp=280-30*MV(59.2,60.3),LX=HX+sp,vv=spd(u),w=vv>2?Math.min(1,.3+vv/420):0;
 const hop=u>60.3&&u<60.75?26*Math.sin((u-60.3)/.45*Math.PI):0;
 const leanH=u>.3&&u<1.35?.2*Math.sin((u-.3)/1.05*Math.PI):0;
 let leanL=0;
 if(u<.55)leanL=0;else if(u<1.55)leanL=.2*Math.sin((u-.55)*Math.PI);else if(u<2.05)leanL=.38*ease((u-1.55)/.5);else if(u<2.2)leanL=.38;else if(u<2.9)leanL=.38*(1-ease((u-2.2)/.7));
 leanL+=-.08*MV(59.2,60.3);
 const glance=u>5.2&&u<6.2;
 const H={x:HX,y:960-hop,s:1,t:T,walk:w,look:u<2.9?.9:u<8.2?(glance?.9:-.7):.9,mood:'',blush:u<7?1:.8,sit:1-MV(.3,1.35),nog:1,lean:leanH};
 const L_={x:LX,y:960,s:1,t:T,walk:w,look:u<1.6?.9:u<2.5?.6:u<3.2?-.9:u<8.2?(glance?-.9:-.7):-.9,down:u<1.4?.5:(u>=1.55&&u<2.5)?.9:0,blush:u<7?1:.8,mood:'',sit:1-MV(.55,1.55),nog:-1,lean:leanL};
 const S=(o,a,b,v)=>{if(u>=a&&u<b)Object.assign(o,v)};
 S(L_,8.5,14,{talk:1});
 S(H,14.8,17.4,{talk:1,mood:'sly'});
 S(L_,18.2,23,{talk:1,mood:'sly'});S(L_,21.8,26,{blush:1});
 S(H,23.8,25,{talk:1,mood:'shock',blush:1});
 S(L_,26,28.2,{talk:1,mood:'shy',blush:1,down:.4});
 S(H,28.4,37.4,{mood:'shy',down:.8,look:.5,blush:1});S(H,31,32.6,{talk:1});
 S(L_,33.4,39.6,{mood:'shy',down:.8,look:-.5,blush:1});S(L_,33.4,34.6,{talk:1});
 S(H,37.4,44,{mood:'shy',down:.7,look:.5,blush:1});S(H,37.4,38.8,{talk:1});
 S(L_,39.6,44,{mood:'shy',down:.7,look:-.5,blush:1});S(L_,39.6,40.6,{talk:1});
 S(L_,44,47,{mood:'shy',down:.3,look:-.9,blush:1});S(L_,44.2,46.4,{talk:1});
 S(H,44,47.2,{mood:'shy',look:.9,blush:1});
 S(H,47.2,50.8,{mood:'sly',look:.9,blush:1});S(H,47.2,50,{talk:1});
 S(L_,50.8,53,{mood:'sly',look:-.9,blush:1});S(L_,50.8,52.4,{talk:1});
 S(H,53.4,57,{mood:'shy',blush:1,down:.3});S(H,53.4,56.4,{talk:1});
 S(L_,57.2,58.8,{talk:1,mood:'shy',blush:1,down:.4,look:-.6});
 // fin : Léa pose sa tête sur l'épaule de Hugo, saut de cœur
 S(L_,58.8,59.4,{look:-.9,blush:1});S(H,58.8,59.4,{look:.9,blush:1});
 S(H,59.4,60.3,{mood:'shy',look:.9,blush:1});S(L_,59.4,60.25,{mood:'shy',look:-.9,blush:1});
 S(L_,60.25,64.4,{mood:'shy',closed:1,blush:1});
 S(H,60.3,61.1,{mood:'shock',look:.5,blush:1});
 S(H,61.1,64.5,{mood:'shy',look:-.55,down:.35,blush:1});
 S(L_,64.4,70,{mood:'',look:-.7,blush:1});
 S(H,64.5,66,{mood:'shy',look:.9,blush:1});S(H,66,70,{mood:'',look:-.7,blush:1,down:.1});
 const hd=MV(59.4,60.4);if(u>=59.4){L_.hdx=-45*hd;L_.hdy=40*hd;L_.hrot=-.35*hd}
 const bst=u<60.3?0:u<60.42?ease((u-60.3)/.12):u<62.2?1:u<65?1-ease((u-62.2)/2.8):0;H.redhead=bst;
 // mains
 const ap=MV(31,34.4),aL=MV(33.4,34.6),cc=MV(40.6,43),sq=u>53&&u<54.6?Math.sin((u-53)/1.6*Math.PI):0;
 const eH=lerp(112,124,ap)+cc*24+sq*4,hyy=-208-4*ap;
 if(u>=31)H.holdR=[[lerp(108,124,ap)+cc*14,-268],[eH,hyy]];
 const gap=lerp(56,40,aL)*(1-cc)+2*cc;
 if(u>=33.4){const th=leanL,c=Math.cos(th),s=Math.sin(th),wx=HX+eH+gap-LX,wy=hyy-hop;
  const lx=wx*c+wy*s,ly=-wx*s+wy*c;L_.holdL=[[(lx-62)/2-12,-268],[lx,ly]]}
 // sac
 const arm=bagArm(u);if(arm){L_.holdR=arm}
 const [z,cy]=ck(u),cx=(HX+LX)/2;window.CAMS={cx,cy,z};window.CX=cx;
 X.setTransform(1,0,0,1,0,0);X.save();cam(0,0,0);bg();
 const order=u>=59.2?[['lea',L_],['hugo',H]]:[['hugo',H],['lea',L_]];
 for(const [id,o] of order)person(id,o);
 // position du sac : au sol, dans la main, puis sur l'épaule
 {const hp=SPR['lea1e']?SPR['lea1e'].x:[112,-208],c=Math.cos(leanL),s=Math.sin(leanL);
  const hand=[LX+hp[0]*c-hp[1]*s,960+hp[0]*s+hp[1]*c];
  const ph=T*5,phi=-.1*(vv/520)+.11*w*Math.sin(ph+.7),car=Math.sin(u*7)*.07*(1-MV(2.7,3));
  const floor=[-1310,925],carried=[hand[0]+75*Math.sin(car),hand[1]+75*Math.cos(car)];
  const hang=[LX+100+170*Math.sin(phi),650+170*Math.cos(phi)];
  const a=MV(2.0,2.2),b=MV(2.9,3.4);
  let bx=lerp(floor[0],carried[0],a),by=lerp(floor[1],carried[1],a);bx=lerp(bx,hang[0],b);by=lerp(by,hang[1],b);
  const ang=lerp(lerp(0,car,a),phi,b);
  if(u>=1.0){X.save();X.translate(bx,by);X.rotate(ang);
   if(a>0)L([[-40,-60],[0,-95],[40,-60]],0.1,INK);
   L([[-28,-35],[0,-75],[28,-35]],12,INK);R(-55,-45,110,95,28,'#ff7f9d',7);R(-30,-5,60,32,10,'#e5607f',5);X.restore();
   if(b>.05){X.save();X.globalAlpha=Math.min(1,b*2);L([[LX+58,960-330],[bx+Math.sin(ang)*75,by-Math.cos(ang)*75]],8,INK);X.restore()}}
  else{L([[-1310-28,925-35],[-1310,925-75],[-1310+28,925-35]],12,INK);R(-1310-55,925-45,110,95,28,'#ff7f9d',7);R(-1310-30,925-5,60,32,10,'#e5607f',5)}}
 // trois gros cœurs au-dessus de Hugo
 for(let i=0;i<3;i++){const d=u-(60.35+.07*i);if(d<0||d>1.2)continue;
  const pp=Math.min(1,d/.2),k=1.35*pp*(1+.25*Math.sin(pp*Math.PI))*(d>.7?1-.35*(d-.7)/.5:1),a=d<.7?1:Math.max(0,1-(d-.7)/.5);
  bigHeart(HX+(i-1)*105,(i==1?205:255)-hop-d*30,k,a)}
 X.restore();
};
