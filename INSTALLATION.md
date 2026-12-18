# Carnet EPS — déploiement

La version V2.6 est intégrée directement dans les fichiers de l'application et publiée via GitHub Pages.

## Mise à jour
- Dépôt : https://github.com/maxence786-png/carnet-eps
- Application : https://maxence786-png.github.io/carnet-eps/
- Les ressources de programmation 2026-2027 sont embarquées dans `programmation-data.js`.
- Le service worker utilise le cache V17 pour charger les nouveaux fichiers.

## Fonctionnalités V2.6
- Onglet « Mon planning » : créneaux LEROUX des cinq cycles, filtres jour/cycle/semaine, accès à la saisie individuelle et collective.
- Onglet « Document de programmation » : répartition des collègues, classes, activités, EDT général, périodes, activités, contraintes et planning tennis.
- Dictée vocale et validation avant enregistrement des observations.
- Aucune migration IndexedDB : les données locales de la V2.5 sont conservées.

## Limite du classeur source
La plage nommée `install` utilisée par les formules de salle est en erreur (#REF!) dans le fichier reçu. L'application n'invente donc pas de salle pour les créneaux : cette information est signalée comme non attribuée et devra être corrigée dans le classeur source pour être importée automatiquement.

Avant une mise à jour importante, exporter une sauvegarde depuis l'onglet « Données ». Les listes d'élèves et observations restent locales à l'appareil et ne sont pas envoyées dans le dépôt GitHub.
