# Carnet EPS — Version 5.13

Application web progressive (PWA) de prise de notes pédagogiques en EPS.

## Fonctionnalités présentes — V5.13
- Gestion des classes et des élèves, import CSV et affichage limité au prénom et à l'initiale du nom.
- Fiches élèves, observations individuelles et collectives, saisie rapide et dictée vocale.
- Cycles, séances, programmation, planning et documents de programmation.
- Évaluations, suivi des compétences, bilans de cycle et appréciations EPS.
- Suivi de classe en tant que professeur principal : rendez-vous, appréciations des collègues et documents.
- Suivi éducatif : mots, rapports, retenues, exclusions et échéances.
- Préparation de messages aux parents, historique local et copie vers NEO (l'envoi reste manuel).
- Appui réglementaire facultatif aux messages : articles L.511-1 et R.511-1 du Code de l'éducation et ajout d'un extrait du règlement intérieur.
- Cahier de texte, suivi scolaire, fiches de suivi et bilans élèves.
- Sauvegarde et restauration des données du carnet.
- Application PWA avec stockage local et cache des ressources.

## Dictée vocale
La reconnaissance vocale dépend du navigateur, de l'appareil et parfois d'une connexion. Le texte reconnu peut être relu et modifié avant enregistrement. La saisie manuelle reste disponible.

## Données et confidentialité
Les classes, élèves et observations sont enregistrés localement dans le navigateur. Ne publiez jamais de listes réelles d'élèves ni d'observations dans le dépôt GitHub. La suppression des données du site ou du stockage du navigateur peut entraîner leur perte : effectuez régulièrement une sauvegarde depuis l'application lorsque cette fonction est disponible.

Le stockage local ne suffit pas, à lui seul, à garantir la conformité réglementaire d'un usage en établissement. Faites valider les usages et traitements par l'établissement et son délégué à la protection des données avant d'y enregistrer des données réelles.

## Mise à jour
Après validation et fusion des modifications sur `main`, GitHub Pages publie automatiquement la nouvelle version selon la configuration du dépôt. Fermez puis rouvrez l'application ou actualisez la page. Si l'ancienne version reste affichée, attendez quelques instants et relancez l'application : le cache PWA se renouvelle à l'activation du nouveau service worker. N'effacez pas les données du site pour forcer la mise à jour : cela pourrait supprimer les données locales.

## Périmètre actuel — V5.13
Carnet EPS regroupe désormais plusieurs espaces de suivi pédagogique et éducatif. Les fonctions sont accessibles depuis les onglets de l'application. Certaines aides (dictée, catégorisation, références réglementaires) restent indicatives et nécessitent une vérification par l'enseignant.

Les messages aux parents sont préparés et conservés localement. Leur transfert et leur envoi dans NEO sont manuels. Les références réglementaires proposées ne constituent pas une qualification juridique des faits et ne déterminent pas une sanction : elles doivent être vérifiées et adaptées au règlement intérieur de l'établissement.

## Historique
- **V1.6** : observations individuelles saisies depuis une séance et rattachées à l'élève, à la classe, au cycle et à la séance.
- **V1.5** : amélioration du traitement des résultats de dictée ; rattachement des observations rapides à une séance ; cache PWA V6.
- **V1.4** : saisie rapide d'observations et première dictée vocale.
- **V1.3** : fiches élèves et historique des observations.
- **V1.2** : import CSV avec détection/répartition par classe.
- **V1.1** : import CSV avec sélection des colonnes, aperçu et affichage anonymisé.


## Version 1.8
- Ajout du module « Fiches de suivi » : fiche hebdomadaire par élève, deux objectifs personnalisés, grille du lundi au vendredi sur sept créneaux, codes A/B/C/D, signatures/initiales des adultes et bilans de fin de semaine.
- Historique des fiches, modification, suppression et impression/export PDF via la fonction d'impression du navigateur.
- Les fiches sont stockées localement dans IndexedDB et incluses dans les sauvegardes JSON.
- Migration IndexedDB version 4 : ajout du magasin `followups` sans suppression des données existantes.


## V1.9 — Dictée et classement des observations
- Dictée vocale en phrase unique, résultat final accepté une seule fois pour limiter les répétitions.
- Zone de dictée générale dans une classe, avec propositions de répartition par élève.
- Catégorisation indicative des observations, modifiable avant validation.
- Saisie/dictée individuelle rapide à côté de chaque élève.
- Aucune observation issue de la dictée générale n'est enregistrée sans validation explicite.


## Version 2.0
- Ajout d'une capture rapide depuis l'accueil : saisie ou dictée d'un compte rendu, sélection ou détection de la classe, association facultative à une séance.
- Proposition de répartition des observations par élève avec catégorie suggérée et vérification manuelle obligatoire avant enregistrement.
- Ajout d'un champ distinct pour le bilan collectif, conservé dans l'historique de la classe sans être attribué à un élève.
- Les propositions non attribuées ou les prénoms ambigus doivent être corrigés manuellement. La classification repose sur des règles locales simples, pas sur une IA distante.
- Les données restent stockées dans IndexedDB sur l'appareil. Exporter une sauvegarde avant toute mise à jour importante.


## Version 2.1 — ergonomie et lisibilité
- Refonte visuelle pour améliorer la lisibilité sur téléphone et tablette : typographie agrandie, champs plus confortables, boutons plus faciles à toucher, hiérarchie visuelle renforcée.
- Navigation conservée et rendue plus lisible, avec accès rapide aux onglets pendant le défilement.
- Ajout d'une recherche instantanée dans la liste des classes.
- Clarification du parcours de capture rapide : saisir/dicter, vérifier, puis enregistrer.
- Aucune migration de base de données : les données V2.0 existantes restent dans les mêmes magasins IndexedDB.
- Cache PWA renouvelé pour déclencher la mise à jour des fichiers.

## Limites à garder en tête
La détection de classe, des élèves et des catégories est une aide locale fondée sur des règles simples. Elle doit être vérifiée par l'enseignant et ne remplace pas son jugement. La dictée dépend du navigateur et peut nécessiter une connexion.


## Version 2.3 — version visible
- Affichage permanent de la version V2.3 dans l'en-tête supérieur, à côté du nom Carnet EPS.
- Le numéro de version est également mis à jour dans le pied de page.
- Cache PWA renouvelé pour que l'en-tête actualisé soit chargé après publication.
- Aucune modification de la base IndexedDB : les données locales existantes sont conservées.


## V2.3 — structuration pédagogique
- Version affichée dans l'en-tête et le pied de page.
- Programmation des cycles enrichie : APSA, classe, objectifs d'apprentissage et compétences.
- Préparation de séance : classe associée, objectif, situations pédagogiques, matériel, résumé collectif et notes individuelles enregistrées dans les profils élèves.
- Nouveau module Évaluations & compétences : création de grilles par classe/cycle, critères personnalisés, niveaux et commentaires par élève.
- Nouveau module Suivi scolaire : import CSV de résultats avec rapprochement strict des élèves déjà présents dans la classe ; les lignes non rapprochées sont ignorées et comptabilisées, les doublons sont ignorés lors d’un nouvel import.
- Les profils élèves regroupent désormais observations, résultats scolaires importés et résultats d'évaluations EPS.
- IndexedDB passe en version 5 avec deux magasins supplémentaires ; les données existantes sont conservées. Les sauvegardes incluent les évaluations et résultats scolaires.
- Le suivi scolaire est un import CSV préparatoire : il ne s'agit pas d'une connexion directe à Pronote. Les colonnes attendues doivent être présentes (prénom, nom, classe, matière, note).


## V2.4 — tableau de bord et recherche globale
- Nouveau tableau de bord avec recherche globale des classes et des élèves, accessible dès l'accueil. Les résultats d'élèves continuent d'afficher uniquement le prénom et l'initiale du nom.
- Accès direct à la fiche individuelle depuis les résultats de recherche et les observations récentes.
- Vue des fiches de suivi dont la période couvre la date du jour, avec ouverture directe de la fiche.
- Flux des cinq observations les plus récentes pour retrouver rapidement l'activité pédagogique.
- Aucun nouveau magasin IndexedDB et aucune migration de base : les données V2.3 sont conservées.
- Cache PWA renouvelé (V15).
- Les indicateurs et raccourcis sont descriptifs : ils ne produisent aucun diagnostic ni jugement automatique sur les élèves.


## V2.5 — suivi de la progression pédagogique

- Ajout sur l'accueil d'un aperçu de l'avancement des cycles.
- Filtre par classe, avec prise en compte des cycles rattachés à une classe ou ouverts à toutes les classes.
- Indicateurs descriptifs : séances préparées (objectif, situations, résumé ou matériel renseigné), séances avec bilan/observations, évaluations et résultats saisis.
- Aucun niveau de maîtrise ni jugement d'élève n'est calculé automatiquement.
- Version visible V2.5 et cache de l'application renouvelé.
- Aucune modification du schéma IndexedDB : les données V2.4 sont conservées.

Les indicateurs décrivent uniquement les informations présentes dans le carnet. Une séance non renseignée n'est pas nécessairement une séance non réalisée.


## V2.6 — planning importé et consultation de la programmation
- Import intégré du classeur de programmation 2026-2027 : cinq cycles, enseignants, classes, activités, jours, horaires et semaines A/B.
- Onglet « Mon planning » filtrable, limité aux créneaux LEROUX, avec accès direct à une saisie individuelle et collective.
- Dictée vocale dans la saisie de séance ; validation explicite avant enregistrement local.
- Onglet « Document de programmation » : répartition détaillée de tous les collègues, EDT général, configuration, périodes, activités, planning tennis et contraintes.
- Aucune migration IndexedDB : les données V2.5 sont conservées.
- La plage nommée « install » du classeur source est en erreur (#REF!) ; les salles ne sont donc pas attribuées automatiquement à chaque créneau. Cette limite est signalée dans l’application plutôt que de deviner les installations.
- Cache PWA renouvelé (V17).


## V2.7 — ergonomie et identité visuelle
- Refonte visuelle globale : palette harmonisée, hiérarchie des titres, cartes plus lisibles, boutons et champs plus confortables.
- Amélioration de la navigation et des retours visuels sur téléphone et tablette.
- Présentation plus claire du planning personnel et du document de programmation.
- Version V2.7 affichée dans l'en-tête et le pied de page.
- Aucune migration IndexedDB : les données locales et les fonctionnalités existantes sont conservées.
- Cache PWA renouvelé (V18).


## V2.8 — tableau de bord opérationnel
- Ajout d'un aperçu des prochains créneaux personnels sur l'accueil, avec ouverture directe de la saisie d'observations.
- Détection du cycle en cours à partir des périodes du classeur lorsque les dates sont exploitables ; sinon affichage explicite de créneaux tous cycles confondus.
- Accès direct au planning complet conservé.
- Présentation mobile en cartes compactes.
- Aucune migration IndexedDB : toutes les données locales existantes sont conservées.
- Cache PWA renouvelé (V19).


## V2.9 à V3.3 — profils, suivi et bilans

- **V2.9 — Profil élève enrichi :** chronologie unifiée des observations EPS, évaluations, résultats scolaires et fiches hebdomadaires ; accès direct à la création d'une fiche de suivi.
- **V3.0 — Repères hebdomadaires :** aperçu du nombre de fiches couvrant la semaine en cours et du nombre d'élèves concernés. Les indicateurs restent descriptifs.
- **V3.1 — Saisie et dictée :** conservation de la capture locale existante avec propositions vérifiables ; aucune reconnaissance automatique n'enregistre de note sans validation.
- **V3.2 — Continuité pédagogique :** la chronologie reprend les rattachements déjà présents aux cycles et séances ; les séances liées sont ouvrables directement depuis le profil. Aucun rattachement incertain n'est créé.
- **V3.3 — Bilans :** impression d'un bilan individuel depuis le profil et d'une synthèse de classe depuis la vue de classe, avec export PDF via la fonction d'impression du navigateur.
- Aucun changement de schéma IndexedDB : les données des versions précédentes sont conservées.
- Les documents imprimés sont générés localement dans le navigateur. Vérifier leur contenu et leur destinataire avant toute transmission.
- Cache PWA renouvelé (V20).


## V3.4 — lecture simplifiée du planning général

- Nouvelle présentation de la répartition des classes, activités et collègues.
- Choix d'un regroupement **par jour, par classe, par enseignant ou par activité**.
- Tous les cycles sont affichés par défaut ; les filtres permettent ensuite de réduire l'affichage.
- Recherche élargie aux classes, activités, collègues, jours, horaires et cycles.
- Créneaux restructurés : horaire et semaine, classe, activité, cycle et enseignant sont visuellement séparés.
- Compteur des affectations, classes et enseignants correspondant aux filtres.
- Bouton de réinitialisation lorsque la recherche ne retourne aucun créneau.
- Mise en page adaptée au téléphone et à la tablette.
- Le planning source, les affectations et les données locales ne sont pas modifiés.
- Cache PWA renouvelé (V21).


## V3.5 — calendrier hebdomadaire et semaines A/B

- Ajout d'une vue calendrier regroupée par jour, avec les horaires, classes, activités, cycles et enseignants.
- Navigation rapide entre l'ensemble des créneaux, la semaine A et la semaine B ; les filtres cycle, jour, collègue et recherche restent appliqués.
- Les créneaux de LEROUX ouvrent directement la saisie des observations ; les créneaux des collègues restent consultables sans action d'écriture.
- Présentation responsive en colonnes sur grand écran et en liste sur téléphone.
- Les jours et semaines sont ceux du classeur source : aucune date ni salle n'est inventée.
- Aucune modification du stockage local ou des données élèves.
- Cache PWA renouvelé (V22).


## V3.6 — journal transversal des observations

- Nouvel onglet « Observations » regroupant les remarques individuelles et les bilans collectifs déjà enregistrés.
- Filtres combinables par classe, élève, catégorie et période ; recherche dans le contenu, le cycle et la séance.
- Accès direct à la fiche de l'élève ou à la classe depuis chaque résultat.
- Tri chronologique décroissant et compteur des résultats.
- Données consultées exclusivement dans le stockage local du navigateur ; aucune transmission externe.
- Aucune migration IndexedDB et aucune suppression/modification des observations existantes.
- Cache PWA renouvelé (V23).

 
## V3.7 — suivi éducatif et disciplinaire

- Nouvel espace dédié aux mots dans le carnet, heures de colle, rapports d'incident et exclusions.
- Saisie au clavier ou dictée vocale avec relecture avant validation.
- Association à une classe et à un élève ; dates, horaires et suivi complémentaire.
- Rappel daté pour les mots à vérifier ; date et heure pour les retenues.
- Échéances visibles sur l'accueil et dans le planning, avec accès au suivi complet.
- Historique filtrable, modification, clôture et suppression d'une entrée.
- Nouveau magasin IndexedDB disciplineRecords (migration incrémentale DB v6, sans toucher aux données existantes).
- Cache PWA renouvelé (V24). Les rappels sont affichés dans l'application ; ils ne constituent pas une notification système en arrière-plan.


## V3.8 — historique éducatif dans les fiches élèves

- Les mots, retenues, rapports d'incident et exclusions sont désormais visibles dans la fiche individuelle de l'élève concerné.
- Accès à la fiche de l'élève directement depuis une entrée du suivi éducatif.
- Possibilité de clôturer une entrée depuis la fiche individuelle ; l'état est synchronisé avec la page « Mots & incidents » et les rappels.
- Correction de la normalisation des accents et des expressions de reconnaissance dans la dictée du suivi éducatif.
- Aucune nouvelle migration IndexedDB : les données V3.7 sont conservées.
- Cache PWA renouvelé (V25).


## V3.9 — préparation de messages aux familles

- Nouvel onglet « Messages aux parents », également accessible depuis la fiche individuelle.
- Sélection d’un élève puis des observations à intégrer ; les trois plus récentes sont présélectionnées.
- Génération locale d’un objet et d’un texte modifiables, avec formule d’appel et signature personnalisables.
- Copie de l’objet, du corps ou de l’ensemble pour collage dans la messagerie intégrée NEO.
- Aucun compte NEO, mot de passe, adresse de parent ou donnée d’élève n’est transmis à un service externe. Aucun envoi automatique n’est réalisé ; le choix du destinataire et la validation finale restent dans NEO.
- Aucune migration IndexedDB : les données existantes sont conservées. Cache PWA renouvelé (V26).


## V4.0 — suivi des communications avec les familles

- Historique local des messages aux parents : brouillons, messages copiés pour NEO et messages marqués comme envoyés après confirmation manuelle.
- Modèles de départ selon le motif : point général, progrès, investissement, comportement, situation à échanger et félicitations. Le texte reste modifiable et les observations restent les faits sources.
- Filtres de l'historique par classe et état ; accès aux messages récents depuis la fiche individuelle.
- Possibilité de copier l'objet, le texte ou l'ensemble ; l'application ne se connecte pas à NEO et n'effectue aucun envoi.
- Migration IndexedDB V7 ajoutant le magasin parentMessages. Les données existantes sont conservées.
- Les sauvegardes/restaurations incluent désormais les communications et le suivi disciplinaire.
- Cache PWA renouvelé (V27).


## Version 4.1 — Cahier de texte
- Préparation de textes de cahier de texte par classe et par date, avec titre, objectifs, contenu, bilan et suite de séance.
- Proposition facultative du bilan collectif déjà saisi pour la classe et la date.
- Exclusion systématique des observations individuelles de la génération automatique du cahier de texte.
- Brouillons conservés localement, modifiables, recherchables, copiables dans Pronote ou exportables en fichier texte.
- Aucun accès automatique à Pronote et aucun envoi distant.
- Sauvegarde/restauration étendue aux brouillons du cahier de texte (IndexedDB version 8).


## Version 4.2 — Planning hebdomadaire
- Nouvelle vue calendrier du planning personnel, organisée du lundi au vendredi.
- Lecture immédiate des horaires, classes, activités, cycles et alternance semaines A/B.
- Recherche rapide par classe ou activité et filtres existants conservés.
- Accès direct à la saisie des observations depuis chaque créneau.
- Vue par cycle conservée en complément de la vue semaine.


## Version 4.3 — Finitions des communications et du cahier de texte
- Recherche dans l'historique des messages aux familles (objet, contenu, élève, classe).
- Confirmation de l'envoi accessible depuis le brouillon après enregistrement, avec validation explicite.
- Le statut « envoyé » conserve sa date réelle ; repasser en brouillon efface l'ancienne date d'envoi.
- Copier le texte d'un brouillon existant actualise son état « copié pour NEO ».
- Date du jour proposée automatiquement lors de l'ouverture du cahier de texte.


## Version 4.4 — Liaison planning / cahier de texte
- Depuis la fenêtre de saisie d'un créneau du planning, ouverture directe d'un brouillon de cahier de texte.
- Préremplissage de la classe, de la date, de l'activité et des informations de créneau réellement présentes dans la programmation.
- La passerelle ne crée pas de date calendaire artificielle et n'envoie rien dans Pronote.
- Si la classe n'existe pas encore dans Carnet EPS, l'application demande de la créer avant de rattacher le brouillon.


## Version 4.5 — Bilans individuels
- Nouvelle page de synthèse par élève et par période.
- Regroupement local des observations EPS, évaluations, fiches de suivi, suivi éducatif/discipline et résultats scolaires importés.
- Chaque catégorie peut être incluse ou exclue du bilan.
- Aperçu à relire et impression / export PDF via le navigateur.
- Le bilan est factuel : aucun niveau global, moyenne ou jugement automatique n'est calculé.
- Aucune donnée élève n'est transmise à un service externe.


## Version 4.6 — Accès direct depuis la fiche élève
- Ajout d'un raccourci « Préparer le bilan individuel » dans chaque fiche élève.
- La classe et l'élève sont préselectionnés dans la page Bilans élèves ; la période et les rubriques restent modifiables avant génération.


## Version 4.7 — Fiabilisation des sauvegardes
- Format de sauvegarde versionné (format 3, compatible avec les sauvegardes antérieures reconnues).
- Contrôle préalable de la structure de chaque collection et de l'identifiant de chaque entrée avant toute modification des données locales.
- Restauration réalisée dans une transaction IndexedDB unique : soit l'ensemble est restauré, soit aucune collection n'est remplacée.
- Les anciennes sauvegardes qui ne contiennent pas encore les modules récents sont complétées avec des collections vides, sans effacer les données existantes du fichier.


## Version 4.8 — Sécurisation de l'aperçu des bilans
- Un changement de classe, d'élève, de période ou de rubriques invalide l'aperçu précédent.
- Un bilan incomplet ne peut plus laisser croire que l'ancien document correspond aux nouveaux critères sélectionnés.
- Le bouton d'impression ne conserve que le dernier bilan effectivement généré et vérifié.


## Version 4.9 — Bilans groupés par classe
- Possibilité de générer en une seule fois les bilans individuels des élèves d'une classe pour une période donnée.
- Chaque élève dispose d'une page distincte dans le document imprimable.
- Les élèves sans aucune donnée dans les rubriques sélectionnées sur la période sont signalés et ignorés, afin d'éviter les pages vides.
- Les mêmes filtres de rubriques et les mêmes règles de confidentialité que pour le bilan individuel sont appliqués.


## Version 5.0 — Préparation d'appréciations EPS
- Nouvelle page dédiée à la préparation d'une appréciation individuelle à partir des observations EPS, évaluations et fiches de suivi déjà enregistrées.
- Sélection de l'élève, de la période et du format (développé, standard ou court).
- Proposition modifiable, puis copie manuelle dans le bulletin ou l'outil institutionnel.
- Les formulations sont construites localement à partir des données présentes ; aucune IA externe ni transmission de données nominatives.
- Les éléments sources sont comptabilisés et rappelés pour faciliter la vérification.
- Aucun jugement global, niveau automatique ou note n'est inventé : l'enseignant garde la responsabilité de la formulation finale.
- Aucun changement de base de données ; les données existantes sont conservées.


## V5.0 — appréciations EPS
- Préparation d'une appréciation individuelle à partir des observations, évaluations et fiches de suivi locales.
- Formats court, standard et développé ; texte modifiable et copiable.
- Aucune transmission à une IA externe.

## V5.1 — appréciations groupées
- Génération d'une proposition par élève d'une classe pour une période donnée.
- Les élèves sans données correspondantes sont signalés et ignorés, sans appréciation inventée.
- Résultat groupé modifiable et copiable en une fois.
- Les données restent locales ; aucune modification du schéma IndexedDB.


## V5.2 — bilans de fin de cycle
- Synthèse par classe et cycle des évaluations explicitement liées au cycle.
- Comptage descriptif des niveaux par critère, sans moyenne ni classement automatique.
- Restitution individuelle des résultats et observations associées.
- Identification du nombre d'élèves sans données, sans leur attribuer de résultat.
- Impression / PDF via la fenêtre d'impression du navigateur.
- Traitement local uniquement, sans changement de base de données.



## Version 5.10 — commandes rapides et configuration IA
- Ajout d'un accès rapide à la configuration de la clé API IA depuis la barre supérieure.
- La clé API est enregistrée localement sur l'appareil et n'est pas incluse dans les sauvegardes exportées.
- Ajout d'un test de connexion à l'API pour vérifier la clé configurée.
- Ajout de commandes rapides pour exporter et restaurer une sauvegarde des données du carnet.
- La génération de synthèses assistée par IA reste à finaliser : la configuration de la clé et son test ne signifient pas que toutes les fonctions IA sont déjà connectées.
- Les données pédagogiques restent stockées localement dans le navigateur ; effectuer une sauvegarde régulière avant toute mise à jour importante.


## Nouveautés V5.2 à V5.5
- Bilans de fin de cycle avec synthèse par critère et suivi individuel.
- Analyse des compétences par classe et cycle, avec répartition descriptive des niveaux renseignés.
- Suivi chronologique de progression d'un élève sur un critère, sans interprétation automatique en cas de niveaux personnalisés.
- Générateur de documents individuels ou de synthèse de classe, avec choix des rubriques et période, aperçu et impression/PDF.
- Les documents sont construits localement à partir des données déjà enregistrées. Aucun envoi automatique ni transmission à un service externe.


## Version 5.11 — appui réglementaire des messages aux parents
- Ajout d'une sélection facultative de références du Code de l'éducation dans le module « Messages aux parents ».
- Références proposées : articles L.511-1 (obligations des élèves) et R.511-1 (rôle du règlement intérieur), avec liens directs vers Légifrance.
- Possibilité d'ajouter la référence et un extrait exact du règlement intérieur de l'établissement.
- Import local d'un PDF textuel du règlement intérieur (jusqu'à 15 Mo et 80 pages) avec extraction du texte dans le navigateur ; l'enseignant sélectionne manuellement le passage exact à joindre. Les PDF scannés sans couche texte ne sont pas reconnus automatiquement.
- Les références sont ajoutées au brouillon, jamais envoyées automatiquement. L'enseignant doit vérifier leur pertinence, leur actualité et l'extrait du règlement avant utilisation.
- Ces références sont des repères généraux : elles ne qualifient pas juridiquement les faits et ne déterminent pas une sanction.


## Version 5.13 — version visible et actualisation PWA
- Harmonisation du numéro affiché dans l'en-tête et le pied de page.
- Cache PWA renouvelé (V51) pour déclencher la récupération des fichiers actualisés.
- Aucune migration IndexedDB : les données locales existantes sont conservées.


## Version 5.13 — fiabilisation
- Normalisation des identités lors de l'import CSV pour éviter les doublons liés aux accents, à la casse et aux espaces.
- Export de sauvegarde fiabilisé : URL temporaire conservée pendant le téléchargement puis libérée.
- Annulation de restauration réinitialisant correctement le champ fichier ; effacement des données exécuté dans une transaction IndexedDB atomique.
- Version visible harmonisée et cache PWA renouvelé.
- Application PWA uniquement, sans génération d'APK.
