// shots : fin de la scène 1
window.draw=function(t){
 X.setTransform(1,0,0,1,0,0);X.save();cam(960,540,1);bg();
 const B=(a,b)=>t>=a&&t<b,mv=(a,b)=>ease((t-a)/(b-a)),W=(a,b)=>t>a&&t<b?Math.min(1,(t-a)*3,(b-t)*3):0;
 // Léa et Emma arrivent de loin
 const a=mv(1,3.2),step=mv(8.2,9.6),m=mv(.3,2);
 const L_={x:lerp(2050,1170,a)-step*35,y:lerp(935,960,a),s:lerp(.86,1,a),t,walk:Math.max(W(1,3.2),W(8.2,9.6)*.6),look:-.7};
 const E_={x:lerp(2200,1690,a),y:lerp(840,895,a),s:lerp(.5,.8,a),t,walk:W(1,3.2),look:-.5};
 const H={x:805,y:960,s:1,t,look:t<3.4?-.1:.8};
 const M={x:lerp(1150,1450,m),y:lerp(960,890,mv(.3,1.1)),s:lerp(1,.78,mv(.3,1.1)),t,walk:W(.3,2),look:t<.15?-.7:t<2.15?1.5:-.7,mood:'sly'};
 if(t<3){H.mood='';H.phone=0}
 if(B(3,4.8)){Object.assign(L_,{mood:'',talk:t<4.5,wave:1});H.mood=t>3.6?'shock':''}
 if(B(4.8,6)){H.mood='shock';H.blush=1;L_.mood=''}
 if(B(6,8.4)){Object.assign(H,{mood:'',talk:t<7.9,blush:1,wave:t>6.8?1:0})}
 if(B(9.6,11.5)){L_.talk=t>9.8&&t<11;H.mood='';H.blush=.7}
 if(B(11.5,13.6)){H.talk=t<13;H.blush=.5}
 if(B(13.6,16.6)){L_.talk=t>13.8&&t<16.2}
 if(B(16.6,20)){Object.assign(H,{mood:'tired',talk:t>16.8&&t<19.6,down:.4})}
 if(B(20,23.4)){Object.assign(L_,{mood:'worry',talk:t>20.3&&t<23});H.mood=t<21.5?'tired':''}
 if(B(23.4,26)){Object.assign(H,{mood:'sly',talk:t>23.6&&t<25.6});L_.mood=t>24.8?'shy':'worry';L_.blush=t>24.8?1:0}
 if(B(26,29.6)){Object.assign(L_,{mood:'shy',blush:1,talk:t>26.2&&t<29.2,down:t<27.5?.7:0});H.mood='sly'}
 if(B(29.6,50)){L_.blush=1;L_.mood=t<31.8?'shy':'';H.blush=.8;H.talk=t>29.8&&t<31.4}
 if(t<.8){Object.assign(H,{mood:'shy',blush:1,look:.5});M.look=-1}
 // Mathis et Emma
 if(t>=31.8){E_.look=-.9;M.look=.9}
 if(B(31.8,33.6)){M.mood='sly';E_.mood='sly'}
 if(B(33.6,36.8)){Object.assign(M,{mood:'sly',talk:t>33.8&&t<36.4,whisper:1,lean:.09});E_.mood=''}
 if(B(36.8,40)){Object.assign(E_,{mood:t<39?'':'laugh',talk:t>37&&t<39,whisper:t<39?-1:0,blush:.4});M.mood='sly'}
 if(t>=40){L_.look=H.look=t<47?.9:L_.look;L_.mood=t<47?'skeptic':'';H.mood='';H.blush=.4;L_.blush=.4;M.look=E_.look=-.9}
 if(B(40,42.8)){L_.talk=t>40.3&&t<42.4;M.mood=E_.mood='shock'}
 if(B(42.8,44.7)){Object.assign(E_,{mood:'',talk:t<44.2});M.mood='sly'}
 if(B(44.7,47)){Object.assign(M,{mood:'laugh',talk:t<46.6});E_.mood='laugh'}
 if(t>=47){M.mood='laugh';E_.mood='laugh';H.look=.8;L_.look=-.8+Math.sin((t-47)*7)*.55*Math.max(0,1-(t-47)/2);L_.blush=.8;H.blush=.8}
 if(t<31.8||t>=40){H.look=H.look??.8}
 for(const [id,o] of [['emma',E_],['mathis',M],['hugo',H],['lea',L_]].sort((p,q)=>p[1].y-q[1].y)){
  X.save();X.translate(o.x,o.y);const turn=id=='mathis'?[.25,2.1].reduce((v,c)=>{const p=(t-c)/.36+.5;return p>0&&p<1?1-.8*Math.sin(p*Math.PI):v},1):1;X.scale(o.s*turn,o.s);X.translate(-o.x,-o.y);person(id,o);X.restore()}
 if(B(4.9,5.9))mark(660,320,.8*ease((t-4.9)/.2),'!','#ffd23f');
 if(B(34,39.6))mark(1580,330+Math.sin(t*4)*8,.55,'psst…','#fff');
 X.restore();
};
