// shots : scène 2, le banc (suite directe, sans coupure)
window.draw=function(t){
 X.setTransform(1,0,0,1,0,0);X.save();cam(960,540,1);bg();
 const B=(a,b)=>t>=a&&t<b,mv=(a,b)=>ease((t-a)/(b-a)),W=(a,b)=>t>a&&t<b?Math.min(1,(t-a)*3,(b-t)*3):0,T=t+50;
 const hw=mv(1.2,6),sitH=mv(6.1,6.9);
 const H={x:lerp(805,-1760,hw),y:960,s:1,t:T,walk:W(1.2,6),look:t<1.1?.8:t<6?-1.4:0,mood:'',blush:t<5?.8:0,sit:sitH};
 const sitL=t<70?mv(20.4,21.4):t<74.8?1-.55*mv(70,70.8):.45+.55*mv(74.8,75.8);
 const L_={x:t<5?1135:lerp(-700,-1450,mv(8.4,11.6))-30*mv(19.4,20.4),y:960,s:1,t:T,walk:W(8.4,11.6)||W(19.4,20.4)*.6,look:t<5?-.9:-.9,blush:t<5?.8:.15,mood:'',sit:t<5?0:sitL};
 const M={x:1450,y:890,s:.78,t:T,look:-.9,mood:t<2.5?'laugh':'sly'},E_={x:1690,y:895,s:.8,t:T,look:-.9,mood:t<2.5?'laugh':''};
 if(B(.3,1.2))H.wave=1;
 if(B(6.9,13)){H.phone=1;H.down=1;H.look=.1}
 if(B(11.6,13)){L_.talk=t>11.7&&t<12.7;L_.mood='shy'}
 if(t>=13){H.look=.9}
 if(B(13,15)){H.talk=t>13.6&&t<14.5;L_.mood=''}
 if(B(15,17.2)){Object.assign(L_,{mood:'shy',talk:t<16.7,blush:.6})}
 if(B(17.2,19.4)){H.talk=t<18.7}
 if(B(21.4,23)){Object.assign(L_,{down:1,lap:1,look:-.2,mood:'shy'})}
 if(B(23,25.8)){Object.assign(H,{mood:'worry',talk:t<25.3});Object.assign(L_,{down:1,lap:1,look:-.2,mood:'shy'})}
 if(B(25.8,29.6)){Object.assign(L_,{mood:'shy',talk:t>26&&t<29.2,lap:1,down:t<27.5?.8:0,blush:.5})}
 if(B(29.6,31.6)){H.talk=t>29.8&&t<31;L_.lap=1;L_.mood='shy'}
 if(B(31.6,36.2)){Object.assign(L_,{mood:'skeptic',talk:t>31.8&&t<35.8})}
 if(B(36.2,38.6)){Object.assign(H,{mood:'worry',talk:t>36.8&&t<38,down:.9,look:.2})}
 if(B(38.6,44.2)){Object.assign(L_,{mood:'skeptic',talk:t>39&&t<43.8,down:t<39.6?.9:0})}
 if(B(44.2,47.6)){Object.assign(H,{mood:'skeptic',talk:t>44.4&&t<47.2})}
 if(B(47.6,50.6)){L_.talk=t>47.9&&t<50.2}
 if(B(50.6,56)){Object.assign(L_,{mood:'shy',blush:.7,talk:t>53.2&&t<55.5,down:t<52.8?1:0,lap:1})}
 if(B(56,57.4)){H.talk=t<56.8;L_.mood='shy';L_.blush=.7;L_.lap=1}
 if(B(57.4,61.4)){Object.assign(L_,{mood:'shy',blush:1,talk:t>57.6,lap:1})}
 if(B(61.4,63.8)){Object.assign(L_,{mood:'shy',blush:1,lap:1,down:.6});H.mood=t>61.9?'shock':'';H.look=t<62.6?0:1.2}
 if(B(63.8,66.4)){Object.assign(H,{mood:'shock',talk:t>64&&t<65.8,blush:1,look:1.2});Object.assign(L_,{mood:'shy',blush:1,lap:1})}
 if(B(66.4,70)){Object.assign(L_,{mood:'worry',blush:1,talk:t<69.7,down:.8,look:-.1});H.mood='';H.blush=.6}
 if(B(70,71.2)){Object.assign(L_,{mood:'worry',blush:1,look:.7});H.blush=.6}
 if(B(71.2,73)){Object.assign(H,{mood:'shock',talk:t<72.4,blush:.6,reach:1});Object.assign(L_,{mood:'worry',blush:1})}
 if(B(73,76.2)){Object.assign(H,{talk:t<74.6,blush:.9,reach:1});Object.assign(L_,{mood:t<74?'worry':'',blush:1})}
 if(B(76.2,78.4)){Object.assign(L_,{mood:'shock',talk:t>76.4&&t<77.6,blush:1});H.blush=.7}
 if(B(78.4,82.6)){H.talk=t<82.2;H.blush=.7;L_.blush=.8}
 if(B(82.6,86.2)){Object.assign(L_,{talk:t>82.8&&t<85.8,blush:1});H.blush=.9}
 if(B(86.2,88.2)){L_.blush=H.blush=1;L_.mood=H.mood='shy'}
 if(B(88.2,92)){Object.assign(H,{mood:'shy',talk:t<91.6,blush:1,down:t<89.4?.7:0});L_.blush=1}
 if(B(92,94.2)){Object.assign(L_,{mood:'shy',blush:1,talk:t<93.6});H.blush=1}
 if(t>=94.2){H.blush=L_.blush=1;L_.look=t<95.5?-.9:.9;H.look=.9;L_.down=t>95.5?.5:0}
 const all=[['hugo',H],['lea',L_]]; if(t<7)all.push(['emma',E_],['mathis',M]);
 for(const [id,o] of all.sort((p,q)=>p[1].y-q[1].y)){X.save();X.translate(o.x,o.y);X.scale(o.s,o.s);X.translate(-o.x,-o.y);person(id,o);X.restore()}
 // sac de Léa : porté puis posé à ses pieds
 if(t>=8.4){const p=mv(21.5,22.3),x=lerp(L_.x+125,-1310,p),y=lerp(760+95*L_.sit,925,p);L([[x-28,y-35],[x,y-75],[x+28,y-35]],12,INK);R(x-55,y-45,110,95,28,'#ff7f9d',7);R(x-30,y-5,60,32,10,'#e5607f',5)}
 if(B(64.1,66))mark(-1900,470,.7*ease((t-64.1)/.2),'?!','#ffd23f');
 X.restore();
};
