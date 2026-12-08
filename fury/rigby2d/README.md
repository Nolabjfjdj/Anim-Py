# Fury - integration Rigby2D

Cette integration est independante du moteur SVG existant. Son workflow ne declenche aucun autre workflow du depot.

## Reference et preparation des calques

La reference fournie est conservee dans `source/reference.webp`. Le script `prepare_layers.py` utilise OpenCV GrabCut et des zones de decoupe guidees pour produire huit PNG transparents de meme taille : queue, deux jambes, short, deux bras, torse et tete.

Les PNG sont gardes sur le canevas complet afin de conserver leur position relative lors de l'import. Le script produit aussi `assembled-preview.png` pour controler le remontage.

Important : ce decoupage est une premiere preparation semi-automatique, pas une reconstruction magique des pixels caches. Les parties masquees par le torse ou les vetements ne sont pas inventees. Les articulations doivent donc rester modestes avant retouche des calques et ajout de recouvrements propres.

## Rigby2D

Rigby2D est un editeur d'animation 2D a squelette open source sous licence MIT ou Apache-2.0.

- https://rigby2d.com/docs/
- https://rigby2d.com/docs/cli.html
- https://rigby2d.com/docs/importing-art.html
- https://rigby2d.com/docs/autorig.html
- https://github.com/jaisurya-dev-art/rigby2d

AutoRig transforme une illustration en couches en squelette, meshes, poids et IK. Il ne decoupe pas une illustration aplatie tout seul : c'est pourquoi les calques sont prepares avant son execution.

## Workflow isole

`.github/workflows/fury-rigby2d.yml` se declenche uniquement lors d'un changement dans `fury/rigby2d/**`, lors d'un changement de son propre fichier, ou manuellement.

Il :
1. separe la reference en PNG transparents de meme canevas ;
2. assemble les couches en PSD ;
3. installe le CLI Rigby2D ;
4. lance AutoRig ;
5. valide et inspecte le projet `.rigby` ;
6. cree une animation de test `bounce-test` de 0,8 seconde sur le bassin ;
7. valide l'animation et tente un rendu WebM transparent avec Chromium ;
8. publie les calques, le PSD, le projet et le rendu eventuel comme artefact GitHub Actions pendant 7 jours.

Le mouvement `bounce-test` est uniquement un test technique provisoire. Il ne reproduit pas encore exactement le rythme de la video TikTok, qui devra etre fournie pour mesurer les temps de rebond image par image. Le rendu peut aussi echouer si Chromium ne parvient pas a initialiser WebGL sur le runner GitHub.

## Lancer localement

Prerequis : Python 3.11+, OpenCV, Pillow, NumPy, ImageMagick, Node.js 20+.

```bash
python -m pip install numpy pillow opencv-python-headless
python fury/rigby2d/prepare_layers.py
```

Le workflow GitHub assemble ensuite le PSD et lance Rigby2D CLI. Pour installer le CLI localement :

```bash
git clone https://github.com/jaisurya-dev-art/rigby2d.git
cd rigby2d
npm install
npx rigby --help
```

## Etat

Le decoupage des calques, l'AutoRig et la validation sont automatises. Le mouvement de rebond est un premier essai, pas une animation finale. La qualite du rig, les articulations et le rendu doivent etre controles avant de remplacer le moteur SVG existant.
