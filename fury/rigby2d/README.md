# Fury - character animation

Ce projet est reserve a l'animation du personnage Fury. Le montage final est realise separement par l'utilisateur.

## Principe

La premiere methode separait l'image aplatie en huit morceaux avec des polygones. Le resultat creait des raccords visibles, des morceaux manquants et un effet de marionnette rigide. Cette methode n'est plus utilisee pour le rendu.

Le moteur actuel conserve le personnage comme une seule illustration RGBA. Il extrait le sujet du fond avec OpenCV GrabCut, puis applique une deformation souple de l'image complete : leger rebond vertical, compression/extension douce et mouvement local progressif de la queue. Cela evite les coutures entre morceaux.

Cette approche est une animation de deformation 2D de l'illustration originale. Elle ne redessine pas les parties cachees et ne remplace pas une animation image par image dessinee a la main ou generee par un modele video.

## Workflow isole

Le workflow `.github/workflows/fury-rigby2d.yml` se declenche uniquement quand `fury/rigby2d/**` ou son propre fichier workflow change, ou manuellement.

Il installe Python, OpenCV et FFmpeg, genere :
- `fury-animation.webm` : animation de 18,37 secondes avec transparence ;
- `character-cutout.png` : verification du detourage de la reference.

Le WebM est publie comme artefact GitHub Actions pendant 7 jours. Aucun autre workflow du depot n'est necessaire pour produire l'animation.

## Lancer localement

Prerequis : Python 3.11+, FFmpeg.

```bash
python -m pip install numpy pillow opencv-python-headless
python fury/rigby2d/animate_layers.py
```

Le rendu est ecrit dans `output/fury-rigby2d/`.

## Limites actuelles

Le mouvement de la queue et le rebond sont des deformations souples de l'illustration, pas des articulations independantes. Le detourage automatique peut encore demander une correction manuelle si le fond et le personnage ont des couleurs proches. La video de reference sert de guide de rythme ; le design reste celui de l'image source.
