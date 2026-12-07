"""s7.html -> s8_old.html (balancement de tête) -> s8.html (gestes occasionnels). Lancer depuis v/."""
s=open('s7.html').read()
old="Math.sin(t*1.1+o.x)*.018"
assert old in s
s=s.replace(old,"Math.sin(t*1.1+o.x)*.018*cl(t-4)")
open('s8_old.html','w').write(s)
lines=s.split("\n")
i=next(k for k,l in enumerate(lines) if "if(o.talk&&!o.mood.match(/laugh|panic/)&&s==-1)" in l)
lines[i]="""  if(o.talk&&!(o.mood||'').match(/laugh|panic/)){
   const bk=Math.floor(t/2.4),hh=Math.abs(Math.sin(bk*12.9898+(id=='hugo'?1:id=='lea'?2:id=='mathis'?3:4)*78.233)*43758.5453)%1;
   const ph=(t/2.4-bk);if(hh<.3&&ph>.12&&ph<.88){const v=Math.floor(hh*100)%4,arm=(v==3)?1:-1;
    if(s==arm){const P=[[[-135,-282],[-168,-335]],[[-118,-250],[-128,-292]],[[-150,-322],[-176,-385]],[[140,-285],[190,-318]]][v];
     if(!(arm==1&&o.phone)){mid=P[0];end=P[1]}}}}"""
open('s8.html','w').write("\n".join(lines))
print("s8.html écrit")
