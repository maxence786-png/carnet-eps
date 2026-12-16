# Carnet EPS — Version 1.6

Application web progressive (PWA) de prise de notes pédagogiques en EPS.

## Fonctionnalités présentes
- Gestion des classes et des élèves.
- Import CSV avec sélection des colonnes et aperçu avant import.
- Détection facultative de la colonne « Classe » pour répartir les élèves.
- Affichage limité au prénom et à l'initiale du nom dans l'interface.
- Fiches individuelles et historique des observations.
- Ajout et suppression d'observations.
- Saisie rapide d'une observation depuis une classe, avec rattachement facultatif à une séance.
- Dictée vocale en français avec reconstruction des résultats pour limiter les répétitions.
- Stockage local dans IndexedDB et fonctionnement PWA avec cache des ressources.

## Dictée vocale
La reconnaissance vocale dépend du navigateur, de l'appareil et parfois d'une connexion. Le texte reconnu peut être relu et modifié avant enregistrement. La saisie manuelle reste disponible.

## Données et confidentialité
Les classes, élèves et observations sont enregistrés localement dans le navigateur. Ne publiez jamais de listes réelles d'élèves ni d'observations dans le dépôt GitHub. La suppression des données du site ou du stockage du navigateur peut entraîner leur perte : effectuez régulièrement une sauvegarde depuis l'application lorsque cette fonction est disponible.

Le stockage local ne suffit pas, à lui seul, à garantir la conformité réglementaire d'un usage en établissement. Faites valider les usages et traitements par l'établissement et son délégué à la protection des données avant d'y enregistrer des données réelles.

## Mise à jour
Remplacez à la racine du dépôt les sept fichiers de l'archive : `index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, `icon.svg` et `README.md`. Attendez la publication GitHub Pages, puis fermez et rouvrez l'application ou actualisez la page. N'effacez pas les données du site pour forcer la mise à jour : cela pourrait supprimer les données locales.

## Périmètre de la V1.6
Cette version comprend la gestion des classes/élèves, les observations individuelles, la saisie rapide et la dictée vocale. L'analyse IA, les appréciations de cycle et de semestre, ainsi que l'import/analyse des résultats Pronote ne sont pas encore intégrés.

## Historique
- **V1.6** : observations individuelles saisies depuis une séance et rattachées à l'élève, à la classe, au cycle et à la séance.
- **V1.5** : amélioration du traitement des résultats de dictée ; rattachement des observations rapides à une séance ; cache PWA V6.
- **V1.4** : saisie rapide d'observations et première dictée vocale.
- **V1.3** : fiches élèves et historique des observations.
- **V1.2** : import CSV avec détection/répartition par classe.
- **V1.1** : import CSV avec sélection des colonnes, aperçu et affichage anonymisé.
