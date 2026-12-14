#!/usr/bin/env python3
"""Vérifications automatiques d'AnimPy.js (Playwright/Chromium). usage : python3 tests/run_tests.py [dossier_sortie]
Teste : erreurs JS, chaque animation de la démo, sauts de position, déterminisme, FPS 24/30/60, yeux, câlins (géométrie),
lip-sync, absence de timers dans la bibliothèque. Écrit tests/out/rapport.json + captures."""
import sys, os, json, re, asyncio
from playwright.async_api import async_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, 'tests', 'out')
os.makedirs(out, exist_ok=True)
report = {'checks': [], 'animations': {}}
def check(name, ok, detail=''):
    report['checks'].append({'name': name, 'ok': bool(ok), 'detail': detail}); print(('OK   ' if ok else 'FAIL ') + name + (' — ' + str(detail) if detail else ''))

JS_SAMPLE = """
(args) => {
  const [fps] = args, D = window.__demo, W = D.world, res = {frames:0, nan:0, maxJump:0, maxJumpWhat:'', clampedFrames:0, minEyes:1, closedFrames:0};
  const dt = 1/fps, N = Math.ceil(D.total*fps); let prev=null;
  const keys=(P,id)=>{const S=P[id]; const pts={X:S.X, hx:S.X+S.head.x*S.S, hy:S.Y+S.head.y*S.S};
    ['L','R'].forEach(s=>{const a=S.arms[s]; pts['h'+s+'x']=S.X+a.hand.x*S.S; pts['h'+s+'y']=S.Y+a.hand.y*S.S; pts['e'+s+'x']=S.X+a.elbow.x*S.S; pts['e'+s+'y']=S.Y+a.elbow.y*S.S;});
    ['L','R'].forEach(s=>{const l=S.legs[s]; pts['f'+s+'x']=S.X+l.foot.x*S.S; pts['f'+s+'y']=S.Y+l.foot.y*S.S;}); return pts;};
  for(let i=0;i<=N;i++){
    const t=i*dt, P=W.solve(t); res.frames++;
    for(const id of ['hugo','lea']){
      const S=P[id], pts=keys(P,id);
      for(const k in pts){ if(!isFinite(pts[k])) res.nan++; }
      const m=S.mouth; for(const k of ['open','w','round','teeth','smile']) if(!isFinite(m[k])) res.nan++;
      for(const k of ['open','gx','gy']) if(!isFinite(S.eyes[k])) res.nan++;
      if(S.arms.L.clamped||S.arms.R.clamped) res.clampedFrames++;
      if(S.eyes.open<0.15) res.closedFrames++;
      res.minEyes=Math.min(res.minEyes,S.eyes.open);
      if(prev){ for(const k in pts){ const dd=Math.abs(pts[k]-prev[id][k]); if(dd>res.maxJump){res.maxJump=dd;res.maxJumpWhat=id+':'+k+'@'+t.toFixed(3);} } }
    }
    prev={hugo:keys(P,'hugo'),lea:keys(P,'lea')};
  }
  return res;
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1500,'height':900})
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
        await pg.goto('file://' + root + '/demo/index.html'); await pg.wait_for_timeout(400)
        check('Page démo chargée sans erreur JS', not errs, errs[:3])
        tabs = await pg.evaluate("window.__demo.TABS.map(t=>t.id)")
        total_anims = 0; bad = []
        for tid in tabs:
            await pg.evaluate("id=>window.__demo.setTab(id)", tid)
            names = await pg.evaluate("()=>window.__demo.listFor(window.__demo.TABS.filter(t=>document.querySelector('#tabs .on').textContent===t.label)[0]||window.__demo.TABS[0]).map(a=>a.name)")
            # le tab actif est déterminé par setTab (interne) : on lit la liste via le select
            names = await pg.evaluate("()=>[...document.querySelectorAll('#sel option')].map(o=>o.value)")
            for n in names:
                await pg.evaluate("n=>window.__demo.select(n)", n)
                r24 = await pg.evaluate(JS_SAMPLE, [24]); r60 = await pg.evaluate(JS_SAMPLE, [60])
                dur = await pg.evaluate("window.__demo.total")
                key = tid + '/' + n
                report['animations'][key] = {'duree': round(dur,2), 'nan': r24['nan']+r60['nan'], 'maxJump60': round(r60['maxJump'],1), 'where60': r60['maxJumpWhat'], 'maxJump24': round(r24['maxJump'],1), 'brasEtires_60': r60['clampedFrames'], 'frames60': r60['frames']}
                total_anims += 1
                # un saut > 60 px entre deux images à 60 FPS (≈ 3600 px/s) = discontinuité
                if r24['nan'] or r60['nan'] or r60['maxJump'] > 60: bad.append((key, r60['maxJump'], r60['maxJumpWhat'], r60['nan']))
        check('Toutes les animations de la démo (%d) : valeurs finies, pas de saut > 60 px/image à 60 FPS' % total_anims, not bad, bad[:6])
        await b.close()

        # ---------- tests sur la bibliothèque seule (Node-like dans la page stage) ----------
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1920,'height':1080}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + root + '/tests/stage.html')
        # déterminisme : même t => même image, quel que soit l'ordre d'évaluation
        r = await pg.evaluate("""()=>{
          const w=mk(['hugo','lea'],[600,1300]); const [h,l]=w.list;
          AnimPy.play(h,'walk',{start:0.2,distance:300,duration:2}); AnimPy.say(h,'Salut, ça va ?',{start:0.5,duration:2});
          AnimPy.playPair(h,l,'hug',{start:3,duration:6}); AnimPy.expression(l,'shy',{start:1,duration:3});
          const hash=(t)=>{frame(t); const d=document.getElementById('c').getContext('2d').getImageData(0,0,1920,1080).data; let s=0; for(let i=0;i<d.length;i+=97) s=(s*31+d[i])>>>0; return s;};
          const ts=[0.4,1.3,2.2,3.7,5.1,6.6,8.9], a=ts.map(hash); frame(7.7); frame(0.1); const b=ts.slice().reverse().map(hash).reverse();
          return {a,b};}""")
        check('Déterminisme : même t ⇒ même image (ordre d\'évaluation inversé)', r['a'] == r['b'], r)
        # FPS : poses identiques aux instants communs (multiples de 1/120) quel que soit le rythme d'échantillonnage
        r = await pg.evaluate("""()=>{
          const w=mk(['hugo','lea'],[600,1300]); const [h,l]=w.list; AnimPy.playPair(h,l,'hug',{start:0.5}); AnimPy.say(h,'Je pense que tu sais déjà',{start:0.3,duration:2.4});
          const snap=(t)=>{const S=w.solve(t).hugo; return JSON.stringify([S.X,S.head.x,S.head.y,S.arms.R.hand.x,S.arms.R.hand.y,S.mouth.open,S.eyes.open].map(v=>+v.toFixed(6)));};
          const ref={}; for(let k=0;k<=720;k++){ref[k]=snap(k/120);} 
          let bad=0, n=0; for(const fps of [24,30,60]){ for(let i=0;i<=fps*6;i++){ const t=i/fps, k=Math.round(t*120); if(Math.abs(k/120-t)<1e-9){ n++; if(snap(t)!==ref[k]) bad++; } } }
          return {bad,n};}""")
        check('24/30/60 FPS : mêmes poses aux instants communs (%d comparaisons)' % r['n'], r['bad'] == 0, r)
        # yeux : jamais fermés durablement (scène de 40 s riche en émotions)
        r = await pg.evaluate("""()=>{
          const w=mk(['hugo','lea'],[760,1160]); const [h,l]=w.list; let t=0.5;
          ['happy','shy','love','embarrassed','surprised','sad','laugh','relief','worried','joy'].forEach((e,i)=>{AnimPy.expression(h,e,{start:t,duration:3.2,fadeIn:.5,fadeOut:.5});AnimPy.expression(l,e,{start:t+.4,duration:3.2});t+=3.6;});
          AnimPy.playPair(h,l,'hug_long',{start:t,duration:10}); t+=11; AnimPy.playPair(h,l,'tenderKiss',{start:t,duration:4.2}); t+=5;
          let closed=0,n=0,run=0,maxRun=0; const per={};
          for(let x=0;x<=t;x+=1/30){ const P=w.solve(x); for(const id of ['hugo','lea']){ n++; const c=P[id].eyes.open<0.2; if(c){closed++;} per[id]=per[id]||{run:0,max:0}; if(c){per[id].run++; per[id].max=Math.max(per[id].max,per[id].run);} else per[id].run=0; } }
          return {ratio:closed/n, maxRunFrames:Math.max(per.hugo.max,per.lea.max), seconds:t, longestClosedSec:Math.max(per.hugo.max,per.lea.max)/30};}""")
        check('Yeux : fermés %.1f %% du temps seulement, plus longue fermeture %.2f s' % (r['ratio']*100, r['longestClosedSec']), r['ratio'] < 0.12 and r['longestClosedSec'] < 3.0, r)
        # clignements indépendants et irréguliers
        r = await pg.evaluate("""()=>{ const w=mk(['hugo','lea'],[760,1160]); const [h,l]=w.list; const ev=(ch)=>{const o=[];let prev=0;for(let t=0;t<60;t+=1/60){const b=AnimPy.rig.blinkAmount(ch,t);if(b>0.9&&prev<=0.9)o.push(+t.toFixed(2));prev=b;}return o;};
           const a=ev(h),b=ev(l); const gaps=a.slice(1).map((x,i)=>x-a[i]); return {a:a.slice(0,8),b:b.slice(0,8),n:a.length,gmin:Math.min(...gaps),gmax:Math.max(...gaps),same:JSON.stringify(a)===JSON.stringify(b)};}""")
        check('Clignements : irréguliers (écarts %.1f–%.1f s) et indépendants entre personnages' % (r['gmin'], r['gmax']), (not r['same']) and r['gmax'] - r['gmin'] > 1.5 and r['n'] > 8, r)
        # câlins : géométrie
        r = await pg.evaluate("""()=>{
          const out={}; for(const type of ['hug','hug_long','hug_quick','hug_tight','hug_comfort','hug_reunion','hug_afterRevelation']){
            const w=mk(['hugo','lea'],[600,1300]); const [h,l]=w.list; AnimPy.playPair(h,l,type,{start:0.5});
            const d=w.list[0].clips[0].duration; let wrapOK=0,frames=0,wrapBad=0,minHead=1e9,maxTorsoOverlap=0,clamp=0, handsBehind=0;
            for(let t=0.5+d*0.5;t<0.5+d*0.7;t+=1/30){ const P=w.solve(t), A_=P.hugo, B=P.lea; frames++;
              // la main « proche » doit finir derrière/au bord du dos du partenaire, pas sur son ventre
              const dir=B.X>A_.X?1:-1, near=dir>0?'R':'L', hand=A_.arms[near].hand, hx=A_.X+hand.x*A_.S, hy=A_.Y+hand.y*A_.S;
              // critère indépendant de la cible : la main doit avoir dépassé l'axe du corps du partenaire (côté dos),
              // rester dans sa silhouette, entre les épaules et les hanches — jamais au centre du ventre
              const past=(hx-B.X)*dir, half=B.pts.shHalf*B.S;
              const sy=B.Y+B.pts.shL.y*B.S, hipy=B.Y+B.pts.hip.y*B.S;
              const onBack = past > 0.2*half && past < half+30 && hy>sy-10 && hy<hipy+10;
              if(onBack) wrapOK++; else wrapBad++;
              const hd=Math.hypot((A_.X+A_.head.x*A_.S)-(B.X+B.head.x*B.S),(A_.Y+A_.head.y*A_.S)-(B.Y+B.head.y*B.S)); minHead=Math.min(minHead,hd);
              if(A_.arms.L.clamped||A_.arms.R.clamped||B.arms.L.clamped||B.arms.R.clamped) clamp++; }
            out[type]={frames,wrapOK,wrapBad,minHeadDist:+minHead.toFixed(0),headDiam:+(2*60*1.5).toFixed(0),clampFrames:clamp}; }
          return out;}""")
        ok = all(v['wrapOK'] >= 0.95*v['frames'] and v['clampFrames'] == 0 and v['minHeadDist'] > 0.8*v['headDiam']*0.62 for k, v in r.items())
        check('Câlins : la main proche passe au bord du dos du partenaire (pas sur le ventre), bras jamais étirés, têtes non superposées', ok, r)
        report['hug_geometry'] = r
        # lip-sync
        r = await pg.evaluate("""()=>{
          const w=mk(['hugo'],[900]); const h=w.list[0]; const txt='Alors fais-le. Je t\\'aime aussi, Hugo. On est deux idiots ?';
          const items=AnimPy.visemesFromText(txt,{start:0,duration:6}); AnimPy.lipsync(h,items,{absolute:true});
          const seq=[]; let prevV=null; const shapes=new Set(); let openMax=0;
          for(let t=0;t<=7;t+=1/60){const S=w.solve(t).hugo.mouth; shapes.add([S.open.toFixed(1),S.w.toFixed(1),S.round.toFixed(1)].join('|')); openMax=Math.max(openMax,S.open);}
          // progression : la bouche à t proche de la fin est fermée, et la suite de visèmes n'est pas périodique
          const vs=items.map(i=>i.v).join(''); const e=w.solve(7.0).hugo.mouth.open; const mid=w.solve(items[3].s+0.02).hugo.mouth;
          // les 8 premiers visèmes != les 8 suivants (pas de boucle)
          const first=vs.slice(0,8), second=vs.slice(8,16);
          return {nItems:items.length, distinctShapes:shapes.size, closedAfter:e, openMax, vis:vs.slice(0,40), periodic:first===second, lastEnd:items[items.length-1].e};}""")
        check('Lip-sync : %d visèmes, %d formes de bouche distinctes, bouche refermée après la dernière syllabe, suite non périodique' % (r['nItems'], r['distinctShapes']), r['distinctShapes'] > 12 and r['closedAfter'] < 0.1 and not r['periodic'], r)
        # visèmes distincts : A ouvert, M fermé/pressé, O/U arrondis, I large, F lèvre
        r = await pg.evaluate("""()=>{ const w=mk(['hugo'],[900]); const h=w.list[0]; const o={}; 
          ['A','E','I','O','U','M','F','L','S','CH'].forEach((v,i)=>{ AnimPy.lipsync(h,[{v,start:i*1+0.1,dur:0.6}],{absolute:true}); const S=w.solve(i*1+0.4).hugo.mouth; o[v]={open:+S.open.toFixed(2),w:+S.w.toFixed(2),round:+S.round.toFixed(2),teeth:+S.teeth.toFixed(2),press:+S.press.toFixed(2),lipF:+S.lipF.toFixed(2)}; }); return o; }""")
        ok = r['A']['open'] > 0.8 and r['M']['open'] < 0.05 and r['M']['press'] > 0.8 and r['O']['round'] > 0.7 and r['U']['round'] > 0.9 and r['I']['w'] > 0.8 and r['F']['lipF'] > 0.5 and r['I']['teeth'] > 0.8
        check('Visèmes distincts : A ouvert, M pressé/fermé, O/U arrondis, I large avec dents, F lèvre mordue', ok, r)
        report['visemes'] = r
        # interruption / enchaînement sans saut
        r = await pg.evaluate("""()=>{ const w=mk(['hugo','lea'],[600,1300]); const [h,l]=w.list; AnimPy.play(h,'walk',{start:0,distance:600,duration:4}); AnimPy.interrupt(h,1.5,{fade:0.5}); AnimPy.play(h,'wave',{start:2,duration:2});
          let mj=0,prev=null; for(let t=0;t<=5;t+=1/60){const S=w.solve(t).hugo; if(prev!==null) mj=Math.max(mj,Math.abs(S.X-prev)); prev=S.X;} const v=(w.solve(1.5).hugo.v); const stop=w.solve(2.2).hugo.X-w.solve(2.0).hugo.X; return {maxStep:mj,vAtCut:v,restStep:stop}; }""")
        check('Interruption : marche coupée sans saut (pas max %.1f px/image), s\'arrête sans glisser' % r['maxStep'], r['maxStep'] < 9 and abs(r['restStep']) < 0.5, r)
        check('Aucune erreur JS pendant les tests', not errs, errs[:3])
        await pg.screenshot(path=os.path.join(out, 'stage.png'))
        await b.close()
    # analyse statique : pas de temps réel dans la bibliothèque
    src = ''
    for f in sorted(os.listdir(os.path.join(root, 'src'))): src += open(os.path.join(root, 'src', f), encoding='utf-8').read()
    code = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
    code = re.sub(r'//.*', '', code)
    found = [w for w in ['Date.now', 'new Date', 'performance.now', 'setTimeout', 'setInterval', 'requestAnimationFrame', 'Math.random'] if w in code]
    check('Bibliothèque sans timer ni temps réel ni Math.random', not found, found)
    report['summary'] = {'ok': sum(c['ok'] for c in report['checks']), 'total': len(report['checks'])}
    json.dump(report, open(os.path.join(out, 'rapport.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nRésumé : %d/%d vérifications OK' % (report['summary']['ok'], report['summary']['total']))
    return 0 if report['summary']['ok'] == report['summary']['total'] else 1
sys.exit(asyncio.run(main()))
