# Handoff — 2026-12-30 — CMS éditorial : menu unifié, RBAC, liste, médiathèque, picker

## Objectif de la session
Compléter le module CMS pour couvrir les parcours A/B/C du PRD §2 : permissions, liste éditoriale, médiathèque centralisée, réutilisation d'images dans l'éditeur.

## Ce qui a été fait

**Fixes infra EasyAdmin** (nécessaires pour que le backoffice rende)
- Null-check favicon pour routes custom `/admin/*` → `templates/backoffice/_layout.html.twig` + 5 templates migrés (b0ec046)
- Event listener qui initialise l'AdminContext pour les routes custom non-CRUD → `src/Backoffice/EventListener/AdminContextInitializer.php` (dd5cc6e)
- Filtre Twig `|string` inexistant remplacé par `~ ''` dans `editor.html.twig` (63d3469)

**Menu + RBAC** (35f77fa)
- Menu unifié : section unique "Contenu" avec sous-menu "Blog" (Articles/Catégories/Tags) + Pages & Guides + Pages Villes + Équipe + Avis clients. Section "SEO" dédiée.
- `ROLE_CHIEF_EDITOR` ajouté dans `role_hierarchy` : `ROLE_ADMIN → ROLE_CHIEF_EDITOR → ROLE_EDITOR → ROLE_READONLY`.

**Permissions + statut archivé** (b53bc2b)
- `publish/unpublish/archive/delete` → `ROLE_CHIEF_EDITOR`
- `Article::STATUS_ARCHIVED` + `archive()` + `isArchived()`
- Nouvelles routes `/article/{id}/archive` et `/article/{id}/delete`
- `unpublish?target=archived|draft` (parcours C.5)

**Liste éditoriale avancée** (07ccf37)
- `ArticleRepository::searchAdmin()` : filtres status/catégorie/auteur, recherche titre/slug/body, tri, pagination 25/page
- Controller accepte `?category=&author=&sort=&dir=&page=`
- Route `/articles/bulk` (ROLE_CHIEF_EDITOR) : actions groupées publier/archiver/supprimer
- Template : filtres select, pagination numérique, checkboxes + barre d'actions groupées, badge Archivé

**Médiathèque (Module 4 PRD §2.6)** (b3e0904, migration `Version0040_cms_media`)
- Entité `Media` + repository (table `cms_media`)
- `MediaUploader` : validation MIME réelle via `finfo`, 10 Mo max, JPG/PNG/WebP/AVIF, dimensions auto
- `MediaController` : list grille (ROLE_EDITOR), upload, édition métadonnées, delete (ROLE_CHIEF_EDITOR, bloqué si média référencé dans article publié)
- `CmsArticleController::uploadImage` utilise maintenant `MediaUploader` (persistance DB + validation renforcée)
- Entrée menu "Médiathèque"

**Picker médiathèque dans l'éditeur** (ddbf4aa)
- Route API `/admin/cms/media/picker.json`
- Modal plein écran avec search debounce + filtre format + pagination
- Boutons overlay sur la cover + bouton topbar "🖼 Médiathèque" (insère un bloc image EditorJS au curseur)

## Prochaines étapes (priorité décroissante)
1. **Voter author-scoped Rédacteur** — Rédacteur limité à **ses** brouillons. Nécessite migration : ajouter `created_by_id` (UUID Customer) sur Article + repopulation (null pour legacy) + `ArticleVoter` sur VIEW/EDIT/PUBLISH/DELETE.
2. **Workflow working-copy (B.5–B.8)** — tant qu'un article publié est en cours d'édition, la version publique reste inchangée ; validation = remplacement. Option simple : étendre `article_revision` avec un flag `is_working_copy` + bouton "Appliquer sur la version publique".
3. **Tri `createdAt` / `updatedAt`** — migration ajout colonnes timestamps sur Article + listener `#[HasLifecycleCallbacks]`.
4. **Recherche dans `body_blocks` JSON** — colonne `search_text` matérialisée au save (plus simple qu'une fonction DQL JSONB).
5. **Variantes images responsive** — LiipImagineBundle (thumb/medium/large).
6. **SVG sanitisé** — `composer require enshrined/svg-sanitize` + ajouter à `MediaUploader::ALLOWED`.
7. **Lecteur (ROLE_READONLY) sur /admin** — actuellement pas autorisé sur `/admin`. Si besoin de consulter articles en lecture seule, ajouter `ROLE_READONLY` dans `access_control` et créer un voter qui bloque toute écriture.

## Blocages
- Aucun. Dernier déploiement OK, migration 0040 passée.

## Vérifications effectuées
- [x] `lint:twig`, `lint:container`, `php -l` sur tous les fichiers touchés
- [x] `debug:router` confirme toutes les routes `cms_media_*` et `cms_article_*`
- [ ] Tests unitaires (non lancés — Docker local éteint). Les tests existants ne couvrent pas la médiathèque.
- [ ] Parcours manuel en prod : uploader un média → l'insérer via picker → publier → tenter de supprimer le média (doit être bloqué)

## Fichiers clés ajoutés/modifiés
- `src/Backoffice/EventListener/AdminContextInitializer.php` (nouveau)
- `src/Backoffice/Controller/{DashboardController,CmsArticleController,MediaController}.php`
- `src/Content/Entity/{Article,Media}.php`
- `src/Content/Repository/{ArticleRepository,MediaRepository}.php`
- `src/Content/Service/MediaUploader.php` (nouveau)
- `migrations/Version0040_cms_media.php` (nouveau)
- `templates/backoffice/_layout.html.twig` (nouveau)
- `templates/backoffice/cms/{list,editor,media_list}.html.twig`
- `config/packages/security.yaml`, `config/services.yaml`
- `assets/controllers/cms_editor_controller.js`
