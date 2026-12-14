# Inventaire des animations (généré automatiquement)

Version 1.0.0 — chaque ligne correspond à une animation réellement implémentée et testée.

## Solo — visage (5)

| Nom | Durée par défaut | Description |
|---|---|---|
| `expression` | 2 s | Expression faciale (neutral, smile, happy, bigsmile, joy, laugh, shy, love, embarrassed, surprised, shock, disappointed, jealous, nervous, fear, angry, sad, cry, relief, excited, worried, sly, curious, tired, skeptic). |
| `blush` | 3 s | Rougeur progressive des joues (to : 0..1, >1 = tête toute rouge). |
| `browRaise` | 0.9 s | Sourcils qui se lèvent (surprise/interrogation). |
| `browFrown` | 1.2 s | Sourcils froncés. |
| `browWiggle` | 1.2 s | Sourcils qui dansent (malicieux). |

## Solo — regard (9)

| Nom | Durée par défaut | Description |
|---|---|---|
| `lookAt` | 2 s | Les yeux suivent une personne (target: personnage, {x,y} ou 'camera'). Les yeux précèdent la tête (lag), turnBody:true tourne aussi le corps. |
| `gaze` | 1.5 s | Direction du regard : gx (-1 gauche … 1 droite), gy (-1 haut … 1 bas). Aliases : lookDown, lookSide, lookUp, lookAway. |
| `lookDown` | 1.5 s | Regard lookDown |
| `lookUp` | 1.5 s | Regard lookUp |
| `lookLeft` | 1.5 s | Regard lookLeft |
| `lookRight` | 1.5 s | Regard lookRight |
| `lookAway` | 1.5 s | Regard lookAway |
| `glance` | 0.9 s | Coup d'œil furtif (gx, gy) qui revient seul. |
| `closeEyes` | variable s | Ferme les yeux avec une raison (reason: 'tender'/'kiss'/'laugh'/'relief'/'pain'). Plafonné à 4 s sauf force:true. |

## Solo — corps (27)

| Nom | Durée par défaut | Description |
|---|---|---|
| `walk` | 2.5 s | Marche : déplacement horizontal (distance px, signe = direction), pieds posés sans glisser, bras qui balancent. |
| `run` | 2 s | Course : foulée plus ample, buste penché, bras fléchis. |
| `stopGradually` | 1.1 s | Arrêt progressif : décélère depuis la vitesse courante jusqu'à l'immobilité (pas d'arrêt sec). |
| `step` | 0.7 s | Petit pas (distance px signée) — reculer, se rapprocher doucement. |
| `hop` | 0.7 s | Petit saut sur place (joie). |
| `sit` | 1.1 s | S'asseoir (hanches qui descendent, jambes fléchies). À poser devant une chaise/banc (A.props.bench). |
| `standUp` | 1 s | Se lever. |
| `turnToward` | 0.9 s | Se tourne vers une personne (target), un angle (yaw -1..1), 'camera' (0) — la tête précède le corps. |
| `leanForward` | 1.4 s | Se penche vers l'avant (vers la direction regardée). |
| `leanBack` | 1.4 s | Se penche en arrière (recul, surprise douce). |
| `headTilt` | 1.4 s | Inclinaison de tête (angle en degrés, side +1/-1). |
| `nod` | 1.1 s | Hochement de tête (oui). |
| `shakeHead` | 1.2 s | Secoue la tête (non). |
| `shrug` | 1.6 s | Haussement d'épaules, mains ouvertes, tête penchée. |
| `armMove` | 1.2 s | Bras vers une cible locale (x,y px relatifs à l'épaule), side L/R/both, shape 0 relâchée/1 poing/2 ouverte/3 pointe. |
| `crossArms` | 2 s | Bras croisés devant la poitrine (maintenable avec hold:true). |
| `handsInPockets` | 2 s | Mains dans les poches (la main disparaît dans le vêtement). |
| `point` | 1.6 s | Pointer du doigt (dir -1/1, angle en degrés vers le haut, side L/R) — la tête suit la direction. |
| `wave` | 2 s | Salut de la main (oscillation continue, side L/R). |
| `scratchHead` | 2 s | Se gratte la tête (gêne, hésitation). |
| `touchFace` | 1.8 s | Main sur le visage (where: cheek/chin/mouth/nose/forehead/neck). |
| `deepBreath` | 2.8 s | Grande respiration : inspire (épaules/poitrine) puis expire (affaissement). |
| `postureChange` | 2 s | Changement de posture : type 'straighten' / 'slump' / 'shiftWeight' / 'relax'. |
| `surpriseReaction` | 1.8 s | Réaction de surprise : sursaut en arrière, bras relevés, yeux écarquillés. |
| `laughBody` | 3 s | Rire du corps : secousses, main sur le ventre, yeux plissés (se ferment brièvement au pic du rire seulement). |
| `cryBody` | 3.2 s | Pleurer : épaules qui sursautent, tête basse, main qui essuie les yeux. |
| `talkGesture` | 1.4 s | Geste de parole ponctuel : kind explain/open/emphasis/count/small/chest (voir A.autoGestures pour une distribution variée). |

## Solo — émotions (12)

| Nom | Durée par défaut | Description |
|---|---|---|
| `shy` | 3.2 s | Timidité : tête basse, regard fuyant, rougeur qui monte, épaules rentrées, main qui frotte le bras. |
| `love` | 3.2 s | Amour : regard doux, joues rouges, petits cœurs, balancement léger, main près du cœur. |
| `joy` | 2.6 s | Joie : grand sourire, petits sauts, bras légèrement levés. |
| `embarrassment` | 3 s | Gêne : tête toute rouge, goutte de sueur, regard ailleurs, main qui touche le cou/la tête. |
| `disappointment` | 2.8 s | Déception : affaissement, regard vers le bas, soupir. |
| `jealousy` | 3 s | Jalousie : bras croisés, regard de travers, sourcils froncés, moue. |
| `nervousness` | 3 s | Nervosité : agitation des mains, appui qui change, coups d'œil, sueur. |
| `sadness` | 3.6 s | Tristesse : tête basse, respiration lente, épaules tombantes, larme. |
| `relief` | 2.6 s | Soulagement : grande expiration, épaules qui se relâchent, sourire. |
| `excitement` | 2.6 s | Excitation : rebonds, poings serrés, yeux grands ouverts. |
| `uncontrollableLaugh` | 3.6 s | Fou rire incontrôlable : secousses, plié en deux, main sur la bouche/ventre ; les yeux ne se ferment qu'aux pics. |
| `loveDeclarationReaction` | 4.2 s | Après une déclaration : choc, puis rougeur, yeux qui brillent, main sur le cœur, sourire qui s'installe. |

## Solo — duo (1)

| Nom | Durée par défaut | Description |
|---|---|---|
| `reactToApproach` | 3 s | Réagit à quelqu'un qui s'approche (target: personnage). type: shy/welcome/surprised/nervous. L'intensité suit la distance réelle. |

## Duos (19)

| Nom | Durée par défaut | Description |
|---|---|---|
| `approach` | 3.2 s | Les deux personnages se rapprochent progressivement en marchant (mover both/a/b), se tournent l'un vers l'autre et se regardent. style: normal/shy/eager. |
| `turnTogether` | 0.9 s | Les deux se tournent simultanément l'un vers l'autre (la tête part avant le corps). |
| `lookIntoEyes` | 2.8 s | Contact visuel appuyé : les regards se verrouillent, légère inclinaison vers l'autre, sourcils doux, rougeur (blush). |
| `facesClose` | 3.4 s | Les visages se rapprochent (front à front / presque nez à nez), regards verrouillés, rougeur ; se rétracte à la fin. |
| `hug` | 6.5 s | Câlin tendre : approche lente, bras ouverts puis enroulés, tête contre tête, léger balancement. |
| `hug_long` | 10 s | Câlin prolongé (après une révélation) : très lent, bras qui se resserrent, yeux mi-clos. |
| `hug_afterRevelation` | 11 s | Câlin après une révélation : hésitation, regards qui se croisent, bras qui s'ouvrent, étreinte longue et émue. |
| `hug_quick` | 2.4 s | Câlin rapide et amical (accolade). |
| `hug_tight` | 4.2 s | Gros câlin serré avec petite élévation du plus petit. |
| `hug_comfort` | 8 s | Câlin de réconfort : l'un pleure, l'autre le serre et lui tapote le dos. |
| `hug_reunion` | 4.2 s | Retrouvailles : ils courent l'un vers l'autre, le choc est amorti, petit saut de joie. |
| `hug_side` | 5 s | Câlin de côté : un bras autour des épaules, têtes qui se rapprochent, regard vers l'avant. |
| `hug_behind` | 6 s | Câlin par derrière : bras qui enlacent la taille (devant le corps), l'autre sursaute puis pose ses mains sur les bras. |
| `holdHands` | 6 s | Se donner la main puis la tenir : A tend la main, B la prend, les mains se joignent à hauteur de hanche (balancement léger). facing: 'each'/'forward'. |
| `handOnShoulder` | 3.4 s | A pose la main sur l'épaule de B (B réagit : épaule qui se lève, tête qui s'incline, rougeur). |
| `handOnBack` | 4 s | A pose la main dans le dos de B (réconfort, tape douce). B penche la tête vers A. |
| `separateGently` | 2.6 s | Sépare doucement après un câlin tenu (hug avec hold:true) ou une proximité : les mains glissent sur les épaules, les regards se croisent, sourire, rougeur. |
| `cheekKiss` | 3 s | Bisou sur la joue (A embrasse B) : A se penche, B rougit et plisse les yeux ; bref, chaste, stylisé. |
| `tenderKiss` | 4.2 s | Baiser tendre, bref et chaste (stylisé) — à n'utiliser que lorsque la scène l'exige. Têtes inclinées, yeux fermés seulement au contact, cœur et rougeur ensuite. |

## Expressions faciales (25)

`neutral`, `smile`, `happy`, `bigsmile`, `joy`, `laugh`, `shy`, `love`, `embarrassed`, `surprised`, `shock`, `disappointed`, `jealous`, `nervous`, `fear`, `angry`, `sad`, `cry`, `relief`, `excited`, `worried`, `sly`, `curious`, `tired`, `skeptic`

## Visèmes

`X`, `M`, `A`, `E`, `I`, `O`, `U`, `F`, `L`, `S`, `CH`

Styles de parole : `neutral`, `joy`, `sad`, `surprise`, `angry`, `shy`, `whisper`, `smile`

Types de câlins : `tender`, `long`, `afterRevelation`, `quick`, `tight`, `comfort`, `reunion`, `side`, `behind`
