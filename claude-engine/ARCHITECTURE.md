# Architecture du moteur (pour intégration dans Anim-Py)

## Principe
Fonction pure du temps : `window.draw(t)` redessine tout le canvas 1920x1080. Le rendu vidéo = appeler `draw(n/30)` pour chaque image.
Seul état gardé entre images : les ressorts des bras (`SPR`) et la mémoire d'humeur/pose (`mem`) → rejouer ~45 images avant un rendu partiel.

## Couches (dans l'ordre d'empilement dans une page finale pN.html)
1. **Primitives** (`s.html`) : `P` (remplir+contour), `R` (rect arrondi), `E` (ellipse), `L` (ligne), `limb`, `ease`, `lerp`, `cl`
2. **Décor** : `bg()` (lycée), `yard()` (cour + banc), `hall()` (couloir, scène 3 uniquement) ; une caméra `cam(x,y,zoom)` applique translation + zoom
3. **Personnage** : `person(id,o)` (WHO = couleurs/cheveux de hugo, mathis, lea, emma). Dessine ombre, jambes, torse, bras (courbe de Bézier + main + pouce), tête, oreilles, yeux (iris noirs + 2 reflets blancs), sourcils pleins, bouche à visèmes, joues, cheveux
4. **Surcouches par monkey-patching** (scripts `<script>` successifs qui réaffectent `person`, `bg`, `cam`, `draw`) :
   - volume/ombres/lumière (`fx.js`) : rendu du personnage sur un calque, ombre de forme, liseré, flou de profondeur, étalonnage
   - transitions entre poses (interpolations lissées, rebond au changement d'humeur, gouttes de sueur, petits cœurs)
   - caméra continue par clés `[temps, x, y, zoom]`
5. **Scénario** (`sc*.js`) : remplace `window.draw` ; fixe positions, humeurs, fenêtres `talk`, caméra et accessoires pour chaque seconde

## Paramètres de `person(id, o)`
x,y (pieds), s (échelle), t (temps d'animation), walk (0..1), look (-1 gauche..1 droite), down (regard bas), mood, talk (bouche), blush (0..1),
phone, pocket, wave, lap, reach, whisper, sit (0..1), lean (rad), hdx/hdy/hrot (décalage/rotation tête), closed (yeux fermés),
boost (joues énormes), redhead (tête rouge, 0..1, supprime les joues), holdR/holdL (cibles de main [coude],[main]), nog (bras exclu des gestes)

## Pièges
- les scripts Python patchent le HTML par `str.replace` avec `assert` : si le texte change, la chaîne casse volontairement
- `bg()` est appelée après `cam()` ; `window.CX` doit être posé avant (couloir infini dessiné autour de la caméra)
- rendu de ~2 images/s sur 2 CPU : prévoir plus de processus en CI
