# Fury

Projet autonome de dessins et animations furry. Le montage, les introductions, textes et commentaires restent realises par l'utilisateur.

## Architecture

- `animation.py` calcule la pose au fil du temps : rebond, compression, balancement de queue et clignement.
- `renderers/svg.py` dessine le personnage en SVG vectoriel, avec courbes, gradients et details.
- `generate.py` assemble les images et encode le MP4 avec FFmpeg.

Le moteur d'animation et le moteur graphique sont separes pour permettre de remplacer le renderer sans reecrire la logique temporelle.

## Lancer localement

Dependances : Python, CairoSVG et FFmpeg.

```bash
python -m pip install "CairoSVG>=2.7,<3"
python fury/generate.py --duration 4.8 --output output/fury-test.mp4
```

## Workflow independant

`.github/workflows/fury-video.yml` se declenche manuellement ou lors d'une modification dans `fury/`. Il ne lance pas et ne modifie pas les autres workflows. La video est publiee comme artefact `fury-video` pendant 7 jours.
