# Handoff — 2026-12-29 — Back-office tarification

## Objectif de la session
Ouvrir le CRUD des règles tarifaires dans le back-office EasyAdmin, et créer une page d'édition 2D de la grille forfaitaire packs (grille Liciweb +20 €).

## Ce qui a été fait

### Phase 1 — CRUD règles tarifaires
- `src/Pricing/Entity/PricingRule.php` : ajout des virtual getters/setters nécessaires au form EasyAdmin (`getDiagnosticIdString`/`set`, `getParametersJson`/`set`, `getConditionsJson`/`set`, `setVersion`, `setCalculationType`, `setEffectiveFrom`, `setEffectiveTo`, `setActive`)
- `src/Backoffice/Controller/PricingRuleCrudController.php` : NEW et EDIT réactivés (DELETE toujours désactivé), `ChoiceField` pour le diagnostic (liste dynamique), `ChoiceField` pour le type de calcul, `CodeEditorField` JSON pour paramètres et conditions, `createEntity()` avec valeurs par défaut valides pour le constructeur

### Phase 2 — Grille tarifaire éditable
- `src/Pricing/Entity/BundlePriceGrid.php` : entité (gridKey, label, prices[7], active, updatedAt), méthode `update()`
- `src/Pricing/Repository/BundlePriceGridRepository.php` : `findByKey()`, `findAllIndexed()`
- `migrations/Version0035_bundle_price_grid.php` : CREATE TABLE + 5 lignes seed (apartment_small/large, house_xs/sm/md)
- `src/Pricing/Calculator/BundlePriceCalculator.php` : injection optionnelle `?BundlePriceGridRepository` — DB prioritaire sur la constante GRID, fallback const si null (tests inchangés)
- `src/Backoffice/Controller/BundlePriceGridController.php` : GET/POST `/admin/bundle-prices`
- `templates/backoffice/bundle_prices.html.twig` : tableau 5 × 7 inputs numériques
- `src/Backoffice/Controller/DashboardController.php` : entrée menu « Grille tarifaire » (fa-table)

Commits : `3886152` (Liciweb pricing) + `417d752` (backoffice), poussés sur `main`.

## Prochaines étapes
1. `docker compose exec app bin/console doctrine:migrations:migrate --no-interaction` — appliquer la migration 0035.
2. Ouvrir `/admin/bundle-prices` : vérifier l'affichage et tester un save.
3. Ouvrir `/admin?crudAction=new&crudControllerFqcn=...PricingRuleCrudController` : tester la création d'une règle.
4. **TVA = 0,00 €** — investiguer `VatCalculator` : taux non configuré pour les diagnostics.
5. **Remise 5% paiement en ligne** — câbler `DiscountCalculator` dans `CheckoutWizardService` pour `payment_mode=online`.
6. Tester l'envoi mail via Mailpit (`messenger:consume async` + commande test).

## Blocages
- Aucun.
