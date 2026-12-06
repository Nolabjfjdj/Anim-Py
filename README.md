# Anim-Py

Anim-Py est un moteur de dessin et d'animation 2D écrit en Python. Il crée ses personnages avec du code (formes, couleurs, vêtements, visages et articulations), anime les scènes image par image, puis utilise FFmpeg pour produire une vidéo MP4 verticale.

Aucune IA n'est nécessaire pour dessiner les personnages.

## Fonctionnalités initiales

- Personnages cartoon dessinés procéduralement avec Pillow.
- Apparence configurable en JSON : peau, cheveux, vêtements et pantalon.
- Expressions simples : neutre, heureux, triste, surpris et amoureux.
- Animations de respiration, clignement des yeux, marche et parole.
- Décor de lycée généré en Python.
- Export MP4 via FFmpeg.
- Exécution automatique avec GitHub Actions.

## Lancer localement

Python 3.11+ et FFmpeg doivent être installés.

```bash
pip install -r requirements.txt
python -m animpy --scenario examples/first_scene.json --output output/anim-py-demo.mp4
```

## Personnaliser un personnage

Modifie le bloc `characters` dans le scénario JSON. Les couleurs sont des codes hexadécimaux.

## Génération GitHub

Ouvre l'onglet Actions, lance le workflow **Generate video**, puis télécharge l'artefact `anim-py-video`.

Le moteur est volontairement simple pour cette première version : les personnages sont dessinés en 2D avec des formes vectorielles rasterisées. Le rendu 3D et les animations plus avancées pourront être ajoutés ensuite.
