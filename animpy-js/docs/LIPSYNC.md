# Lip-sync AnimPy.js

## Visèmes (formes de bouche)
`X` repos (reprend l'expression), `M` lèvres pressées (M B P), `A`, `E`, `I` (large, dents), `O` (arrondi), `U` (petit rond),
`F` (dents sur la lèvre : F V), `L` (L T D N R K G, langue), `S` (dents serrées : S Z), `CH` (CH J).
Paramètres d'une forme : `open` (0–1), `w` (largeur −1…1), `round`, `teeth`, `tongue`, `press`, `lipF`.

## Styles de parole (émotion)
`neutral`, `joy`, `sad`, `surprise`, `angry`, `shy`, `whisper`, `smile` : ils modulent l'ouverture, la largeur, les dents et ajoutent un
sourire/une moue **pendant** la parole (sourire en parlant, voix triste, joyeuse, surprise…). L'expression faciale en cours (`mSmile`, `spOpen`) est conservée.

## Données à fournir pour une synchro réelle
Le format cible (JSON) est une liste d'éléments :
```json
[ {"v":"A","start":1.00,"dur":0.11}, {"v":"M","start":1.11,"dur":0.07}, {"ph":"HH","start":1.40,"dur":0.06} ]
```
- `v`/`viseme` : visème ; ou `ph`/`phoneme` : ARPAbet (`AA`, `IY`, `SH`…), IPA (`ɑ`, `ʃ`, `ʁ`…) ou lettres → converti par `AnimPy.phonemeToViseme`.
- `start` + `dur` (ou `end`) en secondes **depuis le début de la piste audio**. Avec `{absolute:true}` les temps sont ceux de la scène ;
  sans, `opts.start` s'ajoute.
- Sans `start`, les éléments s'enchaînent à la suite.

Sources possibles pour produire ces données depuis un fichier audio :
1. un aligneur forcé (Montreal Forced Aligner, Gentle, whisper-timestamped + lexique) → phonèmes + temps → `lipsync(ch, items)` ;
2. à défaut, l'**enveloppe d'amplitude** : `AnimPy.lipsyncFromAmplitude(ch, {fps:30, values:[0..1,…]}, {start})` génère des voyelles variées
   (non cycliques) là où il y a du son — moins précis mais déjà vivant ;
3. à défaut de tout, `AnimPy.say(ch, texte, {start, duration})` : texte français → visèmes, durées proportionnelles aux syllabes, pauses aux
   virgules et points (la durée doit venir de la durée réelle de la réplique).

## Pourquoi ce n'est pas une boucle
Chaque visème a un début et une fin ; la bouche ne dépend que du visème courant/suivant (co-articulation sur ≈ 75 ms), d'une légère variation
déterministe d'amplitude par visème et de l'enveloppe audio optionnelle. Une réplique plus longue ou plus lente change réellement la bouche.
