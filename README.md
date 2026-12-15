# Carnet EPS — V1.1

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


## Mise à jour — import anonymisé des élèves
- Choix des colonnes prénom et nom dans l'import CSV.
- Aperçu avant validation et détection des doublons dans la classe.
- Seule l'initiale du nom est affichée dans les listes ; le nom complet reste dans le stockage local pour distinguer les homonymes et éviter les doublons.
- Les fiches existantes restent intactes dans le stockage local.
- En cas d'homonymie sur le prénom et l'initiale, un numéro différencie l'affichage.


## V1.2 — Import multi-classes depuis CSV
- Détection automatique des colonnes « classe », « class », « division » ou « groupe ».
- Sélection manuelle de la colonne classe si son intitulé est différent.
- Aperçu des classes détectées et du nombre d’élèves par classe.
- Création automatique des classes manquantes et affectation des élèves.
- Réutilisation des classes déjà présentes et prévention des doublons par classe.
- Si aucune colonne classe n’est utilisée, les élèves sont importés dans la classe actuellement sélectionnée, comme auparavant.


## V1.4 — Saisie rapide
- Formulaire d'observation rapide directement dans la vue d'une classe.
- Sélection d'un élève, catégorie, date et texte libre.
- Dictée vocale française si l'API SpeechRecognition est disponible dans le navigateur ; relecture et validation manuelles avant enregistrement.
- Les observations sont stockées localement dans IndexedDB et incluses dans les sauvegardes.
- La dictée vocale peut nécessiter une connexion et n'est pas garantie hors ligne.
