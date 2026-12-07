<script>
// rendu "volume" : calques, ombres de forme, liseré de lumière, profondeur de champ
{
const main=X,mk=()=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;return c.getContext('2d')};
const A=mk(),S=mk(),B=mk(),person0=person,bg0=bg,phone0=phoneShot,draw0=window.draw;
const wipe=c=>{c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.filter='none';c.clearRect(0,0,1920,1080)};
function shade(dx,dy,col,blur,mode,alpha){
 wipe(S);S.drawImage(A.canvas,0,0);S.globalCompositeOperation='source-in';S.fillStyle=col;S.fillRect(0,0,1920,1080);
 S.globalCompositeOperation='destination-out';S.filter=`blur(${blur}px)`;S.drawImage(A.canvas,dx,dy);
 A.save();A.setTransform(1,0,0,1,0,0);A.globalCompositeOperation=mode;A.globalAlpha=alpha;A.drawImage(S.canvas,0,0);A.restore();
}
person=(id,o)=>{
 const m=main.getTransform(),z=m.a;wipe(A);A.setTransform(m);X=A;person0(id,o);X=main;
 shade(-34*z,-26*z,'#7a3f78',12*z,'source-atop',.55);
 shade(11*z,9*z,'#fff1cf',3*z,'source-atop',.85);
 main.save();main.setTransform(1,0,0,1,0,0);main.shadowColor='rgba(45,20,60,.38)';main.shadowBlur=30;main.shadowOffsetX=22;main.shadowOffsetY=14;main.drawImage(A.canvas,0,0);main.restore();
};
bg=()=>{
 const m=main.getTransform();wipe(B);B.setTransform(m);X=B;bg0();X=main;
 main.save();main.setTransform(1,0,0,1,0,0);main.filter=`blur(${Math.max(1,(m.a-1)*11)}px) saturate(1.1) brightness(.93)`;main.drawImage(B.canvas,-12,-8,1944,1096);main.restore();
};
window.draw=t=>{
 draw0(t);main.save();main.setTransform(1,0,0,1,0,0);
 main.globalCompositeOperation='soft-light';let g=main.createLinearGradient(1920,0,0,1080);g.addColorStop(0,'#ffb35c');g.addColorStop(1,'#4b3a9a');main.fillStyle=g;main.fillRect(0,0,1920,1080);
 main.globalCompositeOperation='screen';g=main.createRadialGradient(1500,60,0,1500,60,900);g.addColorStop(0,'rgba(255,200,120,.38)');g.addColorStop(1,'rgba(255,200,120,0)');main.fillStyle=g;main.fillRect(0,0,1920,1080);
 main.globalCompositeOperation='source-over';g=main.createRadialGradient(960,500,500,960,540,1150);g.addColorStop(0,'rgba(20,8,35,0)');g.addColorStop(1,'rgba(20,8,35,.5)');main.fillStyle=g;main.fillRect(0,0,1920,1080);
 main.restore();
};
}
</script>
