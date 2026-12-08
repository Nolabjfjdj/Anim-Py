# Fury

Projet autonome de dessins et animations furry. Le montage, les introductions, textes et commentaires restent realises par l'utilisateur.

## Moteur graphique

`generate.py` construit le personnage en SVG vectoriel avec courbes, contours, gradients, couches de fourrure, reflets des yeux et details du visage. Chaque image est rasterisee en haute resolution puis reduite avec un filtre de qualite avant encodage MP4.

Le dessin est separe du calcul temporel de l'animation dans le code : le cycle anime le rebond du corps, une deformation verticale subtile, le balancement de la queue et le clignement des yeux.

## Lancer localement

Dependances : Python, CairoSVG et FFmpeg.

```bash
python -m pip install "CairoSVG>=2.7,<3"
python fury/generate.py --duration 4.8 --output output/fury-test.mp4
```

## Workflow independant

`.github/workflows/fury-video.yml` se declenche manuellement ou lors d'une modification dans `fury/`. Il ne lance pas et ne modifie pas les autres workflows. La video est publiee comme artefact `fury-video` pendant 7 jours.

Le rendu courant est une premiere base de travail visuelle, a comparer au personnage de reference et a affiner apres validation.
