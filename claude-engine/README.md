# Moteur d'animation 2D (canvas) + rendu vidéo — export complet

Le dessin et l'animation sont en **JavaScript (canvas 1920x1080, HTML)**. Python (Playwright) appelle `draw(t)` image par image,
récupère un JPEG et l'envoie à **ffmpeg** (30 fps, libx264 crf 19). Tout est piloté par le temps `t` (secondes) : aucune image n'est stockée.

## Installation
    pip install -r requirements.txt
    playwright install chromium
    sudo apt install ffmpeg          # 6.1 utilisé
Les scripts utilisent des chemins relatifs : les lancer **depuis le dossier `v/`**.

## Démarrage rapide (reproductible, vérifié : sortie identique octet par octet)
    cd v
    sh make_all.sh      # reconstruit s2..s8 puis p2, p3, p4, p5 depuis s.html
    python3 q5.py       # images de test (adapter la page et les temps)
    sh render_all.sh    # rend A (fin scène 1) + B (scène 2) + C (scène 3) et assemble

## Contenu de `v/` (arborescence d'origine, à plat)
**Moteur (HTML/JS)**
- `s.html` : base v1 (personnages, décor lycée, caméra, téléphone, `window.draw(t)`)
- `fx.js` : effet volume/ombres/lumière, ajouté en fin de page pour fabriquer `s2.html`
- `s2.html` … `s8.html` : versions successives du moteur (s8 = moteur final : visages, yeux, bouches, joues, bras à ressort, gestes occasionnels)
- `s8_old.html`, `p2old.html` : sauvegardes avant modifications
- `sc.js`, `sc3.js`, `sc4.js`, `sc5.js` : **scénarios** (plans, caméra, moments où chacun parle) : scène 1 fin, scène 2, scène 3 v1, scène 3 v2
- `p2.html` (scène 1 fin), `p3.html` (scène 2), `p4.html` / `p5.html` (scène 3 v1 / v2 + couloir) : pages finales prêtes au rendu

**Construction (Python, patchent le HTML par remplacements de texte)**
- chaîne moteur : `m.py` (s2→s3) → `m2.py` (s3→s4) → `m3.py` (s4→s5) → `m4.py` (s5→s6) → `m5.py` (s6→s7)
- `m4b.py` (patch téléphone dans la main, après `m4.py`) et `make_s8.py` (s7 → balancement de tête → gestes occasionnels → `s8.html`)
- `make_all.sh` enchaîne toute la chaîne ; `render_all.sh` rend et assemble la vidéo complète
- scénarios : `build.py` (s8 + `sc.js` → p2.html), `build3.py` (p2 + `sc3.js` → p3.html), `build4.py` (p3 + `sc4.js` → p4.html), `build5.py` (p3 + `sc5.js` + patchs visage → p5.html)
- `s2.html` s'obtient par : `cp s.html s2.html`, remplacer `const X=document` par `let X=document`, puis ajouter `fx.js` à la fin

**Rendu (Python + Playwright + ffmpeg)**
- `r.py`, `r2.py`…`r5.py` : rendu séquentiel (r2..r5 = même script pointant vers s2..s5.html)
- `par.py`, `par7.py`, `parp2.py`, `parg.py` : rendu **parallèle sur 2 processus** puis concat `-c copy`. `parg.py` est la version générique :
      python3 parg.py <page.html> <durée_s> <préfixe_sortie>      # ex. python3 parg.py p5.html 68 D  -> D.mp4
- `q.py`…`q6.py` : rendent ~10 images de test (feuille de contact) pour vérifier avant un rendu complet
- `head.py`, `fix.py` : re-rendent seulement le début d'une vidéo pour la corriger sans tout refaire
- `A.txt`, `B.txt`, `C.txt`, `D.txt`, `ab.txt`, `list.txt` : listes `file xxx.mp4` pour la concat ffmpeg
- `../render_pipeline.sh` : commandes ffmpeg (version verticale, compression, concat)

## API JavaScript à connaître
- `draw(t)` : dessine l'image au temps `t` (s). Le moteur garde un état (ressorts des bras, humeurs) : pour un rendu en morceaux, rejouer ~45 images avant le début du morceau (déjà fait dans `parg.py`).
- `person(id, o)` : `id` = hugo / mathis / lea / emma ; `o` = `{x,y,s,t,walk,look,down,mood,talk,blush,phone,pocket,wave,lap,reach,whisper,sit,lean,hdx,hdy,hrot,closed,boost,redhead,holdR,holdL,nog}`
- humeurs : `''`, tired, skeptic, sly, shy, shock, panic, laugh, worry
- caméra : `cam(x,y,zoom)` ; en scène 3 les clés sont dans `CK` de `sc5.js`

## Points d'attention pour l'intégration
- les durées/timings de voix sont des fenêtres `talk` dans les `sc*.js`
- un rendu de ~1 min prend ~15-20 min sur 2 CPU ; une tâche CI devra paralléliser davantage
- les fichiers vidéo ne sont pas inclus (voir `.gitignore`)
