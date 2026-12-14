# API AnimPy.js (référence)

Tout est dans l'espace de noms `AnimPy`. Les temps sont en **secondes**. Les distances en **pixels du canvas**.

## Principe
1. On crée un *monde* et des *personnages*.
2. On **planifie** des animations (clips) avec un temps de départ : rien ne s'exécute en temps réel.
3. `world.draw(ctx, t)` calcule la pose à l'instant `t` (fonction pure) et dessine. Rendre `t = frame / fps` image par image donne un résultat
   identique à 24, 30 ou 60 FPS.

## Monde et personnages
| Fonction | Description |
|---|---|
| `AnimPy.createWorld({width,height})` | crée un monde. `world.background = (ctx,t,world)=>{…}` dessine le décor (optionnel), `world.foreground` aussi. |
| `AnimPy.character({id,x,y,scale,facing,look,seed})` | personnage. `x,y` = pieds au sol. `facing` : -1 regarde à gauche … +1 à droite (0 = face). `look` = couleurs (`skin,hair,style,shirt,pants,shoe,ink`). Looks prédéfinis par `id` : hugo, mathis, lea, emma, sarah, lucas, theo. |
| `world.add(ch)` | ajoute le personnage (retourne `ch`). `world.get(id)`. |
| `world.draw(ctx, t, {background:false})` | dessine l'image de l'instant `t` (retourne les poses). |
| `world.solve(t)` / `world.pose(id,t)` | poses calculées (positions des mains, coudes, tête, yeux, bouche…). |
| `world.duration()` | fin du dernier clip / de la dernière piste de bouche. |
| `AnimPy.reset(ch)` / `world.reset()` | efface la planification. |

## Planifier une animation solo
```js
AnimPy.play(ch, name, {start, duration, intensity, speed, priority, fadeIn, fadeOut, hold, parallel, ...paramsPropres})
```
| Option | Défaut | Sens |
|---|---|---|
| `start` | fin du dernier clip du personnage (`ch.cursor`) | instant de départ (s) |
| `duration` | propre à l'animation | durée réelle (s) |
| `intensity` | 1 | amplitude (0 = rien, 1 = normal, >1 exagéré) |
| `speed` | 1 | tempo interne (oscillations : salut, rire, sanglots…) |
| `priority` | 1–4 selon le type | en cas de conflit sur un même canal, la priorité la plus haute gagne |
| `fadeIn` / `fadeOut` | ≤ 0,3 s | transitions d'entrée/sortie (aucun saut) |
| `hold` | false | l'effet reste appliqué après la fin jusqu'à ce qu'un autre clip le remplace (expressions) |
| `parallel` | selon le type | si `true`, ne fait pas avancer `ch.cursor` (visage/regard/lip-sync sont parallèles par défaut) |

Paramètres propres (exemples) : `walk{distance,yaw,ease}`, `run{distance}`, `turnToward{target|yaw}`, `point{dir,angle,side}`, `wave{side}`,
`touchFace{where,side}`, `postureChange{type}`, `talkGesture{kind}`, `lookAt{target,lag,headFollow,turnBody}`, `gaze{gx,gy}`,
`closeEyes{reason,force}`, `reactToApproach{target,type,near,far}`. La liste complète avec valeurs par défaut est dans `INVENTAIRE.md`.

### Enchaîner, interrompre
```js
AnimPy.sequence(hugo, 0.5).play('walk',{distance:420}).play('stopGradually').wait(0.4).play('wave').parallel('shrug').end();
AnimPy.interrupt(hugo, 3.2, {fade: 0.4});   // fige proprement tout ce qui est en cours à t=3,2 (décélération, pas d'arrêt sec)
```
- `walk`/`run` modifient la position **de façon persistante** (la position finale est conservée par les clips suivants).
- `stopGradually` décélère depuis la vitesse **réelle** à cet instant ; `step` fait un petit pas.
- Pour combiner plusieurs animations sans conflit : les gestes de corps sont *additifs* (inclinaison, haussement…), les bras sont mélangés par priorité.

## Duos
```js
AnimPy.playPair(a, b, 'hug', {start, duration, intensity, speed, ...params})
```
La géométrie (positions de départ) est capturée **au moment de la planification** : planifiez d'abord les déplacements précédents.
Le duo rapproche les corps en marchant (jamais de téléportation), tourne les personnages l'un vers l'autre, puis dirige les bras par
cinématique inverse vers des **points d'ancrage du corps du partenaire** (dos, épaule…). Les rôles : `a` (premier argument) et `b`.

| Paramètres communs | Sens |
|---|---|
| `gap` | distance entre les centres des corps au contact (px à l'échelle 1, multipliée par l'échelle moyenne) |
| `sepGap` | distance de séparation finale (discussion) |
| `mover` | `'both'` (défaut), `'a'` ou `'b'` : qui marche |
| `pa`, `pr` | part de la durée consacrée à l'approche / au relâchement |
| `hold` | (câlins) reste enlacé après la fin jusqu'à `separateGently` |

Câlins : `hug` (tendre), `hug_long`, `hug_afterRevelation`, `hug_quick`, `hug_tight`, `hug_comfort`, `hug_reunion`, `hug_side`, `hug_behind`.
Options : `closeEyes` (part de l'étreinte où les yeux se ferment, 0 = jamais), `headMode`, `blush`, `pat`, `squeeze`, `lift`, `type`.
Autres duos : `approach{style:'normal'|'shy'|'eager'}`, `turnTogether`, `lookIntoEyes`, `facesClose`, `holdHands{who,facing}`,
`handOnShoulder{who}`, `handOnBack{who}`, `separateGently`, `cheekKiss{giver}`, `tenderKiss` (bref, chaste, stylisé — **à n'utiliser que si la scène l'exige**).
Solo en relation : `reactToApproach{target,type}`.

## Visage
```js
AnimPy.expression(ch, 'shy', {start, duration, intensity, hold:true})
AnimPy.lookAt(ch, otherChar | {x,y} | 'camera', {start, duration, turnBody})
AnimPy.gaze(ch, gx, gy, {start,duration})  // + lookDown, lookUp, lookLeft, lookRight, lookAway, glance
AnimPy.play(ch, 'closeEyes', {start, duration, reason:'tender'})   // yeux fermés seulement s'il y a une raison, plafonné à 4 s
AnimPy.play(ch, 'blush', {start, duration, to: 1.3})              // rougeur progressive (>1 : tête toute rouge)
AnimPy.defineExpression('mon_style', {brL:.3, mSmile:.5, …})      // ajouter une expression
```
Clignements : automatiques, irréguliers (1,6–6 s, parfois doubles), **indépendants** par personnage (graine = `id`), supprimés pendant un
regard fermé/rire. Regard : micro-saccades et coups d'œil discrets quand rien n'est imposé.

## Lip-sync → `docs/LIPSYNC.md`
```js
AnimPy.say(ch, "Texte", {start, duration, style:'joy', expression:'happy', gestures:true})   // texte → visèmes + gestes variés
AnimPy.lipsync(ch, [{v:'A', start:1.0, dur:0.12}, …], {absolute:true, style:'neutral'})
```

## Gestes de parole variés
`AnimPy.autoGestures(ch,{start,end,density:0.35,seed})` planifie des `talkGesture` **irréguliers** (explain, open, emphasis, count, small, chest)
avec de longues pauses : le personnage ne gesticule pas en continu et ne répète pas le même geste.

## Export / import
`AnimPy.exportTimeline(world)` → JSON ; `AnimPy.importTimeline(json, world?)` rejoue la même scène (Node, Python+Playwright…).

## Erreurs courantes
- Animation inconnue → exception explicite avec renvoi vers `AnimPy.list()`.
- `AnimPy.list()` retourne `{solo:[…], pair:[…], expressions:[…]}` pour construire des interfaces.
