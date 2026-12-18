# Kit d’intégration Carnet EPS V2.6

Le connecteur GitHub a permis de lire le dépôt mais a refusé les écritures. Ce kit contient donc le module prêt à intégrer manuellement lorsque les droits d’écriture GitHub seront rétablis.

## Fichiers
- `planning-v2.6-addon.js` : données compactées du planning 2026-2027 (tous les collègues, 5 cycles, semaines A/B) et logique de consultation/saisie.
- `index-insertions.html` : fragments HTML à ajouter dans `index.html`.
- `styles-additions.css` : styles à ajouter à la fin de `styles.css`.

## Intégration
1. Ajouter les deux boutons `Planning` et `Document source` dans la navigation.
2. Ajouter les deux sections `timetable` et `sourceDoc` dans `main`, avant la section `planning`.
3. Ajouter le dialogue `planningObservationDialog` avant `classDialog`.
4. Ajouter `<script src="planning-v2.6-addon.js"></script>` juste après `app.js`.
5. Ajouter le contenu de `styles-additions.css` à la fin de `styles.css`.
6. Dans `sw.js`, remplacer le nom du cache `carnet-eps-v1-cache-16` par `carnet-eps-v1-cache-17`.

Le module réutilise la base IndexedDB et les fonctions existantes de Carnet EPS. Il ne supprime ni ne migre les données actuelles.

## Limite identifiée dans le fichier source
La grille de répartition indique les enseignants, classes, activités, horaires et semaines A/B. Elle ne donne pas une salle nominative pour chaque ligne. Les installations mentionnées dans le classeur comprennent la halle de tennis, le gymnase, CO1, CO2 et le terrain de football ; la correspondance précise salle/créneau devra être ajoutée si elle figure dans une autre grille ou un document complémentaire.
