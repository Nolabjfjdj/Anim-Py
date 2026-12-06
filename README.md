# Anim-Py

Anim-Py est un moteur d'animation procédurale en Python. Il dessine les personnages avec du code, anime leurs poses image par image et exporte des vidéos MP4 verticales avec FFmpeg.

## Direction artistique

La vidéo de référence est la référence visuelle du projet. Le moteur travaille vers ce rendu :
- Personnages cartoon 2D avec une tête très large, un petit corps et des contours violet foncé.
- Garçon au visage rond, sans cheveux, avec grands yeux violets et sweat bleu.
- Fille aux cheveux orange en carré, avec mèches dessinées, cils et expressions.
- Couleurs en aplats avec ombres de volume, reflets, joues et détails de vêtements.
- Décors à perspective, panneaux texturés, éclairage chaud, halos lumineux, ombres douces et vignettage.
- Format vertical 9:16.

Les personnages et les décors sont dessinés procéduralement avec Pillow. Le rendu actuel améliore les volumes et l'éclairage 2D, mais ne constitue pas encore un rendu 3D physique comme celui d'un logiciel 3D.

## Décors disponibles

- `elevator` : ascenseur avec panneaux bois, éclairage chaud et sol en perspective.
- `hallway` : couloir avec portes, lignes de fuite et lumières.
- `room` : pièce avec fenêtre, canapé et éclairage d'ambiance.

## Personnages et animation

Les paramètres sont définis dans le JSON : peau, cheveux, vêtements, contour, expression, échelle et position. Le champ `character_type` accepte `boy` ou `girl`. Les mouvements disponibles incluent `idle`, `walk`, `approach`, `wave` et `hug`.

Les expressions incluent `neutral`, `happy`, `sad`, `angry`, `surprised` et `love`.

## Générer une vidéo

Python 3.11+ et FFmpeg sont nécessaires.

```bash
pip install -r requirements.txt
python -m animpy --scenario examples/first_scene.json --output output/anim-py-demo.mp4
```

Dans GitHub, ouvre Actions puis **Generate video** et télécharge l'artefact MP4 généré.
