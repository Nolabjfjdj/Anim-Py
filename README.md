# Anim-Py

Anim-Py est un moteur d'animation procédurale en Python. Il dessine ses personnages avec du code, anime leurs poses image par image et exporte des vidéos MP4 verticales avec FFmpeg.

## Direction artistique

Le rendu vise le style de la vidéo de référence fournie au projet :
- Personnages 2D cartoon avec une très grosse tête ronde et un petit corps.
- Contours violets épais, visages minimalistes et expressifs.
- Cheveux dessinés en mèches, vêtements colorés et silhouettes reconnaissables.
- Décors séparés des personnages, avec perspective, profondeur, éclairage chaud et ombres.
- Plans verticaux 9:16 adaptés aux vidéos courtes.

Les personnages sont dessinés par le moteur, sans génération d'image par IA. Les décors sont également dessinés procéduralement.

## Décors disponibles

- `elevator` : intérieur d'ascenseur avec panneaux, lumières et perspective.
- `hallway` : couloir avec portes et lignes de fuite.
- `room` : pièce avec tableau mural et canapé.

## Personnages et animation

Les paramètres de personnage sont définis dans le JSON : peau, cheveux, vêtements, contour, expression, échelle et position. Les mouvements disponibles incluent `idle`, `walk`, `approach`, `wave` et `hug`. Les expressions incluent `neutral`, `happy`, `sad`, `angry`, `surprised` et `love`.

Exemple :
```json
{
  "scene": "elevator",
  "duration": 8,
  "characters": [
    {
      "name": "Hugo",
      "x": 390,
      "movement": "idle",
      "emotion": "neutral",
      "talk_from": 2.5
    }
  ]
}
```

## Générer une vidéo

Python 3.11+ et FFmpeg sont nécessaires.

```bash
pip install -r requirements.txt
python -m animpy --scenario examples/first_scene.json --output output/anim-py-demo.mp4
```

Dans GitHub, ouvre Actions puis **Generate video** et télécharge l'artefact MP4 généré.
