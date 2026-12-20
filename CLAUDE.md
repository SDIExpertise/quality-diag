# CLAUDE.md — Règles du projet Tree-Map

## 1. Documentation & Source de vérité
- Lis `@PRD.md` avant toute nouvelle fonctionnalité pour respecter le périmètre validé.
- Consulte `@architecture.md` avant de créer ou modifier un module afin d'identifier ses dépendances (`from`, `type`, `to`) et les fichiers critiques.
- Mets à jour `@architecture.md` dès qu'un module, une relation ou un fichier critique change.

## 2. Avant de coder
- Vérifie les fichiers et dépendances déjà installés avant d'en ajouter de nouveaux ; n'installe aucune librairie si une solution existe déjà dans le projet.
- Présente ton plan d'action et attends validation avant d'écrire du code pour toute modification touchant plusieurs modules `core` ou `feature`.
- Vérifie avant d'appliquer : assure-toi que le fichier ou la fonction ciblée existe réellement dans l'état actuel du dépôt.

## 3. Pendant le code
- Écris le minimum de code qui fonctionne ; évite toute sur-ingénierie ou abstraction prématurée.
- Respecte le typage strict et la séparation des modules définie dans l'arbre indenté (`core`, `feature`, `sub`, `hook`, `utility`).
- N'utilise jamais de valeurs ou clés API en dur dans le code ; stocke-les exclusivement dans `.env` (ignoré par Git).
- Ne supprime et ne contourne jamais une règle de sécurité ou de validation pour faire passer un build ; corrige la cause racine.

## 4. Après modification & Validation
- Lance les vérifications (types, build, tests) après chaque modification significative.
- Ne valide jamais une tâche sans avoir testé le comportement modifié.
- Limite chaque réponse à l'essentiel : résume uniquement les fichiers modifiés, les vérifications effectuées et les points bloquants éventuels.

## 5. Handoffs & reprise de session
- Structure : un seul `docs/HANDOFF.md` (maître) + un fichier daté par session dans `docs/handoffs/` (template : `_TEMPLATE.md`).
- En fin de session, mets à jour `docs/HANDOFF.md` et crée un mini-handoff `docs/handoffs/YYYY-MM-DD-<slug>.md`.
- Un handoff doit rester court et actionnable : objectif, prochaines étapes, blocages, pointeurs fichiers. Pas de recopie d'historique. Jamais de secrets.
- **Quand l'utilisateur tape simplement `Reprends`** : lis `docs/HANDOFF.md` puis le dernier mini-handoff référencé, et poursuis sans redemander le contexte.
