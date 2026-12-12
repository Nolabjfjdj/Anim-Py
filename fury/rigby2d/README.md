# Fury - articulated 2D character animation

Ce dossier contient un moteur de dessin vectoriel et d'animation articulee autonome. Le montage final reste realise par l'utilisateur.

## Moteur actuel

`draw_rig.py` dessine le personnage image par image en SVG, puis rasterise les images avec CairoSVG et assemble un WebM transparent avec FFmpeg.

Le personnage n'est plus une image aplatie de reference deformee. Il est reconstruit en elements dessines distincts : queue, jambes, short, bras, torse, oreilles, cheveux, visage et details de fourrure. Les groupes possedent des pivots et des angles animes independamment.

Le cycle comprend plusieurs poses : anticipation, compression, extension et reception. Les articulations et la queue suivent des courbes temporelles interpolees. Le moteur produit actuellement une animation de 4 secondes a 30 images/seconde.

## Lancer

Prerequis : Python 3.11+, FFmpeg.

```bash
python -m pip install cairosvg
python fury/rigby2d/draw_rig.py
```

Le rendu est ecrit dans `output/fury-rigby2d/fury-animation.webm`.

## Workflow isole

`.github/workflows/fury-rigby2d.yml` se declenche uniquement lors de modifications de `fury/rigby2d/**`, de son propre fichier workflow, ou manuellement. Il ne declenche aucun autre workflow du depot par ses chemins.

L'artefact `fury-character-animation` contient le WebM transparent et est conserve 7 jours.

## Limites a connaitre

Le moteur est un premier rig vectoriel dessine a la main dans le code. Il ne reutilise pas les pixels de l'image de reference et ne pretend donc pas encore reproduire parfaitement ses details. Les poses sont articulees, mais les transitions, les chevauchements, les formes des membres et le style doivent encore etre ajustes apres inspection du rendu.
