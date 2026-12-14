# AnimPy.js — bibliothèque d'animations 2D pour Anim-Py

Bibliothèque JavaScript **déterministe** (même `t` ⇒ même image), sans aucun timer, pour animer des personnages 2D
dessinés sur un `<canvas>` 1920×1080 : corps, visage, regard, lip-sync, émotions et **interactions à deux** (câlins, mains,
baisers chastes…). Compatible avec le rendu image par image de `claude-engine` (Playwright + ffmpeg, 24 FPS).

- **54 animations solo, 19 duos, 25 expressions, 11 visèmes** → voir `docs/INVENTAIRE.md`
- Démo interactive : `demo/index.html` (ouvrir dans un navigateur, rien à installer)
- Tests automatiques : `python3 tests/run_tests.py` (Playwright)
- Documentation : `docs/API.md`, `docs/LIPSYNC.md`, `docs/INTEGRATION.md`, `docs/CONCEPTION.md`

## Démarrage en 20 lignes
```html
<canvas id="c" width="1920" height="1080"></canvas>
<script src="dist/animpy.js"></script>
<script>
const world = AnimPy.createWorld();
const hugo = world.add(AnimPy.character({ id: 'hugo', x: 700,  y: 910, scale: 1.55, facing: 0.3 }));
const lea  = world.add(AnimPy.character({ id: 'lea',  x: 1240, y: 910, scale: 1.45, facing: -0.3 }));
AnimPy.play(hugo, 'walk', { start: 0.5, distance: 300, duration: 2 });          // un solo personnage
AnimPy.say(lea, "Je suis bien là…", { start: 1, duration: 2, expression: 'shy', style: 'shy' });
AnimPy.playPair(hugo, lea, 'hug_long', { start: 3.5, duration: 8 });             // duo : bras réellement enroulés
const ctx = document.getElementById('c').getContext('2d');
function frame(t) { world.draw(ctx, t); }   // t en secondes : appelez-le pour chaque image, dans n'importe quel ordre
</script>
```

## Contenu du dossier
| Chemin | Rôle |
|---|---|
| `src/*.js` | sources modulaires (noyau, moteur, rig, rendu, lip-sync, visage, corps, émotions, duos, API) |
| `dist/animpy.js` | bibliothèque assemblée (un seul fichier) — `python3 tools/build.py` |
| `demo/index.html` | page de démo avec contrôles (animation, lecture, pause, reset, vitesse, FPS, image par image) |
| `tools/render.py` | rendu image par image vers MP4 (Playwright + ffmpeg) |
| `tools/build.py`, `tools/gen_inventory.js` | assemblage et inventaire automatique |
| `tests/` | tests Playwright + captures |
| `examples/` | scènes d'exemple (`.js`) utilisables avec `tools/render.py` |
| `.github/workflows/animpy-js.yml` | CI : tests + captures + rendu d'un exemple **dans GitHub Actions** |
