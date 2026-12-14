# Carnet EPS — V1.0

Première base mobile-first, installable (PWA), sans compte et avec stockage local IndexedDB.

## Fonctionnalités incluses
- Gestion des classes et des élèves.
- Ajout individuel et import CSV (exporter Excel/Numbers en CSV UTF-8).
- Organisation de l'année, cycles et séances.
- Date et résumé collectif pour chaque séance.
- Semestres personnalisés avec dates indépendantes des cycles.
- Export et restauration d'une sauvegarde JSON.
- Cache hors ligne des fichiers de l'application.

## Lancer / publier
Le projet est statique : déposer les fichiers à la racine d'un dépôt GitHub puis activer GitHub Pages (Settings → Pages → Deploy from a branch → main → /(root)). Ouvrir l'URL HTTPS sur Android ou iPad et utiliser « Ajouter à l'écran d'accueil » / « Installer ».

## Limites de cette première version
- Les observations individuelles détaillées, la dictée, la transcription et l'IA ne sont pas encore implémentées.
- Import Excel/Numbers direct non inclus : passer par CSV.
- IndexedDB n'est pas chiffré par l'application ; la sauvegarde JSON est en clair. Ne pas y enregistrer de données réelles d'élèves avant validation par la direction et le DPO de l'établissement.
- Le fonctionnement hors ligne doit être vérifié après le premier chargement en ligne sur les appareils cibles.
