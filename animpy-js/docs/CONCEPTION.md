# Conception (pourquoi ça marche)
- **Fonction pure du temps** : une pose = f(clips planifiés, t). Pas d'état, pas de ressorts, pas de `Date`/timers (vérifié par `run_tests.py`).
- **Canaux** : chaque clip écrit des canaux numériques (`lean`, `hroll`, `aRx`, `blush`, `eyeO`…). Les canaux préfixés `+` sont additifs (posture),
  les autres sont mélangés par priorité avec une enveloppe lisse (aucun saut). `ox` (position) et `face` (orientation) sont **persistants**.
- **Deux phases** : phase 1 (corps/visage, indépendante des autres) puis phase 2 (bras, tête, regard qui dépendent du partenaire : ancres du corps du partenaire).
- **Cinématique inverse** : bras et jambes à 2 segments avec « pôle » continu ; les mains rejoignent des points du corps du partenaire (dos…) → pas de faux câlin,
  vérifié par des tests géométriques (main au-delà de l'axe du partenaire, côté dos, bras jamais étirés, têtes non superposées).
- **Dessin en passes** quand deux personnages sont en contact : bras arrière → jambes/torse → bras avant → têtes.
- **Aucune collision incohérente** : les approches s'arrêtent à `gap` ; les têtes sont écartées d'une distance minimale (`headSpread`).
