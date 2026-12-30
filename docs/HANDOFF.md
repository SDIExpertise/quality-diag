# HANDOFF — Quality'Diag

> Fichier maître unique. Résume le dernier chantier et sert de point d'entrée à la reprise.
> Pour reprendre : tape simplement `Reprends` dans une nouvelle session.

## Objectif actuel
Module CMS éditorial opérationnel (parcours A/B/C PRD §2 : création, édition, dépublication). Médiathèque centralisée (§2.6) avec picker réutilisable dans l'éditeur. RBAC étendu avec `ROLE_CHIEF_EDITOR`. Prochaines cibles : voter author-scoped Rédacteur, workflow working-copy pour articles publiés (B.5–B.8), timestamps createdAt/updatedAt sur Article.

## Dernier état
- Date : 2026-12-30
- Dernier mini-handoff : `docs/handoffs/2026-12-30-cms-editorial-complete.md` (menu unifié, RBAC, liste avancée, médiathèque, picker)
- Stack active : Symfony 7.4 LTS, PHP 8.3, FrankenPHP, PostgreSQL 16, Mailpit — via `docker compose`.
- Tests : 279 tests, 729 assertions (non recouvert : médiathèque).
- Migrations : `Version0001` → `Version0040_cms_media` (toutes appliquées en prod).
- Dépendances : `payplug/payplug-php` 4.2. À faire : `composer require symfony/http-client` (transitif seulement).
- Modules Security + Diagnostic + Pricing + Customer + Package + Cart + Checkout (socle) + Property + Project + Appointment + CheckoutWizard + Order (15.1 + 15.2 + 15.4) + Payment (16.x MVP) + Qualification + **CMS éditorial complet (articles + médiathèque)** opérationnels.

## Reporté (dépend d'autres modules)
- **Security** : `GuestCheckoutGuard` (après Checkout.CheckoutSession), `CheckoutSessionVoter`/`OrderVoter`, `EmailVerifier` + reset password (après Customer.AccountActivation).
- **Diagnostic** : fiche publique `templates/diagnostic/fiche.html.twig` — après vitrine catalogue.
- **Pricing** : évaluation des `conditions` JSON (règles conditionnelles) — à introduire quand les règles métier le nécessitent ; back-office `PricingAdmin` (module 18).
- **Package** : `RuleEvaluator` disponible, à câbler dans `PackageRecommender` pour l'éligibilité fine ; `PackageAdmin` (module 18) ; fiche publique pack — après vitrine.
- **Cart** : `10.4 PersistentSummary` — attend LiveComponent côté Wizard ; ventilation HT/VAT au niveau cart — reportée au module Order ; remises cart-level — après Checkout Wizard.
- **Checkout** : `11.6 InlineValidation` fine ; extraction LiveComponent par étape — amélioration future ; revalidation disponibilités dans Resume — attend Appointment.AvailabilityCalendar. `PricingVersionProvider` — attend admin tarifaire. Scheduling de `app:checkout:expire` — attend ops.
- **CheckoutWizard (11.1)** : flux invité → compte — attend AccountActivation ; règles conditionnelles — attend module 7.
- **Appointment (12.1)** : slots `AVAILABLE` créés en back-office — attend module 18.7.
- **Order (15)** : snapshot TVA multi-taux ; `OrderAdmin` (18.2).
- **Payment (16)** : worker Messenger `async` ; `RefundService` (16.5) ; `DeferredBookingService` (16.6) ; `PaymentReconciliation` (16.4).

## Prochaines étapes

### CMS (suite directe de la session en cours)
1. **Voter author-scoped Rédacteur** — migration : `created_by_id` UUID sur `article` (null pour legacy) + `ArticleVoter` sur VIEW/EDIT/PUBLISH/DELETE. Rédacteur (ROLE_EDITOR) ne modifie que **ses** brouillons.
2. **Workflow working-copy (B.5–B.8)** — étendre `article_revision` avec flag `is_working_copy` + bouton "Appliquer sur la version publique". Tant qu'édition non validée, version publique inchangée.
3. **Tri createdAt/updatedAt sur Article** — migration ajout colonnes timestamps + `#[HasLifecycleCallbacks]`.
4. **Recherche dans `body_blocks` JSON** — colonne `search_text` matérialisée au save (plus simple que fonction DQL JSONB).
5. **Variantes images responsive** (LiipImagineBundle) et **SVG sanitisé** (`enshrined/svg-sanitize`) pour la médiathèque.

### Backlog existant (hors CMS)
6. Passer une commande de test : vérifier checkbox CGV présente, non pré-cochée, bloquante. Contrôler en DB : `SELECT cgv_accepted, cgv_accepted_at, cgv_accepted_ip, cgv_version FROM "order" ORDER BY created_at DESC LIMIT 1;`
7. Vérifier l'e-mail dans Mailpit : pièce jointe `CGV_2026-12-01_v2.0.pdf` présente et lisible.
8. Vérifier `/admin/bundle-prices` (grille 5×7 éditable) et tester la création d'une règle tarifaire.
9. **TVA = 0,00 €** — investiguer `VatCalculator` : taux non configuré ou logique manquante pour les diagnostics.
10. **Remise 5% paiement en ligne** — vérifier si `DiscountCalculator` est câblé lors de `payment_mode=online` dans `CheckoutWizardService`.
11. Vérifier l'envoi réel dans Mailpit (démarrer `messenger:consume async` + passer une commande).
12. Câbler `RuleEvaluator` dans `CheckoutWizardService::submitProjectStep()` si enrichissement de session nécessaire.
13. Enrichir `PackageRecommender` avec `RuleEvaluator` pour éligibilité fine.
14. Tester PayPlug en sandbox (`sk_test_...` + tunnel public pour `PAYPLUG_NOTIFICATION_URL`).

## Commande webhook FakeGateway (dev)
Pour simuler un paiement confirmé après `Payer maintenant` :
```bash
PAYMENT_REF=<provider_reference depuis DB> && EVENT_ID="evt_$(date +%s)" && SECRET="change-me-fake-secret" && PAYLOAD="{\"event_id\":\"${EVENT_ID}\",\"provider_reference\":\"${PAYMENT_REF}\",\"status\":\"paid\"}" && SIG=$(php -r "echo hash_hmac('sha256', '$PAYLOAD', '$SECRET');") && curl -X POST http://localhost:8080/webhooks/payment/fake -H "Content-Type: application/json" -H "X-Payment-Signature: $SIG" -d "$PAYLOAD"
```

## Blocages
- Aucun.

## Post-mortem nav — 500 prod (2026-12-29)
**Chantier** : Refonte navigation (plan `change-le-menu-pour-sunny-quasar.md`) — 4 entrées desktop, méga-menu 2 colonnes (par projet + par diagnostic), tiroir mobile accordéon, pied de page 2 colonnes.

**Erreur prod** : `RoutingExtension::getPath(): Argument #1 must be of type string, null given` sur `base.html.twig` ligne 207.

**Cause racine** : Les `path()` calls dans le tiroir mobile utilisaient des guillemets typographiques Unicode (`'` U+2018 / `'` U+2019) au lieu des apostrophes ASCII (`'` U+0027). Twig ne les reconnaît pas comme délimiteurs de chaîne — il traite `'app_checkout_start'` comme un nom de variable (lookup `$context["'app_checkout_start'"]` → `null`). Probablement introduits par l'auto-correction d'un éditeur de texte lors du copier-coller.

**Fix** : Script Python pour remplacer les guillemets curly par des apostrophes droites uniquement dans les blocs Twig `{{ }}` / `{% %}` / `{# #}` du fichier `templates/base.html.twig`. Commit `4c92487`, poussé sur `main`.

**Leçon** : Toujours vérifier que les `path()` dans les blocs Twig compilent en string literals PHP (`getPath("route_name", ...)`) et non en variable lookups (`getPath(($context["'route_name'"] ?? null), ...)`). La différence est visible dans `var/cache/prod/twig/*.php` après `cache:warmup`.

## Fichiers clés
- `PRD.md`, `architecture.md`, `design-quality-gate.md`
- `Dockerfile`, `compose.yaml`, `Caddyfile`, `.env`
- `composer.json`, `config/packages/*.yaml`, `config/services.yaml`
- `src/Shared/{Money,Address,Identifier,Clock,Audit}/`
- `src/Customer/Entity/Customer.php`, `src/Customer/Repository/CustomerRepository.php`
- `src/Security/Authentication/LoginFormAuthenticator.php`, `src/Security/Webhook/WebhookSignatureVerifier.php`
- `src/Customer/Entity/{Customer,Organization,AccountActivationToken}.php`
- `src/Customer/Service/AccountActivationService.php`
- `src/Customer/Controller/{AccountActivationController,CustomerSpaceController}.php`
- `src/Diagnostic/Entity/Diagnostic.php`, `src/Diagnostic/Service/DiagnosticCatalog.php`
- `src/Pricing/Entity/{PricingRule,BundlePriceGrid}.php`, `src/Pricing/Repository/BundlePriceGridRepository.php`, `src/Pricing/Calculator/{PriceCalculator,VatCalculator,DiscountCalculator,BundlePriceCalculator,LiveQuoteCalculator,PricingContext,PriceQuote}.php`
- `src/Project/Entity/Project.php`, `src/Project/Enum/ProjectType.php`
- `src/Property/Entity/Property.php`, `src/Property/Service/{PropertyNormalizer,GeocoderInterface,ApiAdresseGeocoder}.php`, `src/Property/Component/PropertyFormComponent.php`
- `src/Package/Entity/{DiagnosticPackage,DiagnosticPackageItem}.php`, `src/Package/Service/{PackagePriceCalculator,PackageRecommender,PackageComparator}.php`
- `src/Cart/Entity/{Cart,CartItem}.php`, `src/Cart/Service/{CartManager,AntiDuplicateResolver,CartRecalculator}.php`
- `src/Checkout/Entity/CheckoutSession.php`, `src/Checkout/Enum/{CheckoutState,CheckoutStep,CheckoutTransition}.php`
- `src/Checkout/Service/{CheckoutStateMachine,CheckoutSessionFactory,CheckoutResumeService,CheckoutTokenGenerator,CheckoutWizardService}.php`
- `src/Checkout/Controller/CheckoutWizardController.php`
- `src/Checkout/Dto/{ProjectStepInput,DiagnosticsStepInput,BookingStepInput}.php`
- `src/Checkout/Message/ExpireCheckoutSessions.php`, `src/Checkout/MessageHandler/ExpireCheckoutSessionsHandler.php`
- `src/Checkout/Command/ExpireCheckoutSessionsCommand.php`
- `src/Appointment/Entity/{Appointment,AppointmentRequest,AppointmentProposal}.php`
- `src/Appointment/Service/{AppointmentRequestService,TemporaryLockService}.php`
- `src/Appointment/Component/AvailabilityCalendarComponent.php`, `src/Checkout/Component/DiagnosticListComponent.php`, `src/Shared/Twig/MoneyExtension.php`
- `src/Appointment/Dto/PreferredSlot.php`
- `src/Order/Entity/{Order,OrderItem}.php`, `src/Order/Enum/{OrderStatus,OrderPaymentStatus,OrderItemSource}.php`
- `src/Order/Repository/{OrderRepository,OrderItemRepository}.php`
- `src/Order/Service/{OrderFactory,OrderReferenceGenerator}.php`, `src/Order/Notification/{OrderEmailFactory,OrderNotifier,SendOrderEmail,SendOrderEmailHandler,OrderEmailKind}.php`, `templates/email/*`
- `src/Payment/Entity/{Payment,PaymentWebhook}.php`, `src/Payment/Enum/{PaymentStatus,PaymentWebhookStatus}.php`
- `src/Payment/Gateway/{PaymentGatewayInterface,PaymentGatewayRegistry}.php`, `src/Payment/Gateway/Fake/FakeGateway.php`, `src/Payment/Gateway/PayPlug/PayPlugGateway.php`
- `src/Payment/Service/{PaymentIntentService,PaymentWebhookProcessor}.php`, `src/Payment/Controller/PaymentWebhookController.php`
- `migrations/Version0001_shared_audit_log.php` → `migrations/Version0017_payment.php`
- `config/packages/workflow.yaml` (états Checkout §16.1)
- `templates/base.html.twig` (block nav global), `templates/checkout/_layout.html.twig` (block nav masqué), `templates/checkout/{step_project,step_diagnostics,step_booking,step_payment,payment_return,payment_cancel,confirmation}.html.twig`
- `assets/styles/components/nav.css`, `assets/styles/app.css`
- `templates/components/{Button,Card,ProjectSelector,CheckoutProgress,PropertyForm,AddressAutocomplete,DiagnosticList,DiagnosticCard,PackCard,PackComparison,CartSummary,PriceBreakdown,PaymentMethodSelector}.html.twig`
- `assets/styles/{tokens,base,app}.css`, `assets/styles/components/{button,card,project-selector,checkout-progress,forms,customer-form,address-autocomplete,diagnostic-card,pack-card,cart-summary,price-breakdown,payment-method-selector,states}.css`, `assets/controllers/{selectable,submit_loading,price_flash,address_autocomplete}_controller.js`

## Commandes utiles
- `docker compose up -d` — démarrer la stack
- `docker compose exec app bin/console <cmd>` — Symfony CLI
- `docker compose exec app vendor/bin/phpunit` — tests
- Mailpit UI : http://localhost:8025
- App : http://localhost:8080 ; parcours : `/checkout/start`
