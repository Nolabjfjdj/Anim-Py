# Intégration dans Anim-Py

## 1. Copier la bibliothèque
Copier `animpy-js/` (ce dossier) à la racine du dépôt, ou seulement `dist/animpy.js` dans `claude-engine/v/`.

## 2. Dans une scène HTML (chemin de rendu actuel : Playwright, 24 FPS, canvas `#c` 1920×1080)
```html
<canvas id="c" width="1920" height="1080"></canvas>
<script src="../../animpy-js/dist/animpy.js"></script>
<script src="ma_scene.js"></script>   <!-- planifie les clips ; doit définir window.frame = t => world.draw(ctx,t) -->
```
`scripts/render_movie.py` appelle déjà la fonction de dessin avec un `t` précis par image : remplacer l'appel `draw(t)` par `world.draw(ctx, t)`.
Avec `tools/render.py` (fourni) :
```
python3 tools/render.py --scene examples/arrivee.js --fps 24 --output out.mp4
```
Le rendu fait pour chaque image `t = i / fps` ; aucune « mise en chauffe » n'est nécessaire car il n'y a aucun état (différent de l'ancien moteur à ressorts).

## 3. Reprendre story.js (dialogues)
`movieScenes[i].lines = [locuteur, texte, humeur]` et `movieDialogue` (start/end par réplique) suffisent :
```js
movieDialogue.forEach(d => {
  const ch = world.get(d.speaker);
  AnimPy.say(ch, d.text, { start: d.start, duration: d.end - d.start, expression: MOOD[d.mood], style: STYLE[d.mood], gestures: true });
});
```
avec par exemple `MOOD = {shy:'shy', happy:'happy', laugh:'laugh', worry:'worried', sad:'sad', shock:'shock', sly:'sly', curious:'curious', neutral:'neutral'}`
et `STYLE = {shy:'shy', happy:'joy', laugh:'joy', worry:'sad', sad:'sad', shock:'surprise', sly:'smile', curious:'neutral', neutral:'neutral'}`.
Quand l'audio réel existe, remplacer `say` par `lipsync` avec les visèmes alignés (voir `LIPSYNC.md`).

## 4. Migration progressive depuis `person(id,o)`
`AnimPy.toPersonParams(pose)` convertit une pose AnimPy en paramètres approchants pour `person()` (**expérimental, non validé image par image** :
le rig AnimPy est la référence). Le plus sûr : dessiner les personnages avec `world.draw()` et garder le décor existant via `world.background`.

## 5. GitHub Actions
`.github/workflows/animpy-js.yml` : installe Playwright, lance `tests/run_tests.py`, publie le rapport + captures, et rend un exemple en MP4 —
tout dans le dépôt, rien en local.
