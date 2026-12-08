# Fury - integration Rigby2D

Cette integration est independante du moteur SVG existant. Elle n'est pas appelee par le workflow Fury historique et ne modifie aucun autre workflow.

## Pourquoi Rigby2D

Rigby2D est un editeur d'animation 2D a squelette, open source sous licence MIT ou Apache-2.0. Son CLI Node.js sait inspecter, valider, auto-rigger un PSD en couches et rendre des animations en MP4, WebM ou sequence PNG.

Documentation officielle :
- https://rigby2d.com/docs/
- https://rigby2d.com/docs/cli.html
- https://rigby2d.com/docs/export.html
- https://github.com/jaisurya-dev-art/rigby2d

## Limite importante de l'image de reference

L'image actuelle du personnage est une illustration aplatie. Le rigging automatique documente attend un PSD avec des calques de parties du corps, ou un projet Rigby2D existant. Un fichier PNG aplati ne donne pas au logiciel les bras, jambes, cheveux, queue et vetements separes.

Il faut donc preparer une illustration en couches avant de pouvoir obtenir un rig utilisable. Ne pas lancer l'auto-rig sur une image aplatie en pretendant que les articulations seront correctes.

## Workflow d'essai

Le workflow `.github/workflows/fury-rigby2d.yml` est volontairement declenche uniquement a la main. Il clone Rigby2D, installe ses dependances et verifie les commandes CLI. Si un PSD en couches est present dans le depot, le workflow peut aussi :
1. generer un projet `.rigby` par AutoRig ;
2. inspecter le projet ;
3. rendre une previsualisation WebM.

Le workflow se declenche uniquement lors de changements dans `fury/rigby2d/` ou dans son propre fichier, ou a la demande. Il ne lance pas le workflow SVG.

## Lancer localement

Prerequis : Node.js 20+, npm et FFmpeg.

```bash
git clone https://github.com/jaisurya-dev-art/rigby2d.git
cd rigby2d
npm install
node bin/rigby.js --help
node bin/rigby.js autorig /chemin/vers/personnage-en-calques.psd --out personnage.rigby
node bin/rigby.js inspect personnage.rigby
node bin/rigby.js render personnage.rigby --all --out preview.webm
```

Le rendu CLI utilise l'application Rigby2D ou Chromium/Playwright avec GPU selon le moteur choisi. Les runners GitHub Actions peuvent ne pas avoir de GPU materiel ; le test CLI ne garantit donc pas que le rendu accelere fonctionnera dans CI.

## Etat

Integration initiale : verification du CLI et pipeline optionnel pour un PSD en couches. Aucun rig de notre personnage n'est encore pret, car le PSD en couches n'a pas ete fourni.
