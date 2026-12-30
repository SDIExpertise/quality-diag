# Quality'Diag — Architecture relationnelle

**Statut :** cartographie pré-code (greenfield). Dérivée de `PRD.md` (v1.0 + v1.1) et de `design-quality-gate.md`.
**Lecture :** 2 minutes pour comprendre le projet, puis utiliser la table de relations pour anticiper tout effet de bord avant modification.

Convention de typage des nœuds :
- `core` — brique transverse sans laquelle rien ne tourne.
- `feature` — fonctionnalité métier visible (utilisateur ou admin).
- `sub` — sous-fonctionnalité d'une `feature`.
- `hook` — déclencheur événementiel (webhook, transition workflow, handler Messenger, event Live).
- `utility` — service transverse réutilisable.

Types de relations (section 2) : `uses`, `triggers`, `depends on`, `persists in`, `listens to`, `publishes to`, `renders via`.

**Règle d'or :** le graphe des modules doit rester acyclique (PRD §14). Toute arête qui boucle doit être réfutée avant implémentation.

---

## 1. Arbre indenté des fonctionnalités

```
0. Platform [core] — socle technique Symfony/FrankenPHP (PRD §13).
├── 0.1 SymfonyKernel [core] — kernel HTTP, DI container, config.
├── 0.2 FrankenPHP + Caddy [core] — runtime PHP, HTTP/2-3, worker mode.
├── 0.3 DoctrineORM + Migrations [core] — persistance PostgreSQL.
├── 0.4 SymfonyWorkflow [core] — machines à états Checkout / Order / Payment / Appointment.
├── 0.5 SymfonyMessenger [core] — bus asynchrone, retries, failure transport.
├── 0.6 SymfonyMailer [utility] — envoi d'e-mails transactionnels.
├── 0.7 SymfonyNotifier [utility] — notifications multi-canaux.
├── 0.8 SymfonyCache [utility] — cache applicatif et HTTP.
├── 0.9 SymfonyValidator + Serializer [utility] — validation et (dé)sérialisation.
├── 0.10 SymfonyUX LiveComponent + TwigComponent [utility] — UI serveur réactive (PRD §13.3).
├── 0.11 Stimulus + AssetMapper + Importmap [utility] — front sans bundler Node (PRD §13.4).
├── 0.12 Mercure Hub [utility, optionnel] — temps réel (PRD §13.8, facultatif).
└── 0.13 EasyAdmin [utility] — socle CRUD du back-office (PRD §13.6).

1. Shared [core] — primitives de domaine partagées (PRD §14).
├── 1.1 Money [utility] — montants monétaires décimaux (bannir le flottant, PRD §7.6).
├── 1.2 Address [utility] — value object d'adresse normalisée.
├── 1.3 Identifier [utility] — UUID / ULID.
├── 1.4 Clock [utility] — abstraction du temps (testable).
└── 1.5 Audit [utility] — service d'écriture d'AuditLog (PRD §15.18).

2. Security [core] — authentification, autorisations, protections (PRD §17).
├── 2.1 GuestCheckoutGuard [sub] — autorise la commande sans compte.
├── 2.2 Authentication [feature] — login, reset, vérification e-mail.
├── 2.3 Voter + AccessControl [sub] — isole les données par client.
├── 2.4 RateLimiter [utility] — protection des endpoints sensibles.
├── 2.5 CsrfProtection [utility] — formulaires Symfony.
└── 2.6 WebhookSignatureVerifier [utility] — vérifie les webhooks prestataires.

3. Customer [feature] — gestion des particuliers et pros (PRD §15.1-15.2).
├── 3.1 CustomerProfile [sub] — CRUD identité et contact.
├── 3.2 Organization [sub] — entités professionnelles (SIREN/SIRET).
├── 3.3 CustomerSpace [feature] — espace client post-commande (PRD §9.3).
└── 3.4 AccountActivation [hook] — activation différée après commande.

4. Property [feature] — bien immobilier (PRD §4.3-4.4, §15.3).
├── 4.1 PropertyTypeCatalog [sub] — types et champs conditionnels administrables (PRD §4.5).
├── 4.2 AddressAutocomplete [sub] — géocodage configurable (PRD §4.2) ; implémenté via ApiAdresseGeocoder + PropertyForm (Live Component).
└── 4.3 PropertyNormalization [sub] — normalisation des données saisies.

5. Project [feature] — projet immobilier du client (PRD §4.1, §15.4).
└── 5.1 ProjectTypeSelector [sub] — vente, location, travaux, autre.

6. Diagnostic [feature] — catalogue des prestations (PRD §5.2, §15.5).
├── 6.1 DiagnosticCatalog [sub] — CRUD référence + éligibilité.
└── 6.2 DiagnosticFiche [sub] — fiche publique d'un diagnostic.

7. Qualification [feature] — moteur de règles (PRD §6, §15.6).
├── 7.1 RuleRepository [sub] — persistance versionnée des règles.
├── 7.2 RuleEvaluator [sub] — exécution déterministe des conditions.
├── 7.3 RuleVersioning [sub] — effectiveFrom / effectiveTo.
├── 7.4 RuleSimulator [sub] — test d'une règle en back-office.
└── 7.5 HumanReviewSignal [hook] — orientation vers validation humaine.

8. Pricing [feature] — moteur tarifaire (PRD §7, §15.7).
├── 8.1 PriceCalculator [sub] — sous-total, remises, TVA, total.
├── 8.2 PricingVersioning [sub] — snapshot et effet dans le temps (PRD §7.4).
├── 8.3 OnlinePaymentDiscount [sub] — -5 % sur prestations éligibles (PRD §7.5).
├── 8.4 PriceStatus [sub] — estimatif / définitif / à confirmer (PRD §7.3).
└── 8.5 PricingSimulator [sub] — simulateur interne back-office (PRD §11.6).

9. Package [feature] — packs commerciaux (PRD §5.3, §15.8-15.9).
├── 9.1 PackageCatalog [sub] — CRUD + éligibilité + priorité.
├── 9.2 PackageComparison [sub] — comparaison pack vs unité (PRD §5.4).
└── 9.3 PackageRecommender [sub] — recommandations commerciales (PRD §5.7).

10. Cart [feature] — panier de prestations (PRD §5.5, §15.11-15.12).
├── 10.1 CartLines [sub] — lignes unitaires et issues de packs.
├── 10.2 AntiDuplicate [sub] — fusion DPE pack / unité (PRD §5.6).
├── 10.3 CartRecalculation [hook] — recalcul sur chaque mutation.
└── 10.4 PersistentSummary [sub] — récapitulatif latéral / barre mobile (PRD §5.8).

11. Checkout [feature] — tunnel 3 étapes (PRD §3, §4-9, §15.10, §16.1).
├── 11.1 CheckoutWizard [sub] — orchestrateur Live Component en 3 étapes.
├── 11.2 CheckoutStateMachine [sub] — Started → ... → Completed.
├── 11.3 CheckoutSessionStore [sub] — persistance + tokenHash.
├── 11.4 CheckoutResume [feature] — reprise du parcours (PRD §10).
├── 11.5 CheckoutExpire [hook] — nettoyage async des sessions expirées (PRD §10.6).
├── 11.6 InlineValidation [sub] — validation progressive par étape.
└── 11.7 ProgressIndicator [sub] — barre de progression 3 étapes.

12. Appointment [feature] — rendez-vous human-in-the-loop (PRD §8.1-8.3, v1.1 §1.2, §15.13, §16.4).
├── 12.1 AvailabilityCalendar [sub] — disponibilités réelles des diagnostiqueurs.
├── 12.2 PreferredSlotsCapture [sub] — plusieurs créneaux préférés (3 par défaut).
├── 12.3 TemporaryLock [sub] — holdExpiresAt + revalidation (PRD §8.3).
├── 12.4 AppointmentWorkflow [sub] — Available → Held → Confirmed → ...
└── 12.5 AppointmentProposal [hook] — proposition planning → notification client.

13. Planning [feature] — vue opérationnelle des diagnostiqueurs (PRD §11.9).
├── 13.1 DiagnosticianCalendar [sub] — vues jour/semaine/secteur.
├── 13.2 DiagnosticianProfile [sub] — certifs, secteurs, indispos (PRD §11.8).
└── 13.3 PlanningConflictDetector [sub] — alertes doubles bookings.

14. Assignment [feature] — affectation automatique du diagnostiqueur (PRD §8.4).
├── 14.1 AssignmentEngine [sub] — scoring certif / secteur / dispo / durée.
├── 14.2 ManualOverride [sub] — réaffectation back-office journalisée.
└── 14.3 AssignmentHistory [sub] — historisation via AuditLog.

15. Order [feature] — commande (PRD §8.8, §9, §15.14-15.15, §16.2).
├── 15.1 OrderFactory [sub] — création depuis CheckoutSession validée.
├── 15.2 OrderWorkflow [sub] — Draft → ... → Completed / Cancelled.
├── 15.3 PricingSnapshot [sub] — fige le prix et les lignes.
├── 15.4 OrderConfirmationScreen [sub] — écran final (PRD §9.1).
├── 15.5 OrderHistory [sub] — journal des modifications sensibles.
└── 15.6 OrderNotification [hook] — e-mails transactionnels asynchrones (confirmation, paiement, RDV).

16. Payment [feature] — paiement en ligne + réservation différée (PRD §8.6-8.7, §15.16-15.17, §16.3).
├── 16.1 PaymentGatewayInterface [sub] — abstraction prestataire (CB, Apple Pay, Google Pay).
├── 16.2 PaymentIntent [sub] — création + idempotencyKey.
├── 16.3 PaymentWebhookListener [hook] — signature vérifiée, idempotent (PRD §8.7).
├── 16.4 PaymentReconciliation [sub] — rapprochement des transactions.
├── 16.5 Refund [sub] — remboursement total / partiel.
└── 16.6 DeferredBooking [sub] — réservation sans paiement immédiat (Mode B).

17. Notification [feature] — e-mails et notifications (PRD §9.2, §13.7).
├── 17.1 EmailTemplates [sub] — confirmation commande / paiement / rendez-vous.
├── 17.2 NotificationDispatcher [hook] — handler Messenger async.
└── 17.3 RealtimeUpdates [sub] — publication Mercure si activé (PRD §13.8).

18. Backoffice [feature] — administration EasyAdmin (PRD §11).
├── 18.1 Dashboard [sub] — indicateurs commandes / paiements / conversion (PRD §11.2).
├── 18.2 OrderAdmin [sub] — liste, actions, notes internes (PRD §11.3).
├── 18.3 DiagnosticAdmin [sub] — CRUD catalogue (PRD §11.4).
├── 18.4 PackageAdmin [sub] — CRUD packs (PRD §11.5).
├── 18.5 PricingAdmin [sub] — grilles, suppléments, versions (PRD §11.6).
├── 18.6 QualificationAdmin [sub] — CRUD + simulation règles (PRD §11.7).
├── 18.7 DiagnosticianAdmin [sub] — profils, dispos (PRD §11.8).
├── 18.8 PlanningView [sub] — calendrier opérationnel (PRD §11.9).
├── 18.9 PaymentAdmin [sub] — transactions, remboursements (PRD §11.10).
└── 18.10 UserRoleAdmin [sub] — rôles et permissions (PRD §11.11).

19. CMS [feature] — gestion de contenu éditoriale (PRD v1.1 §2).
├── 19.1 PageManagement [sub] — CRUD + statuts + versions (PRD v1.1 §2.2).
├── 19.2 ContentBlockEditor [sub] — éditeur par blocs sans injection libre (PRD v1.1 §2.4).
├── 19.3 MediaLibrary [sub] — bibliothèque centralisée + variantes (PRD v1.1 §2.6).
├── 19.4 MenuManager [sub] — menus principal, méga, mobile, footer (PRD v1.1 §2.5).
├── 19.5 FaqManager [sub] — FAQ réutilisables (PRD v1.1 §2.7).
├── 19.6 TestimonialManager [sub] — témoignages contrôlés (PRD v1.1 §2.8).
├── 19.7 FormBuilder [sub] — contact / pro / rappel (PRD v1.1 §2.9).
├── 19.8 SeoManager [sub] — meta, OG, sitemap, données structurées (PRD v1.1 §2.10).
├── 19.9 RedirectionManager [sub] — 301, détection chaînes/boucles (PRD v1.1 §2.11).
└── 19.10 EditorialDashboard [sub] — indicateurs éditoriaux (PRD v1.1 §2.13).

20. Billing [feature] — module facturation Quality'Diag Billing (PRD v1.1 §3-11).
├── 20.1 InvoiceDocument [sub] — devis, proforma, facture, acompte, solde (PRD v1.1 §4).
├── 20.2 InvoiceValidation [hook] — passage brouillon → validée inaltérable (PRD v1.1 §4.4).
├── 20.3 AtomicNumbering [sub] — séquence continue, sans doublon (PRD v1.1 §4.5).
├── 20.4 CreditNote [sub] — avoirs liés à la facture d'origine (PRD v1.1 §4.6).
├── 20.5 MultiDossierInvoicing [sub] — regroupement de dossiers (PRD v1.1 §4.7).
├── 20.6 Settlement [feature] — règlements et paiements partiels (PRD v1.1 §5).
├── 20.7 BankDeposit [sub] — bordereaux de remise (PRD v1.1 §6).
├── 20.8 DunningWorkflow [feature] — relances R1/R2/R3 (PRD v1.1 §7).
├── 20.9 AccountingExport [sub] — Ciel / EBP / Quadra configurable (PRD v1.1 §8.2).
├── 20.10 ElectronicInvoicingProvider [sub] — abstraction PA (PRD v1.1 §9.2).
├── 20.11 InvoiceArchive [sub] — inaltérabilité + empreinte (PRD v1.1 §10).
└── 20.12 FinancialDashboard [sub] — CA, encaissements, impayés (PRD v1.1 §11).

21. Analytics [utility] — télémétrie conversion (PRD §19).
├── 21.1 EventTracker [sub] — émission des 20 événements du tunnel.
└── 21.2 ConsentGate [sub] — respect du consentement applicable.

22. DesignSystem [utility] — direction artistique Architectural Premium (PRD §12).
├── 22.1 ComponentLibrary [sub] — 20 composants UI (ProjectSelector ... ErrorState).
├── 22.2 Tokens [sub] — palette #24496A / #C65358 / #78658F / #F3F1EC / #E5E3DE / #292D32.
├── 22.3 Typography [sub] — Space Grotesk / Inter / IBM Plex Mono.
└── 22.4 QualityGate [utility] — règles anti-AI de `design-quality-gate.md` (interdictions strictes).

23. Zone [feature] — zones d'intervention et affectation techniciens (§14 AssignmentEngine).
├── 23.1 ZoneCommuneImport [sub] — command app:zone:import (Excel → zone_commune).
├── 23.2 ZoneResolver [sub] — lookup postal code → ZoneCommune, statut, supplément.
├── 23.3 TravelRuleEngine [sub] — grille de frais par tranche de distance, recalcul global.
└── 23.4 SecteurAdmin [sub] — page back-office /admin/secteurs : carte Leaflet + RM panel.
```

---

## 2. Table des relations

| from | type | to |
|---|---|---|
| Analytics.EventTracker | listens to | Checkout.CheckoutStateMachine |
| Analytics.EventTracker | listens to | Order.OrderWorkflow |
| Analytics.EventTracker | listens to | Payment.PaymentWebhookListener |
| Appointment | persists in | 15.13 Appointment |
| Appointment.AppointmentProposal | triggers | Notification.NotificationDispatcher |
| Appointment.AppointmentWorkflow | uses | Platform.SymfonyWorkflow |
| Appointment.AvailabilityCalendar | uses | Planning.DiagnosticianCalendar |
| Appointment.PreferredSlotsCapture | uses | Platform.SymfonyUX LiveComponent |
| Appointment.TemporaryLock | depends on | Platform.DoctrineORM |
| Appointment.TemporaryLock | triggers | Checkout.CheckoutStateMachine |
| Assignment.AssignmentEngine | uses | Planning.DiagnosticianProfile |
| Assignment.AssignmentHistory | uses | Shared.Audit |
| Assignment.ManualOverride | triggers | Assignment.AssignmentHistory |
| Backoffice | uses | Platform.EasyAdmin |
| Backoffice.Dashboard | uses | Order |
| Backoffice.Dashboard | uses | Payment |
| Backoffice.OrderAdmin | triggers | Order.OrderWorkflow |
| Backoffice.PaymentAdmin | uses | Payment.Refund |
| Backoffice.PlanningView | uses | Planning.DiagnosticianCalendar |
| Backoffice.PricingAdmin | uses | Pricing.PricingSimulator |
| Backoffice.QualificationAdmin | uses | Qualification.RuleSimulator |
| Billing.AccountingExport | uses | Billing.InvoiceDocument |
| Billing.AtomicNumbering | depends on | Platform.DoctrineORM |
| Billing.BankDeposit | uses | Billing.Settlement |
| Billing.CreditNote | depends on | Billing.InvoiceDocument |
| Billing.DunningWorkflow | triggers | Notification.NotificationDispatcher |
| Billing.DunningWorkflow | uses | Billing.InvoiceDocument |
| Billing.ElectronicInvoicingProvider | uses | Billing.InvoiceDocument |
| Billing.FinancialDashboard | uses | Billing.InvoiceDocument |
| Billing.FinancialDashboard | uses | Billing.Settlement |
| Billing.InvoiceArchive | uses | Shared.Audit |
| Billing.InvoiceDocument | uses | Customer |
| Billing.InvoiceDocument | uses | Order |
| Billing.InvoiceDocument | uses | Pricing.PriceCalculator |
| Billing.InvoiceValidation | triggers | Billing.AtomicNumbering |
| Billing.InvoiceValidation | triggers | Billing.InvoiceArchive |
| Billing.MultiDossierInvoicing | uses | Billing.InvoiceDocument |
| Billing.Settlement | listens to | Payment.PaymentWebhookListener |
| Billing.Settlement | uses | Billing.InvoiceDocument |
| Cart | persists in | 15.11 Cart |
| Cart | persists in | 15.12 CartItem |
| Cart.AntiDuplicate | uses | Diagnostic.DiagnosticCatalog |
| Cart.AntiDuplicate | uses | Package.PackageCatalog |
| Cart.CartLines | uses | Diagnostic.DiagnosticCatalog |
| Cart.CartLines | uses | Package.PackageCatalog |
| Cart.CartRecalculation | triggers | Pricing.PriceCalculator |
| Cart.PersistentSummary | renders via | Platform.SymfonyUX LiveComponent |
| Checkout | persists in | 15.10 CheckoutSession |
| Checkout.CheckoutExpire | uses | Platform.SymfonyMessenger |
| Checkout.CheckoutResume | uses | Checkout.CheckoutSessionStore |
| Checkout.CheckoutResume | uses | Pricing.PricingVersioning |
| Checkout.CheckoutSessionStore | depends on | Platform.DoctrineORM |
| Checkout.CheckoutStateMachine | uses | Platform.SymfonyWorkflow |
| Checkout.CheckoutWizard | renders via | Platform.SymfonyUX LiveComponent |
| Checkout.CheckoutWizard | renders via | DesignSystem.ComponentLibrary |
| Cart.PersistentSummary | uses | Pricing |
| Checkout.CheckoutWizard | uses | Appointment |
| Checkout.CheckoutWizard | uses | Cart |
| Checkout.CheckoutWizard | uses | Pricing |
| Checkout.CheckoutWizard | uses | Project |
| Checkout.CheckoutWizard | uses | Property |
| Checkout.CheckoutWizard | uses | Qualification |
| Checkout.CheckoutWizard | uses | Security.GuestCheckoutGuard |
| Checkout.CheckoutWizard | triggers | Order.OrderFactory |
| Checkout.InlineValidation | uses | Platform.SymfonyValidator |
| Checkout.ProgressIndicator | renders via | DesignSystem.ComponentLibrary |
| CMS.ContentBlockEditor | depends on | CMS.MediaLibrary |
| CMS.FormBuilder | triggers | Notification.EmailTemplates |
| CMS.PageManagement | triggers | CMS.RedirectionManager |
| CMS.PageManagement | uses | CMS.ContentBlockEditor |
| CMS.PageManagement | uses | CMS.SeoManager |
| CMS.SeoManager | uses | CMS.PageManagement |
| Customer | persists in | 15.1 Customer |
| Customer.AccountActivation | triggers | Security.Authentication |
| Customer.CustomerSpace | uses | Order |
| Customer.Organization | persists in | 15.2 Organization |
| Diagnostic | persists in | 15.5 Diagnostic |
| Notification.EmailTemplates | uses | Platform.SymfonyMailer |
| Notification.NotificationDispatcher | uses | Platform.SymfonyMessenger |
| Notification.RealtimeUpdates | publishes to | Platform.Mercure Hub |
| Order | persists in | 15.14 Order |
| Order | persists in | 15.15 OrderItem |
| Order.OrderFactory | uses | Appointment |
| Order.OrderFactory | uses | Checkout.CheckoutSessionStore |
| Order.OrderNotification | uses | Platform.SymfonyMessenger |
| Order.OrderNotification | uses | Appointment |
| Checkout.CheckoutWizard | triggers | Order.OrderNotification |
| Payment.PaymentWebhookListener | triggers | Order.OrderNotification |
| Order.OrderFactory | uses | Customer |
| Order.OrderFactory | uses | Pricing.PriceCalculator |
| Order.OrderHistory | uses | Shared.Audit |
| Order.OrderWorkflow | triggers | Assignment.AssignmentEngine |
| Order.OrderWorkflow | triggers | Billing.InvoiceDocument |
| Order.OrderWorkflow | triggers | Notification.NotificationDispatcher |
| Order.OrderWorkflow | uses | Platform.SymfonyWorkflow |
| Package | persists in | 15.8 DiagnosticPackage |
| Package | persists in | 15.9 DiagnosticPackageItem |
| Package.PackageComparison | uses | Pricing.PriceCalculator |
| Package.PackageRecommender | uses | Qualification.RuleEvaluator |
| Payment | persists in | 15.16 Payment |
| Payment.DeferredBooking | triggers | Order.OrderWorkflow |
| Payment.PaymentGatewayInterface | uses | Platform.SymfonyCache |
| Payment.PaymentIntent | uses | Payment.PaymentGatewayInterface |
| Payment.PaymentIntent | triggers | Order.OrderWorkflow |
| Payment.PaymentWebhookListener | depends on | Security.WebhookSignatureVerifier |
| Payment.PaymentWebhookListener | persists in | 15.17 PaymentWebhook |
| Payment.PaymentWebhookListener | triggers | Billing.Settlement |
| Payment.PaymentWebhookListener | triggers | Order.OrderWorkflow |
| Payment.Refund | uses | Payment.PaymentGatewayInterface |
| Planning.DiagnosticianProfile | depends on | Platform.DoctrineORM |
| Pricing | persists in | 15.7 PricingRule |
| Pricing.OnlinePaymentDiscount | uses | Pricing.PriceCalculator |
| Pricing.PriceCalculator | uses | Pricing.PricingVersioning |
| Pricing.PriceCalculator | uses | Shared.Money |
| Pricing.PricingSimulator | uses | Pricing.PriceCalculator |
| Project | persists in | 15.4 Project |
| Property | persists in | 15.3 Property |
| Property.AddressAutocomplete | renders via | Platform.SymfonyUX LiveComponent |
| Property.AddressAutocomplete | uses | Shared.Address |
| Qualification | persists in | 15.6 QualificationRule |
| Qualification.HumanReviewSignal | triggers | Backoffice.Dashboard |
| Qualification.RuleEvaluator | uses | Property |
| Qualification.RuleEvaluator | uses | Project |
| Qualification.RuleEvaluator | uses | Qualification.RuleRepository |
| Qualification.RuleSimulator | uses | Qualification.RuleEvaluator |
| Security.Authentication | uses | Platform.SymfonyCache |
| Security.GuestCheckoutGuard | uses | Security.Voter + AccessControl |
| Security.Voter + AccessControl | depends on | Customer |
| Security.WebhookSignatureVerifier | uses | Platform.SymfonyCache |
| Shared.Audit | persists in | 15.18 AuditLog |
| Shared.Clock | used by | Checkout.CheckoutExpire |
| Shared.Clock | used by | Pricing.PricingVersioning |
| Shared.Clock | used by | Qualification.RuleVersioning |
| Shared.Identifier | used by | Checkout.CheckoutSessionStore |

**Note d'acyclicité.** Les seules dépendances circulaires potentielles à surveiller :
- `CMS.PageManagement ↔ CMS.SeoManager` — PageManagement expose les contenus, SeoManager consomme ces contenus pour générer sitemap / données structurées. Résolution : SeoManager lit en aval, PageManagement ne doit jamais importer SeoManager pour sa logique d'édition.
- `Order.OrderWorkflow → Billing.InvoiceDocument → Order` — Billing lit la commande mais ne modifie pas son état. Résolution : Billing ne doit jamais déclencher de transition Order.

---

## 3. Fichiers critiques par fonctionnalité

Tous les chemins sont à créer (greenfield). Nommage aligné sur PRD §14.

### 0. Platform
- `config/packages/framework.yaml`, `config/packages/doctrine.yaml`, `config/packages/doctrine_migrations.yaml`
- `config/packages/messenger.yaml`, `config/packages/workflow.yaml`, `config/packages/mailer.yaml`, `config/packages/notifier.yaml`, `config/packages/mercure.yaml`
- `config/packages/security.yaml`, `config/packages/easy_admin.yaml`
- `assets/app.js`, `assets/controllers.json`, `importmap.php`
- `Caddyfile`, `Dockerfile` (FrankenPHP), `.env`, `compose.yaml`

### 1. Shared
- `src/Shared/Money/Money.php`, `src/Shared/Money/Currency.php`
- `src/Shared/Address/Address.php`
- `src/Shared/Identifier/Ulid.php`
- `src/Shared/Clock/ClockInterface.php`, `src/Shared/Clock/SystemClock.php`
- `src/Shared/Audit/AuditLogger.php`, `src/Shared/Audit/Entity/AuditLog.php`

### 2. Security
- `src/Security/Voter/CheckoutSessionVoter.php`, `src/Security/Voter/OrderVoter.php`
- `src/Security/AccessControl/GuestCheckoutGuard.php`
- `src/Security/Authentication/LoginFormAuthenticator.php`, `src/Security/Authentication/EmailVerifier.php`
- `src/Security/Webhook/WebhookSignatureVerifier.php`
- `config/packages/security.yaml`, `config/packages/rate_limiter.yaml`

### 3. Customer
- `src/Customer/Entity/Customer.php`, `src/Customer/Entity/Organization.php`, `src/Customer/Entity/AccountActivationToken.php`
- `src/Customer/Enum/CustomerType.php`, `src/Customer/Enum/OrganizationStatus.php`
- `src/Customer/Repository/CustomerRepository.php`, `src/Customer/Repository/OrganizationRepository.php`, `src/Customer/Repository/AccountActivationTokenRepository.php`
- `src/Customer/Service/AccountActivationService.php`
- `src/Customer/Controller/AccountActivationController.php`, `src/Customer/Controller/CustomerSpaceController.php`
- `templates/customer/space.html.twig`
- `migrations/Version0005_customer_profile.php`, `migrations/Version0006_account_activation_token.php`, `migrations/Version0006b_fix_activation_token_index.php`

### 4. Property
- `src/Property/Entity/Property.php`
- `src/Property/Repository/PropertyRepository.php`
- `src/Property/Service/PropertyNormalizer.php`
- `src/Property/Service/AddressAutocompleter.php` (+ provider interface)
- `assets/controllers/address_autocomplete_controller.js`

### 5. Project
- `src/Project/Entity/Project.php`
- `src/Project/Enum/ProjectType.php`
- `src/Project/Enum/ProjectStatus.php`
- `src/Project/Repository/ProjectRepository.php`
- `src/Project/Service/ProjectTypeRegistry.php`
- `migrations/Version0011_project.php`, `migrations/Version0012_project_drop_fk.php`

### 6. Diagnostic
- `src/Diagnostic/Entity/Diagnostic.php`
- `src/Diagnostic/Enum/DiagnosticCategory.php`
- `src/Diagnostic/Repository/DiagnosticRepository.php`
- `src/Diagnostic/Service/DiagnosticCatalog.php`
- `migrations/Version0003_diagnostic.php`
- `templates/diagnostic/fiche.html.twig` *(à créer avec la fiche publique)*

### 7. Qualification
- `src/Qualification/Entity/QualificationRule.php`
- `src/Qualification/Rule/RuleRepository.php`, `src/Qualification/Rule/RuleEvaluator.php`
- `src/Qualification/Rule/RuleVersioning.php`
- `src/Qualification/Service/RuleSimulator.php`
- `src/Qualification/Service/HumanReviewSignalEmitter.php`

### 8. Pricing
- `src/Pricing/Entity/PricingRule.php`
- `src/Pricing/Enum/CalculationType.php`, `src/Pricing/Enum/PriceStatus.php`
- `src/Pricing/Repository/PricingRuleRepository.php`
- `src/Pricing/Calculator/PriceCalculator.php`, `src/Pricing/Calculator/DiscountCalculator.php`, `src/Pricing/Calculator/VatCalculator.php`
- `src/Pricing/Calculator/PricingContext.php`, `src/Pricing/Calculator/PriceQuote.php`
- `src/Pricing/Versioning/PricingVersion.php`
- `src/Pricing/Service/PricingSimulator.php`
- `migrations/Version0004_pricing_rule.php`

### 9. Package
- `src/Package/Entity/DiagnosticPackage.php`, `src/Package/Entity/DiagnosticPackageItem.php`
- `src/Package/Enum/PackagePricingMode.php`
- `src/Package/Repository/DiagnosticPackageRepository.php`, `src/Package/Repository/DiagnosticPackageItemRepository.php`
- `src/Package/Service/PackagePriceCalculator.php`, `src/Package/Service/PackageComparator.php`, `src/Package/Service/PackageRecommender.php`
- `src/Package/Dto/PackageComparison.php`, `src/Package/Dto/PackageComparisonLine.php`
- `src/Project/Enum/ProjectType.php`
- `migrations/Version0007_diagnostic_package.php`

### 10. Cart
- `src/Cart/Entity/Cart.php`, `src/Cart/Entity/CartItem.php`
- `src/Cart/Enum/CartItemSource.php`
- `src/Cart/Repository/CartRepository.php`, `src/Cart/Repository/CartItemRepository.php`
- `src/Cart/Service/CartManager.php`, `src/Cart/Service/AntiDuplicateResolver.php`, `src/Cart/Service/CartRecalculator.php`
- `migrations/Version0008_cart.php`
- `src/Cart/LiveComponent/CartSummaryComponent.php` *(10.4 — reporté, attend Checkout + LiveComponent)*
- `templates/components/CartSummary.html.twig` *(10.4 — reporté)*

### 11. Checkout
- `src/Checkout/Entity/CheckoutSession.php`
- `src/Checkout/Enum/{CheckoutState,CheckoutStep,CheckoutTransition}.php`
- `src/Checkout/Repository/CheckoutSessionRepository.php`
- `src/Checkout/Service/{CheckoutStateMachine,CheckoutSessionFactory,CheckoutResumeService,CheckoutTokenGenerator}.php`
- `src/Checkout/Message/ExpireCheckoutSessions.php`, `src/Checkout/MessageHandler/ExpireCheckoutSessionsHandler.php`
- `src/Checkout/Command/ExpireCheckoutSessionsCommand.php`
- `migrations/Version0009_checkout_session.php`
- `config/packages/workflow.yaml` (états Checkout §16.1)
- `src/Checkout/Controller/CheckoutWizardController.php` *(11.1)*
- `src/Checkout/Service/CheckoutWizardService.php` *(11.1 — orchestrateur 3 étapes)*
- `src/Checkout/Dto/{ProjectStepInput,DiagnosticsStepInput,BookingStepInput}.php`
- `templates/checkout/_layout.html.twig`, `templates/checkout/step_project.html.twig`, `templates/checkout/step_diagnostics.html.twig`, `templates/checkout/step_booking.html.twig`, `templates/checkout/confirmation.html.twig`

### 12. Appointment
- `src/Appointment/Entity/Appointment.php`
- `src/Appointment/Service/AvailabilityCalendar.php`, `src/Appointment/Service/TemporaryLockService.php`
- `src/Appointment/LiveComponent/AppointmentCalendarComponent.php`
- `src/Appointment/MessageHandler/ProposeAppointmentHandler.php`
- `templates/components/AppointmentCalendar.html.twig`

### 13. Planning
- `src/Planning/Entity/Diagnostician.php`, `src/Planning/Entity/DiagnosticianAvailability.php`
- `src/Planning/Service/DiagnosticianCalendarService.php`
- `src/Planning/Service/PlanningConflictDetector.php`
- `templates/backoffice/planning/calendar.html.twig`

### 14. Assignment
- `src/Assignment/Service/AssignmentEngine.php`
- `src/Assignment/Service/ManualOverrideService.php`

### 15. Order
- `src/Order/Entity/Order.php`, `src/Order/Entity/OrderItem.php` *(15.14-15.15)*
- `src/Order/Enum/{OrderStatus,OrderPaymentStatus,OrderItemSource}.php` *(PRD §16.2-16.3)*
- `src/Order/Repository/{OrderRepository,OrderItemRepository}.php`
- `src/Order/Service/OrderFactory.php` *(15.1 — création depuis CheckoutSession validée, snapshot pricing inline)*
- `src/Order/Service/OrderReferenceGenerator.php` *(références QD-YYYYMM-XXXXXX)*
- `migrations/Version0016_order.php`
- `src/Order/Workflow/OrderWorkflow.php` *(15.2 — façade machine à états Order : confirm/schedule/start/complete/cancel)*
- `templates/order/confirmation.html.twig` *(15.4 — reporté)*

### 16. Payment
- `src/Payment/Entity/{Payment,PaymentWebhook}.php` *(PRD §15.16-15.17)*
- `src/Payment/Enum/{PaymentStatus,PaymentWebhookStatus}.php` *(PRD §16.3)*
- `src/Payment/Repository/{PaymentRepository,PaymentWebhookRepository}.php`
- `src/Payment/Gateway/{PaymentGatewayInterface,PaymentGatewayRegistry,PaymentIntentDescriptor,WebhookEvent,PaymentGatewayException}.php`
- `src/Payment/Gateway/Fake/FakeGateway.php` — gateway in-process pour dev/tests (HMAC)
- `src/Payment/Gateway/PayPlug/PayPlugGateway.php` — intégration PayPlug (hosted payment)
- `src/Payment/Service/{PaymentIntentService,PaymentIntentOutcome,PaymentWebhookProcessor,WebhookOutcome}.php`
- `src/Payment/Controller/PaymentWebhookController.php` — route `POST /webhooks/payment/{provider}`
- `migrations/Version0017_payment.php`
- **Reporté** : `RefundService`, `DeferredBookingService`, `PaymentReconciliation`, écran `PaymentMethodSelector`, hook listener Analytics/Billing.

### 17. Notification
- `src/Notification/Message/SendOrderConfirmationEmail.php`
- `src/Notification/MessageHandler/SendOrderConfirmationEmailHandler.php`
- `src/Notification/Service/NotificationDispatcher.php`
- `templates/email/order_confirmation.html.twig`, `templates/email/payment_receipt.html.twig`, `templates/email/appointment_proposal.html.twig`

### 18. Backoffice
- `src/Backoffice/Controller/DashboardController.php` *(18.1 — créé, #[AdminDashboard(routePath: '/admin')])*
- `src/Backoffice/Dashboard/KpiProvider.php` *(18.1 — créé, KPIs depuis OrderRepository)*
- `templates/backoffice/dashboard.html.twig` *(18.1 — créé)*
- `src/Backoffice/Controller/OrderCrudController.php` *(18.2 — créé, liste + actions confirm/cancel)*
- `.../DiagnosticCrudController.php`, `.../PackageCrudController.php`, `.../PricingCrudController.php`, `.../QualificationCrudController.php`, `.../DiagnosticianCrudController.php`, `.../PaymentCrudController.php`, `.../UserCrudController.php` *(à créer — P1 suite)*

### 19. CMS
- `src/Cms/Entity/Page.php`, `src/Cms/Entity/PageVersion.php`, `src/Cms/Entity/ContentBlock.php`, `src/Cms/Entity/Menu.php`, `src/Cms/Entity/MenuItem.php`, `src/Cms/Entity/Media.php`, `src/Cms/Entity/Faq.php`, `src/Cms/Entity/Testimonial.php`, `src/Cms/Entity/FormDefinition.php`, `src/Cms/Entity/Redirection.php`
- `src/Cms/Service/PageVersioning.php`, `src/Cms/Service/SitemapGenerator.php`, `src/Cms/Service/StructuredDataGenerator.php`, `src/Cms/Service/RedirectionResolver.php`
- `src/Cms/LiveComponent/ContentBlockEditor.php`
- `templates/cms/page.html.twig`, `templates/cms/blocks/*.html.twig`

### 20. Billing
- `src/Billing/Entity/Invoice.php`, `src/Billing/Entity/InvoiceLine.php`, `src/Billing/Entity/CreditNote.php`, `src/Billing/Entity/Quote.php`, `src/Billing/Entity/Settlement.php`, `src/Billing/Entity/BankDeposit.php`, `src/Billing/Entity/DunningEvent.php`, `src/Billing/Entity/InvoiceSequence.php`
- `src/Billing/Service/InvoiceFactory.php`, `src/Billing/Service/InvoiceValidator.php`, `src/Billing/Service/AtomicNumberingService.php`, `src/Billing/Service/CreditNoteService.php`, `src/Billing/Service/MultiDossierInvoiceBuilder.php`
- `src/Billing/Dunning/DunningScheduler.php`, `src/Billing/MessageHandler/SendDunningHandler.php`
- `src/Billing/Export/AccountingExporterInterface.php`, `src/Billing/Export/CielExporter.php`, `src/Billing/Export/EbpExporter.php`, `src/Billing/Export/QuadraExporter.php`
- `src/Billing/ElectronicInvoicing/ElectronicInvoicingProviderInterface.php`
- `src/Billing/Archive/InvoiceArchiver.php` (empreinte numérique, stockage inaltérable)
- `src/Billing/Controller/FinancialDashboardController.php`
- `templates/billing/invoice_pdf.html.twig`, `templates/billing/credit_note_pdf.html.twig`

### 21. Analytics
- `src/Analytics/EventTracker.php`
- `src/Analytics/EventSubscriber/CheckoutEventSubscriber.php`, `src/Analytics/EventSubscriber/OrderEventSubscriber.php`, `src/Analytics/EventSubscriber/PaymentEventSubscriber.php`
- `src/Analytics/ConsentGate.php`

### 22. DesignSystem
- `assets/styles/tokens.css`, `assets/styles/base.css`, `assets/styles/components/*.css`
- `templates/components/*.html.twig` (20 composants PRD §12.4)
- `design-quality-gate.md` (règles anti-AI, lecture obligatoire avant toute UI)

## Front public — Home, footer, cookies & module Content (2026-12-20)
- `templates/home/index.html.twig` + `home/_*.html.twig` (hero, chateau, valeur, diagnostics, methode, avis, equipe, faq) ; `assets/styles/home.css` ; `assets/controllers/reveal_controller.js`
- `templates/_partials/footer.html.twig` (block footer de `base.html.twig`, vide dans `checkout/_layout`) ; `assets/styles/components/footer.css`
- `templates/_partials/cookies.html.twig` (Tarteaucitron auto-hébergé `public/tarteaucitron/`) ; globals Twig `gtm_id`/`ga4_id` (env `GTM_ID`/`GA4_ID`)
- `HomeController` : `/` (home) et `/design-system` (ancien contenu)
- Module `Content` (`src/Content/{Entity,Repository,Controller,Command}/`, `migrations/Version0023_content.php`) : entités `Article`, `ContentPage`, `Commune`, `Review` ; import idempotent `app:legacy:import` depuis `data/legacy/*.json` (extrait par `bin/extract_legacy.py` du dump MySQL legacy) ; lancé automatiquement dans `docker-entrypoint.sh`.
- Pages publiques `templates/content/*` (`assets/styles/content.css`) : `/conseils`, `/conseils/{slug}`, `/guides/{slug}`, `/le-cabinet`, `/mentions-legales`, `/politique-confidentialite`, `/contact`, `/zone-intervention`, `/diagnostic-immobilier/{slug}`.
- Assets statiques copiés : `public/userfiles/*`, `public/documents/politique-confidentialite-QUALITY-DIAG.pdf`, `public/architectural/*`, `public/images/*`, `public/partners/*`.
- **Tunnel séquencé type SDIExpertise (2026-12-20)** :
  - `ApiAdresseGeocoder` / `AddressSuggestion` : expose `banId` et `cityCode` BAN.
  - Enrichissement bien (`src/Property/Service/{PropertyEnricherInterface,AdemeDpeEnricher,RnbBuildingFallbackEnricher,CompositePropertyEnricher,NullPropertyEnricher}.php`, `src/Property/Dto/{DetectedPropertyCandidate,PropertyEnrichmentResult}.php`) : requête ADEME DPE (`dpe03existant`) sur `identifiant_ban` (match unique → pré-remplissage, multi-lots copropriété → sélecteur explicite, 0 match → fallback RNB puis saisie manuelle).
  - `PropertyFormComponent` + `PropertyForm.html.twig` : affichage progressif (projet + adresse d'abord, puis carte *Données détectées* éditable au clic sur icône crayon avec mention de source ADEME).
  - Découpage en 4 étapes (`CheckoutProgress`) : `/{token}/project` → `/{token}/diagnostics` (récap + micro-questions + pack) → `/{token}/customer` (coordonnées + paiement) → `/{token}/booking` (`AvailabilityCalendarComponent` en mode créneaux ouverts lun–sam J+1 à J+60, créant le `Appointment` à la volée).
- **Module `Quote` — Pop-up Devis PDF/E-mail & BO EasyAdmin (2026-12-20)** :
  - `src/Quote/{Entity/Quote,Enum/{QuoteStatus,QuoteDeliveryChannel},Repository/QuoteRepository,Service/{QuotePdfGenerator,QuoteMailer},Controller/QuoteDownloadController}.php`, `migrations/Version0025_quote.php`, `dompdf/dompdf`.
  - Modale `<dialog>` sur `templates/checkout/step_diagnostics.html.twig` pilotée par `assets/controllers/quote_modal_controller.js` : capture prospect + génération PDF (`templates/quote/pdf.html.twig`) ou envoi e-mail (`templates/email/quote_download.html.twig`).
  - BO EasyAdmin : `src/Backoffice/Controller/QuoteCrudController.php` dans **Commercial → Devis** (statut commercial, notes, re-téléchargement PDF).
- **BO CMS/SEO, `ROLE_EDITOR` & Consentement ADEME (2026-12-20)** :
  - Consentement ADEME DPE/Audit (`Order` + `migrations/Version0026_order_ademe_consent.php`, `src/Order/Ademe/{AdemeConsentService,AdemeConsentPdfGenerator}.php`, `src/Order/Controller/AdemeConsentController.php`, `templates/ademe/{consent,consent_document}.html.twig`) : question Oui/Non sur étape 3 si DPE/Audit, preuve horodatée + IP + canal, PDF signé électroniquement téléchargeable depuis le BO Commandes, lien public `/consentement-ademe/{token}`.
  - BO CMS/SEO (`src/Backoffice/Controller/{Article,ContentPage,Commune,Review,Appointment}CrudController.php`) + rôle `ROLE_EDITOR` (`security.yaml`, `UserCrudController`, `DashboardController` avec accès CMS/SEO seul).
  - SEO technique : `src/Content/Controller/SitemapController.php` (`/sitemap.xml`), `public/robots.txt`, `{% block meta %}` + `<link rel="canonical">` dans `templates/base.html.twig`.
