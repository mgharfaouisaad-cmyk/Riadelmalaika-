# Mio — registre de continuité des projets

Dernière révision : 2026-12-29  
Branche de travail : `mio-preview`  
Nature du document : index de pilotage, pas une copie des données des projets.

## Règles de gouvernance

- GENESIS CORE / Mio coordonne les travaux, mais chaque projet conserve ses propres dépôts, bases, comptes, clés, fichiers et décisions.
- Ne jamais connecter ni réutiliser les ressources d'un projet pour un autre.
- Le dépôt historique `genesis-benchmark` et son archive restent distincts de Mio.
- Le dépôt `Riadelmalaika-` est utilisé pour le workspace Mio selon la décision récente. Cela ne donne aucun droit de réutiliser les ressources du projet opérationnel Riad El Malaika.
- Aucune migration de base, suppression, dépense, action externe payante ou connexion à une ressource ambiguë sans validation explicite.
- Une réalisation n'est « terminée » qu'après vérification. Les statuts doivent distinguer : prévu, en cours, déployé, testé.

## Portefeuille

### 1. GENESIS CORE — Mio
**Statut : en cours. Priorité principale.**

Objectif : compagnon de travail dans les conversations ChatGPT, avec continuité, mémoire structurée, analyse, reprise des dossiers et coordination CORE.

État connu :
- Workspace Next.js 15 / React 19 / TypeScript présent dans le dépôt `Riadelmalaika-`.
- Branche `mio-preview` : 23 commits en avance sur `main` lors du dernier audit du 29 décembre 2026.
- Dernier déploiement Vercel de la branche preview : état `READY`.
- Le projet Vercel `mio-workspace` a la protection SSO activée sur les déploiements non personnalisés.
- Le README décrit une fondation local-first ; la synchronisation cloud et les parcours d'authentification doivent être considérés comme non validés tant qu'un test réel de connexion, écriture et relecture n'a pas été effectué.
- Le catalogue des espaces de projets est présent dans la branche preview ; les données de travail détaillées doivent rester sourcées et ne pas être inventées.

Prochaines actions :
1. Vérifier la branche preview, le build, le CI et la protection d'accès.
2. Formaliser les dossiers et mémoires avec source, date, confiance et statut de vérification.
3. Ajouter une vue « reprise du travail » qui expose la dernière décision, les blocages et la prochaine action de chaque projet.
4. Valider séparément toute future base dédiée à Mio ; ne pas réutiliser une base Riad ou celle d'un autre projet.
5. Concevoir l'intégration ChatGPT comme interface conversationnelle, sans prétendre modifier l'interface native ni accéder automatiquement à tout l'historique.

### 2. EduConnect
**Statut : projet actif indépendant.**

Objectif : SaaS scolaire multi-établissements au Maroc, en français, arabe/RTL et anglais.

Prochaines actions connues :
- Audit du module enseignant : classes, affectations, présence, devoirs et évaluations.
- Vérifier la source de vérité des classes et les affectations des enseignants.
- Résoudre et tester l'expiration des sessions.
- Préserver les routes et fonctionnalités de référence existantes.

Frontière : dépôt, Supabase, données, secrets et déploiements EduConnect uniquement.

### 3. Riad El Malaika — audit opérationnel
**Statut : audit à poursuivre.**

Périmètre confirmé : dépenses exclusivement communes pour la crèche et l'école primaire.

Prochaines actions :
- Continuer l'audit des données et des dépenses communes.
- Vérifier les rapprochements et les responsabilités avant toute publication ou évolution fonctionnelle.

Frontière : ce dossier opérationnel est distinct du dépôt Mio qui porte encore un ancien nom historique. Ne jamais réutiliser sa base, ses comptes ou ses données pour Mio.

### 4. WA Business AI
**Statut : cadrage et intégration à poursuivre.**

Objectif : assistant commercial WhatsApp pour le Maroc, français, arabe et darija ; prise de commandes, relance de prospects et rendez-vous.

Prochaines actions :
- Clarifier le parcours Meta / WhatsApp Business et les prérequis de numéro.
- Garder le budget à zéro : aucune souscription ni dépense sans accord.
- Ne pas mélanger les ressources avec GENESIS.

### 5. Léo
**Statut : prototype à rendre réellement testable.**

Objectif : lionceau doré 3D, attachant et joueur, compagnon pour enfants, d'abord sur iPhone.

Prochaines actions :
- Résoudre le problème de personnage absent ou rendu brun/vide.
- Stabiliser l'identité visuelle 3D et la voix masculine chaleureuse.
- Tester une interaction réelle et continue, pas un simple diaporama.

Frontière : projet indépendant de Mio et de GENESIS.

### 6. PlanningPZAS
**Statut : projet indépendant, cloisonnement strict.**

Prochaines actions :
- Continuer uniquement dans les ressources dédiées PlanningPZAS.
- Ne jamais réutiliser les dépôts, bases, comptes, clés ou fichiers des autres projets.

### 7. Gestion de stock Excel
**Statut : spécification fonctionnelle connue, réalisation à vérifier.**

Objectif : gestion de produits alimentaires pour 3 à 5 dépôts, entrées et sorties, automatisations, contrôles et tableau de bord.

Contraintes : pas de gestion des lots ni des dates de péremption.

Prochaine action : reprendre le classeur et remplacer le script global qui a échoué par une mise en œuvre testable, étape par étape.

### 8. Studio vidéo arabe — « العم بشير »
**Statut : création en cours.**

Objectif : chansons et vidéos poétiques en arabe littéraire, style 3D.

Prochaines actions :
- Maintenir une identité de personnage cohérente entre les vues.
- Consolider la fiche de référence, les éléments Kling et la continuité des scènes.

### 9. Syndic de copropriété
**Statut : dossier documentaire.**

Prochaine action : conserver les décisions relatives au quorum, à la seconde assemblée, aux représentants et à la validation des points financiers dans un procès-verbal clair, sans inventer de votes ou de signatures.

### 10. GENESIS Benchmark — archive
**Statut : archive de référence, pas le produit Mio actif.**

Prochaine action : préserver les éléments historiques et les rendre consultables sans les mélanger au développement de GENESIS CORE.

## Méthode de mise à jour

Pour chaque projet, Mio doit conserver :
- le dernier état vérifié et sa date ;
- la dernière décision explicite ;
- les tâches ouvertes et les blocages ;
- la prochaine action concrète ;
- les ressources autorisées et les frontières à respecter ;
- la preuve de réalisation (commit, test, document ou validation).

Toute information issue d'un souvenir ou d'un ancien échange doit être marquée « historique / à revalider » lorsqu'elle n'a pas été vérifiée dans la ressource active.
