# Quality'Diag

Tunnel de vente, configurateur de diagnostics immobiliers et moteur de commande pour **Quality'Diag by SDI Expertise**. Un particulier qualifie son projet, décrit son bien, obtient une proposition tarifaire définitive, commande à l'unité ou via un pack, choisit un créneau et paie en ligne ou réserve sans paiement immédiat — sans création de compte obligatoire.

**Stack :** Symfony · FrankenPHP (worker mode) · Doctrine + PostgreSQL · Symfony UX Live Components + Stimulus + AssetMapper · EasyAdmin · Messenger · Mailer · Mercure (optionnel).

## Pour comprendre ce projet en 2 minutes

**→ Lire [`architecture.md`](./architecture.md).**

Trois sections : (1) arbre indenté de toutes les fonctionnalités avec leur type (`core`, `feature`, `sub`, `hook`, `utility`), (2) table des relations inter-modules (`from | type | to`), (3) fichiers critiques par fonctionnalité. Avant toute modification, vérifier dans la table de relations les nœuds en amont et en aval pour anticiper les effets de bord.

## Documents de référence

| Fichier | Rôle |
|---|---|
| [`PRD.md`](./PRD.md) | **Quoi et pourquoi** — spécification fonctionnelle et technique complète (v1.0 + v1.1 CMS/Billing). |
| [`architecture.md`](./architecture.md) | **Comment c'est câblé** — cartographie relationnelle des modules, dépendances, fichiers. |
| [`design-quality-gate.md`](./design-quality-gate.md) | **Règles visuelles non négociables** — interdictions anti-patterns IA et direction artistique Architectural Premium. À relire avant tout composant UI. |

## Principes directeurs

- Monolithe Symfony modulaire par domaines métier (PRD §13.1, §14). **Pas de dépendance circulaire entre modules.**
- Toute logique critique (qualification, tarification, paiement, réservation) reste serveur et déterministe.
- Le navigateur ne constitue jamais une preuve de paiement ni une source de vérité sur les prix.
