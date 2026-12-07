# Fury

Projet de generation de courtes animations furry, independant des autres rendus Anim-Py.

## Responsabilites

- Le montage d'introduction, les textes et les commentaires sont realises par l'utilisateur.
- Ce dossier produit uniquement les dessins et les animations du personnage.
- Le rendu de test est exporte en MP4 vertical, sans montage ni audio ajoute.

## Rendu actuel

Le moteur `generate.py` dessine un personnage chibi a fourrure creme et brune, avec oreilles, cheveux, vetements sombres et queue touffue. Le mouvement de rebond est synchronise sur un cycle periodique de 1,25 Hz, avec un leger suivi de la queue et des jambes.

## Lancer localement

```bash
python -m pip install Pillow
python fury/generate.py --duration 4.8 --output output/fury-test.mp4
```

FFmpeg doit etre installe.

## Workflow GitHub Actions

Le workflow `.github/workflows/fury-video.yml` est distinct. Il se lance manuellement ou lors d'une modification dans `fury/`. Il ne modifie pas les workflows existants.

L'export est disponible comme artefact `fury-video` pendant 7 jours.
