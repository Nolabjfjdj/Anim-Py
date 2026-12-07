// shots : scène 3, le couloir (suite directe de la scène 2, t = 98 + u)
const spd=x=>x<1.6?0:x<2.6?480*ease(x-1.6):x<6.2?480:x<7.6?lerp(480,150,ease((x-6.2)/1.4)):150;
const Dtab=[0];{let d=0;for(let i=1;i<=7000;i++){d+=spd(i*.01)*.01;Dtab.push(d)}}
const Dat=u=>Dtab[Math.min(7000,Math.max(0,Math.round(u*100)))];
const CK=[[0,1.45,620],[1.5,1.25,600],[2.6,1.0,540],[6.6,1.05,540],[8.2,1.5,520],[22,1.55,520],[24,1.7,505],[26,1.6,510],[28,1.7,540],[30.5,1.8,600],[32.5,1.85,610],[44,1.85,610],[45.5,1.75,560],[56,1.7,540],[58.8,1.5,520],[60.5,1.2,540],[66,1.05,540]];
function ck(u){let i=0;while(i<CK.length-2&&u>CK[i+1][0])i++;const a=CK[i],b=CK[i+1],p=ease((u-a[0])/(b[0]-a[0]));return [lerp(a[1],b[1],p),lerp(a[2],b[2],p)]}
window.draw=function(t){
 const u=t-98,T=t+50,MV=(a,b)=>ease((u-a)/(b-a));
 const HX=-1760-Dat(u),LX=HX+280,vv=spd(u),w=vv>2?Math.min(1,.3+vv/420):0;
 const H={x:HX,y:960,s:1,t:T,walk:w,look:u<1.6?.9:u<8?.2:.9,mood:'',blush:u<7?1:.8,sit:1-MV(.3,1.35),nog:1};
 const L_={x:LX,y:960,s:1,t:T,walk:w,look:u<1.6?.9:u<8?-.2:-.9,down:u<1.4?.5:0,blush:u<7?1:.8,mood:'',sit:1-MV(.55,1.55),nog:-1};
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
 S(L_,58.8,70,{mood:'',look:.1,blush:1});S(H,58.8,70,{mood:'',look:.1,blush:1});
 const ap=MV(31,34.4),aL=MV(33.4,34.6),cc=MV(40.6,43),sq=u>53&&u<54.6?Math.sin((u-53)/1.6*Math.PI):0;
 if(u>=31)H.holdR=[[lerp(108,124,ap)+cc*14,-268],[lerp(112,124,ap)+cc*24+sq*4,-208-4*ap]];
 if(u>=33.4)L_.holdL=[[-lerp(108,114,aL)-cc*12,-268],[-(lerp(112,116,aL)+cc*16)-sq*4,-208-4*aL]];
 const [z,cy]=ck(u),cx=(HX+LX)/2;window.CAMS={cx,cy,z};window.CX=cx;
 X.setTransform(1,0,0,1,0,0);X.save();cam(0,0,0);bg();
 for(const [id,o] of [['hugo',H],['lea',L_]])person(id,o);
 {const p=MV(1.2,1.9),x=lerp(-1310,LX+130,p)+Math.sin(T*3)*3*p*(vv>2?1:0),y=lerp(925,805,p);
  if(p>0)L([[LX+58,960-330],[x-10,y-70]],9,INK);
  L([[x-28,y-35],[x,y-75],[x+28,y-35]],12,INK);R(x-55,y-45,110,95,28,'#ff7f9d',7);R(x-30,y-5,60,32,10,'#e5607f',5)}
 X.restore();
};
