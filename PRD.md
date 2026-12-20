# QUALITY’DIAG — PRD COMPLET
## Tunnel de vente, configurateur de diagnostics et moteur de commande

**Produit :** Quality’Diag by SDI Expertise  
**Version :** 1.0  
**Statut :** Spécification fonctionnelle et technique  
**Périmètre :** Front-office, moteur de tarification, panier, réservation, paiement et back-office opérationnel  
**Architecture :** Symfony + FrankenPHP  
**Direction artistique :** Architectural Premium  
**Cible principale :** Particuliers  
**Cible secondaire :** Professionnels de l'immobilier

---

# 1. VISION DU PRODUIT

## 1.1 Objectif

Développer un tunnel de vente permettant à un particulier de commander des diagnostics immobiliers directement sur le site Quality’Diag.

Le tunnel doit fonctionner comme un configurateur e-commerce spécialisé dans la vente de prestations de services.

L'utilisateur doit pouvoir :

- Renseigner son projet immobilier.
- Décrire son bien.
- Saisir son adresse avec autocomplétion.
- Obtenir une estimation tarifaire personnalisée.
- Découvrir les diagnostics correspondant à son projet.
- Commander des diagnostics à l'unité.
- Sélectionner des packs de diagnostics avantageux.
- Ajouter ou retirer des prestations.
- Choisir une date et un créneau d'intervention.
- Renseigner ses coordonnées.
- Payer intégralement en ligne ou réserver sans paiement immédiat.
- Recevoir une confirmation.
- Retrouver sa commande dans son espace client.

Le parcours doit limiter au maximum les frictions et les étapes inutiles.

## 1.2 Objectif de conversion

Objectif principal :

**Transformer une intention de diagnostic en commande confirmée.**

Objectifs secondaires :

- Augmenter le panier moyen grâce aux packs.
- Favoriser le paiement en ligne.
- Réduire les abandons.
- Limiter les appels nécessaires à la qualification d'une demande.
- Automatiser l'affectation des diagnostiqueurs.
- Réduire le travail administratif de l'équipe de planification.

## 1.3 Principes UX non négociables

1. Trois étapes principales maximum dans le tunnel.
2. Aucun compte obligatoire avant la commande.
3. Autocomplétion de l'adresse.
4. Conservation automatique des informations saisies.
5. Retour aux étapes précédentes sans perte de données.
6. Tarification recalculée sans rechargement complet de page.
7. Affichage permanent du montant estimé.
8. Proposition de packs sans imposer leur sélection.
9. Calendrier connecté aux disponibilités réelles.
10. Paiement en ligne simplifié.
11. Possibilité de réserver sans paiement immédiat.
12. Confirmation explicite de la commande.

---

# 2. PÉRIMÈTRE FONCTIONNEL

## 2.1 Parcours B2C

Le parcours particulier comprend :

- Qualification du projet.
- Qualification du bien.
- Localisation.
- Détermination des diagnostics.
- Configuration du panier.
- Proposition de packs.
- Calcul du prix.
- Sélection du rendez-vous.
- Saisie des coordonnées.
- Paiement ou réservation.
- Confirmation.

## 2.2 Parcours professionnel

Le parcours professionnel doit pouvoir réutiliser le même moteur de tarification et de commande.

En V1 :
- Formulaire professionnel dédié.
- Identification de l'entreprise.
- Informations du contact.
- Type de demande.
- Possibilité de demande groupée ou de demande spécifique selon les capacités opérationnelles retenues.

En V2 :
- Compte professionnel.
- Portefeuille multi-biens.
- Commandes groupées.
- Multi-utilisateurs.
- Historique.
- Facturation centralisée.
- Conditions commerciales spécifiques.

## 2.3 Hors périmètre initial

- Application mobile native.
- Marketplace de diagnostiqueurs.
- Gestion comptable complète.
- CRM commercial complet.
- Assistant IA autonome.
- Paiement fractionné.
- Programme de fidélité.
- API publique partenaires.

Ces évolutions ne doivent cependant pas être rendues impossibles par l'architecture initiale.

---

# 3. PARCOURS UTILISATEUR

## 3.1 Architecture du tunnel

Le tunnel comporte trois étapes visibles.

### ÉTAPE 1 — MON PROJET

Objectif : comprendre le besoin et collecter les informations du bien.

### ÉTAPE 2 — MES DIAGNOSTICS

Objectif : présenter une proposition tarifaire personnalisée et permettre la composition du panier.

### ÉTAPE 3 — MA RÉSERVATION

Objectif : sélectionner un créneau, renseigner ses coordonnées et finaliser la commande.

Écran final : confirmation.

Le nombre d'étapes affiché ne doit pas augmenter simplement parce que le système effectue plusieurs vérifications métier.

---

# 4. ÉTAPE 1 — QUALIFICATION DU PROJET

## 4.1 Sélection du projet

Question :

« Quel est votre projet ? »

Choix :
- Vente.
- Location.
- Rénovation / travaux.
- Autre.

Le choix conditionne les règles de qualification et les diagnostics proposés.

Le composant de sélection doit être visuel, accessible et utilisable sur mobile.

## 4.2 Adresse du bien

Champ avec autocomplétion.

Informations :
- Adresse.
- Numéro et voie.
- Complément.
- Code postal.
- Ville.
- Pays.

Fonctionnement :
- Recherche à partir des premières lettres.
- Suggestions d'adresses.
- Sélection d'une adresse normalisée.
- Préremplissage des champs géographiques.
- Possibilité de corriger manuellement les informations.

Le fournisseur de géocodage doit être configurable.

Ne jamais imposer une adresse proposée si elle ne correspond pas au bien.

## 4.3 Type de bien

Choix :
- Appartement.
- Maison.
- Local professionnel.
- Immeuble.
- Autre.

Les types de biens et leurs champs complémentaires doivent être administrables.

## 4.4 Caractéristiques du bien

Champs potentiels :

- Surface.
- Année de construction.
- Nombre de pièces.
- Nombre de niveaux.
- Étage.
- Présence d'une cave.
- Présence d'un garage.
- Dépendances.
- Occupation du logement.
- Informations complémentaires.

Tous les champs ne sont pas obligatoires.

Le moteur de qualification doit déterminer les informations nécessaires selon le projet et les diagnostics susceptibles d'être concernés.

## 4.5 Champs conditionnels

Exemples :
- Un appartement peut demander le numéro ou l'étage.
- Une maison peut demander le nombre de niveaux.
- Une demande de travaux peut demander la nature du chantier.
- Certaines prestations peuvent nécessiter des informations supplémentaires.

Les champs apparaissent progressivement, uniquement lorsqu'ils sont utiles.

## 4.6 Validation

Le bouton « Continuer » déclenche :

1. Validation des informations obligatoires.
2. Normalisation des données.
3. Sauvegarde de la configuration.
4. Appel du moteur de qualification.
5. Préparation de l'étape suivante.

L'utilisateur doit pouvoir revenir en arrière sans perte d'information.

---

# 5. ÉTAPE 2 — CONFIGURATION DES DIAGNOSTICS

Cette étape constitue le cœur commercial du tunnel.

## 5.1 Présentation de la proposition

Titre :

« Voici les diagnostics adaptés à votre projet. »

Le moteur retourne :
- Les diagnostics identifiés.
- Les prestations potentiellement nécessaires.
- Les prestations facultatives ou complémentaires.
- Les informations manquantes.
- Les prix unitaires.
- Les packs disponibles.
- Les éventuelles conditions spécifiques.

Les résultats doivent distinguer clairement :
- Diagnostic à prévoir.
- Diagnostic recommandé.
- Diagnostic complémentaire.
- Diagnostic non applicable selon les informations connues.
- Situation nécessitant une vérification humaine.

Le moteur ne doit jamais présenter une liste réglementaire comme exhaustive lorsque les informations nécessaires sont absentes.

## 5.2 Vente à l'unité

Chaque diagnostic dispose d'une fiche.

Informations :
- Nom.
- Description courte.
- Conditions d'application.
- Prix TTC.
- Informations complémentaires.
- Possibilité d'ajout ou de retrait lorsque cela est autorisé.

Exemple de structure :

**Diagnostic DPE**

- Description.
- Prix unitaire.
- Durée indicative si disponible.
- Bouton « Ajouter ».

Les prix présentés sont issus du moteur tarifaire, jamais codés en dur dans les templates.

## 5.3 Proposition de packs

Le système doit pouvoir proposer des packs commerciaux.

Exemples :
- Pack vente appartement.
- Pack vente maison.
- Pack location.
- Pack diagnostics complémentaires.

Les packs sont administrables.

Chaque pack définit :
- Nom.
- Description.
- Type de projet.
- Conditions d'éligibilité.
- Liste de prestations.
- Règles d'exclusion.
- Prix ou méthode de calcul.
- Réduction éventuelle.
- Période de validité.
- Priorité d'affichage.
- Statut actif/inactif.

Le pack ne doit jamais imposer des prestations non applicables au bien.

## 5.4 Comparaison pack / unité

Afficher :
- Total des prestations à l'unité.
- Prix du pack.
- Économie réelle.
- Liste détaillée des prestations incluses.

Ne jamais afficher de prix barré artificiel.

Le prix de comparaison doit être calculé à partir des tarifs unitaires effectivement applicables.

## 5.5 Gestion du panier

Le panier contient des lignes de prestations.

Chaque ligne possède :
- Référence du diagnostic.
- Libellé.
- Quantité.
- Prix unitaire.
- Conditions.
- Source d'ajout : unitaire ou pack.
- Prix calculé.
- Éventuelle remise.

Fonctionnalités :
- Ajouter un diagnostic.
- Retirer un diagnostic.
- Ajouter un pack.
- Retirer un pack.
- Consulter le détail.
- Recalculer le total.
- Afficher les économies.
- Modifier la sélection.

## 5.6 Règles anti-doublon

Cas obligatoire :

Un client ajoute un DPE à l'unité, puis sélectionne un pack qui contient également un DPE.

Le moteur doit :
- Détecter le doublon.
- Ne pas facturer deux fois la prestation.
- Proposer une composition cohérente.
- Recalculer le prix.
- Expliquer clairement le résultat.

Le panier doit représenter les prestations réellement commandées, indépendamment de la façon dont elles ont été ajoutées.

## 5.7 Recommandations commerciales

Le moteur peut proposer :
- Un pack plus économique.
- Un diagnostic complémentaire.
- Une prestation associée.
- Une vérification d'informations manquantes.

Ces recommandations ne doivent pas empêcher la poursuite du parcours.

Ne pas multiplier les fenêtres modales ou les sollicitations commerciales.

## 5.8 Récapitulatif persistant

Afficher en permanence :
- Projet.
- Adresse.
- Type de bien.
- Prestations.
- Prix unitaire.
- Remises.
- Total TTC.

Sur desktop : récapitulatif latéral.

Sur mobile : barre de total fixe en bas de l'écran, avec accès au détail du panier.

---

# 6. MOTEUR DE QUALIFICATION

## 6.1 Objectif

Centraliser les règles déterminant les diagnostics susceptibles de correspondre à un projet immobilier.

Le moteur doit être indépendant de l'interface.

Une modification réglementaire ou commerciale ne doit pas nécessiter de modifier les templates Twig.

## 6.2 Architecture des règles

Chaque règle contient :

- Identifiant.
- Nom.
- Description.
- Projet concerné.
- Conditions sur le bien.
- Conditions géographiques éventuelles.
- Diagnostic concerné.
- Niveau de recommandation.
- Priorité.
- Version.
- Date d'effet.
- Date de fin.
- Statut.
- Source réglementaire ou métier.
- Nécessité éventuelle de validation humaine.

## 6.3 Résultats possibles

- Applicable selon les informations connues.
- Potentiellement applicable.
- Non applicable selon les informations connues.
- Informations insuffisantes.
- Vérification humaine nécessaire.

## 6.4 Administration

Le back-office doit permettre :
- De créer une règle.
- De modifier une règle.
- De désactiver une règle.
- De planifier son activation.
- De consulter ses versions.
- De tester une règle.
- De visualiser les diagnostics concernés.

Toute modification doit être historisée.

Les règles réglementaires doivent être validées avant leur mise en production.

---

# 7. MOTEUR TARIFAIRE

## 7.1 Objectif

Calculer automatiquement le prix d'une prestation en fonction des caractéristiques du bien, du projet, de la localisation et des conditions commerciales.

## 7.2 Paramètres tarifaires

Le moteur peut prendre en compte :

- Type de prestation.
- Type de bien.
- Surface.
- Année de construction.
- Localisation.
- Nombre de lots.
- Complexité.
- Conditions d'accès.
- Déplacement.
- Options.
- Remises.
- Packs.

Les paramètres applicables sont définis par le responsable commercial.

## 7.3 Statuts du prix

Trois états doivent être distingués.

**Prix estimatif**

Le système possède suffisamment d'informations pour fournir une estimation, mais certaines conditions restent à confirmer.

**Prix définitif**

Les informations nécessaires sont connues et les conditions de prestation sont déterminées.

**Prix à confirmer**

Une validation humaine est nécessaire avant engagement commercial.

Le tunnel doit expliquer clairement la nature du prix affiché.

## 7.4 Versionnement tarifaire

Chaque configuration de prix doit être associée à une version du moteur tarifaire.

Conserver :
- Version.
- Date d'application.
- Paramètres utilisés.
- Prix calculé.
- Détail du calcul.
- Remises appliquées.

Un devis déjà transmis doit conserver son prix historique selon les conditions commerciales définies.

## 7.5 Gestion des remises

Remise de paiement en ligne :
- 5 % sur les prestations éligibles.
- Calcul côté serveur.
- Affichage avant paiement.
- Historisation de la remise.

Les règles de cumul avec les promotions et les packs doivent être administrables.

Aucun cumul ne doit être appliqué implicitement.

## 7.6 Calcul des montants

Le moteur calcule :
- Sous-total HT.
- TVA selon les règles applicables.
- Total TTC.
- Remises.
- Frais éventuels.
- Total final.

Les montants sont calculés côté serveur.

Utiliser des montants monétaires décimaux précis, jamais des calculs financiers en flottants binaires non maîtrisés.

Les taux de TVA doivent être configurables et validés avec les règles comptables applicables.

---

# 8. ÉTAPE 3 — RÉSERVATION ET FINALISATION

## 8.1 Calendrier

Afficher les disponibilités réelles.

Le moteur doit prendre en compte :
- Calendrier de chaque diagnostiqueur.
- Disponibilités.
- Durée des interventions.
- Certifications.
- Secteurs géographiques.
- Types de prestations.
- Temps de déplacement.
- Indisponibilités.
- Contraintes opérationnelles.

Ne jamais afficher un créneau fictif.

## 8.2 Sélection du créneau

Le client peut :
- Choisir une date.
- Choisir un créneau.
- Consulter les créneaux disponibles.
- Revenir sur sa sélection.

Le système doit vérifier la disponibilité au moment de la validation.

## 8.3 Verrouillage temporaire

Prévoir une réservation temporaire du créneau pendant la finalisation.

La durée du verrouillage est configurable.

Le système doit :
- Vérifier que le créneau est encore disponible.
- Créer un verrou temporaire.
- Empêcher les doubles réservations.
- Libérer le créneau si le délai expire.
- Revalider avant confirmation définitive.

Les règles de concurrence doivent être gérées côté serveur et en base de données.

## 8.4 Affectation du diagnostiqueur

Le moteur d'affectation sélectionne un diagnostiqueur compatible.

Critères :
1. Certification adaptée.
2. Secteur géographique.
3. Disponibilité.
4. Capacité à réaliser les prestations.
5. Durée de l'intervention.
6. Contraintes de déplacement.

L'affectation est automatique.

L'équipe de planification peut modifier manuellement l'affectation depuis le back-office.

Chaque modification est historisée.

## 8.5 Coordonnées du client

Champs :
- Civilité facultative si nécessaire.
- Prénom.
- Nom.
- E-mail.
- Téléphone.
- Adresse de facturation si différente.
- Informations complémentaires.
- Consentements.

Les champs doivent être préremplis si le client est connecté ou si des données fiables sont déjà disponibles.

Le tunnel doit permettre de commander en invité.

## 8.6 Paiement

Deux modes.

**Mode A — Paiement en ligne**

- Paiement intégral.
- Remise de 5 % sur les prestations éligibles.
- Paiement sécurisé via un prestataire externe.
- Confirmation après vérification serveur.

Moyens de paiement selon le prestataire :
- Carte bancaire.
- Apple Pay.
- Google Pay lorsque disponible.

**Mode B — Réservation sans paiement immédiat**

- Commande enregistrée.
- Rendez-vous demandé ou réservé selon les règles de confirmation.
- Paiement ultérieur selon les conditions commerciales.
- Confirmation des modalités par e-mail.

Le back-office doit pouvoir gérer les statuts de paiement.

## 8.7 Gestion des paiements

Statuts :
- En attente.
- En cours.
- Autorisé.
- Payé.
- Échoué.
- Annulé.
- Remboursé partiellement.
- Remboursé.

Le prestataire de paiement communique les changements d'état via webhook.

Le navigateur ne constitue jamais une preuve de paiement.

Prévoir :
- Vérification de signature des webhooks.
- Idempotence.
- Journalisation.
- Gestion des erreurs.
- Gestion des remboursements.
- Rapprochement des transactions.

## 8.8 Validation de commande

Avant confirmation, afficher un récapitulatif complet :

- Projet.
- Bien.
- Adresse.
- Diagnostics.
- Prix.
- Remises.
- Total TTC.
- Date et créneau.
- Coordonnées.
- Mode de règlement.
- Conditions contractuelles.

Le client doit pouvoir corriger ses informations avant validation.

---

# 9. CONFIRMATION DE COMMANDE

## 9.1 Écran de confirmation

Titre :

« Merci ! Votre commande a bien été enregistrée. »

Afficher :
- Numéro de commande.
- Résumé des prestations.
- Adresse.
- Date et créneau.
- Montant.
- État du paiement.
- Prochaine étape.

Le texte doit être adapté à l'état réel de la commande.

Ne pas afficher « Rendez-vous confirmé » si le créneau est seulement demandé ou en attente de validation.

## 9.2 Notifications

Envoyer :
- Confirmation de commande.
- Confirmation du paiement si applicable.
- Confirmation de réservation.
- Informations pratiques.
- Récapitulatif.
- Lien vers l'espace client.

## 9.3 Espace client

Proposer après commande :
- Activation d'un compte.
- Accès à la commande.
- Suivi du dossier.
- Consultation des documents futurs.

La création de compte ne doit pas être obligatoire pour finaliser le tunnel.

---

# 10. SAUVEGARDE AUTOMATIQUE ET REPRISE DU PARCOURS

## 10.1 Objectif

Éviter toute perte d'information et permettre au client de reprendre une commande interrompue.

## 10.2 Sauvegarde

Enregistrer automatiquement :
- Projet.
- Adresse.
- Caractéristiques du bien.
- Diagnostics sélectionnés.
- Packs.
- Panier.
- Informations de contact lorsqu'elles sont fournies.
- Date et créneau sélectionnés.
- Version du moteur tarifaire.
- Étape actuelle.

## 10.3 Déclencheurs

Sauvegarder :
- Après chaque étape.
- Après une modification importante.
- Après une sélection de prestation.
- Après un changement de pack.
- Après un changement de créneau.
- Avant une redirection vers le paiement.

## 10.4 Reprise

Au retour du client :
- Recharger la configuration.
- Vérifier son expiration.
- Revalider les tarifs.
- Revalider les disponibilités.
- Préserver les données encore valides.
- Demander confirmation si une information a changé.

## 10.5 Identifiant de configuration

Chaque tunnel possède un identifiant unique.

Le client non connecté utilise un jeton de reprise sécurisé.

Le client connecté retrouve ses configurations associées à son compte.

La reprise ne doit jamais permettre d'accéder au panier d'un autre client.

## 10.6 Expiration

Durée de conservation configurable.

Prévoir :
- Expiration des configurations abandonnées.
- Nettoyage automatique.
- Suppression ou anonymisation selon les obligations applicables.
- Exclusion des commandes déjà finalisées.

Les durées de conservation des données commerciales et personnelles sont définies séparément.

---

# 11. BACK-OFFICE — EASYADMIN

## 11.1 Objectif

Administrer l'ensemble du tunnel depuis le même projet Symfony.

EasyAdmin constitue le socle du back-office.

Les écrans de gestion simples reposent sur les CRUD standards.

Les workflows métier complexes disposent d'écrans et d'actions personnalisés.

## 11.2 Dashboard

Indicateurs :
- Commandes du jour.
- Commandes de la semaine.
- Commandes en attente.
- Paiements réussis.
- Paiements échoués.
- Panier moyen.
- Taux de conversion.
- Répartition des projets.
- Taux de sélection des packs.
- Demandes à traiter.

## 11.3 Gestion des commandes

Liste :
- Numéro.
- Client.
- Projet.
- Adresse.
- Montant.
- Date.
- Statut.
- Diagnostiqueur.
- Paiement.

Actions :
- Consulter.
- Modifier certaines informations autorisées.
- Affecter un diagnostiqueur.
- Modifier un créneau.
- Annuler.
- Ajouter une note interne.
- Consulter l'historique.
- Déclencher une notification.

Toute action sensible doit être journalisée.

## 11.4 Gestion des diagnostics

CRUD :
- Nom.
- Référence.
- Description.
- Conditions.
- Durée indicative.
- Statut.
- Tarification.
- Catégorie.
- Prestations associées.

## 11.5 Gestion des packs

CRUD :
- Nom.
- Description.
- Composition.
- Conditions.
- Prix.
- Remise.
- Éligibilité.
- Dates d'activation.
- Priorité.
- Statut.

## 11.6 Gestion tarifaire

Fonctionnalités :
- Paramètres tarifaires.
- Grilles de prix.
- Conditions.
- Suppléments.
- Déplacements.
- Remises.
- Versions.
- Historique.
- Simulateur interne de calcul.

## 11.7 Gestion des règles de qualification

- Création.
- Modification.
- Historique.
- Activation.
- Désactivation.
- Simulation.
- Validation.

## 11.8 Gestion des diagnostiqueurs

Informations :
- Identité.
- Coordonnées.
- Certifications.
- Types de diagnostics autorisés.
- Secteurs géographiques.
- Calendrier.
- Indisponibilités.
- Statut.

## 11.9 Planification

Vue calendrier :
- Par diagnostiqueur.
- Par jour.
- Par semaine.
- Par secteur.
- Par intervention.

Actions :
- Affectation.
- Réaffectation.
- Modification du créneau.
- Annulation.
- Consultation des contraintes.

## 11.10 Gestion des paiements

- Transactions.
- Références prestataire.
- Statuts.
- Remboursements.
- Erreurs.
- Historique.

## 11.11 Gestion des utilisateurs

Rôles :
- Super administrateur.
- Administrateur.
- Responsable commercial.
- Planificateur.
- Gestionnaire.
- Lecture seule.

Les permissions doivent être définies par rôle et par action.

---

# 12. DESIGN SYSTEM ET UX/UI

## 12.1 Direction artistique

Architectural Premium.

Palette :
- Bleu ardoise : #24496A.
- Rouge terre : #C65358.
- Violet grisé : #78658F.
- Blanc minéral : #F3F1EC.
- Pierre claire : #E5E3DE.
- Graphite : #292D32.

Le violet reste une signature subtile.

Le rouge est réservé aux accents et aux actions principales.

## 12.2 Typographies

- Space Grotesk : titres.
- Inter : textes et interface.
- IBM Plex Mono : annotations techniques.

## 12.3 Structure du tunnel

Desktop :
- Barre supérieure avec logo.
- Indicateur de progression.
- Contenu principal.
- Récapitulatif latéral.
- CTA principal visible.

Mobile :
- Logo compact.
- Indicateur de progression.
- Formulaires pleine largeur.
- Récapitulatif repliable.
- Barre de total et CTA fixe.

## 12.4 Composants

- ProjectSelector.
- AddressAutocomplete.
- PropertyForm.
- ConditionalField.
- CheckoutProgress.
- DiagnosticCard.
- DiagnosticList.
- PackCard.
- PackComparison.
- CartSummary.
- PriceBreakdown.
- SavingsIndicator.
- AppointmentCalendar.
- TimeSlotSelector.
- CustomerForm.
- PaymentMethodSelector.
- OrderConfirmation.
- InlineValidation.
- LoadingState.
- ErrorState.

## 12.5 Micro-interactions

- Ajout de prestation sans rechargement.
- Recalcul du prix avec retour visuel.
- Animation légère de validation.
- Mise à jour du panier.
- Chargement des disponibilités.
- Retour d'erreur contextualisé.

Aucune animation ne doit ralentir la commande.

Respecter prefers-reduced-motion.

---

# 13. ARCHITECTURE TECHNIQUE

## 13.1 Philosophie

Construire un monolithe Symfony modulaire.

Un seul projet.
Une seule base de code.
Un seul déploiement applicatif principal.
Une architecture métier organisée par domaines.

Ne pas créer de microservices sans justification opérationnelle.

## 13.2 Stack technique

### Backend

- PHP.
- Symfony, dernière version stable compatible au démarrage.
- Doctrine ORM.
- Doctrine Migrations.
- Symfony Validator.
- Symfony Security.
- Symfony Workflow.
- Symfony Messenger.
- Symfony Mailer.
- Symfony Notifier.
- Symfony Cache.
- Symfony Serializer.

### Serveur

- FrankenPHP.
- Caddy intégré.
- Worker mode après validation.
- HTTPS automatique selon configuration d'exposition.
- HTTP/2 et HTTP/3.

### Front-end

- Twig.
- Symfony UX Live Components.
- Symfony UX Twig Component.
- Stimulus.
- AssetMapper.
- Importmap.
- CSS moderne.
- JavaScript natif pour les interactions ciblées.

Aucun bundler Node.js n'est requis pour le fonctionnement standard du front-office.

### Base de données

- PostgreSQL.
- Doctrine ORM.
- Indexation adaptée aux recherches.
- Transactions.
- Contraintes d'intégrité.

### Back-office

- EasyAdmin.
- CRUD.
- Filtres.
- Actions personnalisées.
- Tableaux de bord.
- Exports selon les besoins.

### Services

- Symfony Messenger : tâches asynchrones.
- Symfony Mailer : e-mails.
- Symfony Notifier : notifications.
- Mercure : temps réel si nécessaire.

## 13.3 Rôle de Symfony UX Live Components

Les composants Live doivent prendre en charge :
- Sélection du projet.
- Formulaires conditionnels.
- Mise à jour des caractéristiques.
- Actualisation du panier.
- Calcul des totaux affichés.
- Sélection des prestations.
- Comparaison des packs.
- Validation en direct.

Le navigateur déclenche des mises à jour AJAX et le composant PHP retourne le HTML actualisé.

Les règles métier et calculs définitifs restent côté serveur.

Ne pas considérer les propriétés transmises par le navigateur comme fiables.

Les actions Live doivent vérifier les autorisations, les identifiants et les conditions métier.

## 13.4 Rôle d'AssetMapper

AssetMapper gère :
- CSS.
- JavaScript natif.
- Importmap.
- Modules front.
- Versionnement des assets.
- Compilation de production.

Il évite un pipeline Node.js pour le périmètre standard.

Si un besoin futur nécessite TypeScript, un traitement CSS complexe ou une bibliothèque nécessitant un bundler, l'architecture pourra évoluer sans imposer une réécriture du métier.

## 13.5 Rôle de FrankenPHP

FrankenPHP assure :
- Exécution PHP.
- Serveur HTTP Caddy intégré.
- HTTPS.
- HTTP/2 et HTTP/3.
- Worker mode.
- Gestion des requêtes.

Le mode worker est activé après :
- Vérification de la compatibilité des services.
- Tests d'isolation entre requêtes.
- Tests de mémoire.
- Tests de charge.
- Définition des limites de workers et de threads.

Les services applicatifs ne doivent pas conserver par inadvertance des données propres à un client entre deux requêtes.

Le mode classique reste une possibilité de repli.

Les performances doivent être mesurées sur le workload réel de Quality’Diag.

## 13.6 Rôle d'EasyAdmin

EasyAdmin fournit le socle administratif.

Les règles complexes de tarification, qualification et planification ne doivent pas être enfermées dans les contrôleurs CRUD.

Les contrôleurs appellent les services métier.

## 13.7 Rôle de Messenger

Tâches asynchrones :
- E-mails.
- Notifications.
- Génération de documents.
- Traitement de webhooks.
- Synchronisation.
- Nettoyage des configurations expirées.
- Relances.

Prévoir :
- Retries.
- Failure transport.
- Journalisation.
- Idempotence.

Le traitement d'un paiement ne doit jamais générer deux commandes ou deux prélèvements en cas de redélivrance d'un message.

## 13.8 Rôle de Mercure

Mercure est une évolution facultative.

Cas d'usage :
- Mise à jour de statut en direct.
- Actualisation de disponibilités.
- Notification de documents disponibles.
- Suivi opérationnel.

Le Hub Mercure est un service distinct à déployer.

Le tunnel MVP peut fonctionner sans Mercure grâce aux mises à jour classiques HTTP et aux notifications e-mail.

---

# 14. ARCHITECTURE LOGICIELLE MODULAIRE

Organisation recommandée :

src/
- Shared/
  - Money/
  - Address/
  - Identifier/
  - Clock/
  - Audit/
- Customer/
  - Entity/
  - Repository/
  - Service/
- Property/
  - Entity/
  - Repository/
  - Service/
- Project/
  - Entity/
  - Service/
- Diagnostic/
  - Entity/
  - Repository/
  - Service/
- Qualification/
  - Entity/
  - Rule/
  - Service/
- Pricing/
  - Entity/
  - Calculator/
  - Versioning/
  - Service/
- Package/
  - Entity/
  - Service/
- Cart/
  - Entity/
  - Service/
- Checkout/
  - Entity/
  - Service/
  - LiveComponent/
- Appointment/
  - Entity/
  - Repository/
  - Service/
- Planning/
  - Entity/
  - Service/
- Assignment/
  - Entity/
  - Service/
- Order/
  - Entity/
  - Workflow/
  - Service/
- Payment/
  - Entity/
  - Gateway/
  - Webhook/
  - Service/
- Notification/
  - Service/
  - Message/
- Backoffice/
  - Controller/
  - Dashboard/
- Security/
  - Voter/
  - AccessControl/

templates/
- base.html.twig
- components/
- checkout/
- diagnostic/
- order/
- email/
- backoffice/

assets/
- controllers/
- styles/
- images/
- app.js

Chaque module doit avoir une responsabilité métier identifiable.

Éviter les dépendances circulaires.

---

# 15. MODÈLE DE DONNÉES

## 15.1 Customer

- id.
- email.
- firstName.
- lastName.
- phone.
- passwordHash nullable.
- customerType.
- createdAt.
- updatedAt.

Le compte peut être créé après la commande.

## 15.2 Organization

Pour les clients professionnels.

- id.
- legalName.
- registrationNumber.
- billingAddress.
- billingEmail.
- phone.
- status.

## 15.3 Property

- id.
- customerId.
- address.
- postalCode.
- city.
- propertyType.
- surface.
- constructionYear.
- floor.
- characteristics.
- createdAt.

## 15.4 Project

- id.
- type.
- propertyId.
- additionalInformation.
- status.

## 15.5 Diagnostic

- id.
- reference.
- name.
- description.
- category.
- active.
- duration.
- eligibilityMetadata.

## 15.6 QualificationRule

- id.
- version.
- name.
- conditions.
- result.
- priority.
- effectiveFrom.
- effectiveTo.
- active.
- sourceReference.

## 15.7 PricingRule

- id.
- version.
- diagnosticId.
- conditions.
- calculationType.
- parameters.
- effectiveFrom.
- effectiveTo.
- active.

## 15.8 DiagnosticPackage

- id.
- name.
- description.
- conditions.
- pricingMode.
- discountRules.
- active.
- priority.

## 15.9 DiagnosticPackageItem

- id.
- packageId.
- diagnosticId.
- quantity.
- conditions.

## 15.10 CheckoutSession

- id.
- tokenHash.
- customerId nullable.
- projectId.
- propertyId.
- currentStep.
- state.
- expiresAt.
- pricingVersion.
- createdAt.
- updatedAt.

## 15.11 Cart

- id.
- checkoutSessionId.
- subtotal.
- discount.
- tax.
- total.
- currency.
- pricingStatus.

## 15.12 CartItem

- id.
- cartId.
- diagnosticId.
- sourceType.
- packageId nullable.
- quantity.
- unitPrice.
- discount.
- total.

## 15.13 Appointment

- id.
- orderId nullable.
- diagnosticianId nullable.
- startAt.
- endAt.
- status.
- holdExpiresAt.
- location.
- assignmentStatus.

## 15.14 Order

- id.
- reference.
- customerId.
- propertyId.
- projectId.
- subtotal.
- discount.
- tax.
- total.
- pricingSnapshot.
- status.
- paymentStatus.
- appointmentId.
- createdAt.
- confirmedAt.

## 15.15 OrderItem

Conserver un snapshot des prestations commandées :
- Nom.
- Référence.
- Prix unitaire.
- Remise.
- TVA.
- Total.
- Conditions.

Le catalogue peut évoluer sans modifier l'historique des commandes.

## 15.16 Payment

- id.
- orderId.
- provider.
- providerReference.
- amount.
- currency.
- status.
- idempotencyKey.
- paidAt.
- refundedAt.

## 15.17 PaymentWebhook

- id.
- provider.
- eventId.
- payloadReference.
- receivedAt.
- processedAt.
- status.

Prévoir une contrainte d'unicité sur l'identifiant d'événement du prestataire.

## 15.18 AuditLog

- id.
- actorId.
- entityType.
- entityId.
- action.
- beforeData.
- afterData.
- createdAt.

Les données sensibles doivent être exclues ou masquées dans les journaux.

---

# 16. ÉTATS ET WORKFLOWS

## 16.1 Checkout

États :
- Started.
- ProjectCompleted.
- PropertyCompleted.
- QualificationCompleted.
- CartConfigured.
- AppointmentSelected.
- CustomerInformationCompleted.
- PendingPayment.
- Completed.
- Abandoned.
- Expired.

## 16.2 Order

États possibles :
- Draft.
- PendingConfirmation.
- PendingPayment.
- Confirmed.
- Scheduled.
- InProgress.
- Completed.
- Cancelled.

La définition exacte des transitions dépend des règles opérationnelles.

## 16.3 Payment

États indépendants :
- Pending.
- Processing.
- Authorized.
- Paid.
- Failed.
- Cancelled.
- PartiallyRefunded.
- Refunded.

## 16.4 Appointment

- Available.
- Held.
- Confirmed.
- Rescheduled.
- Cancelled.
- Completed.

Ne pas mélanger le statut de la commande, du paiement et du rendez-vous.

---

# 17. SÉCURITÉ ET CONFORMITÉ

## 17.1 Authentification

- Commande invitée.
- Activation de compte facultative.
- Connexion sécurisée.
- Réinitialisation de mot de passe.
- Vérification d'adresse e-mail.
- Gestion de session.

## 17.2 Protection

- CSRF.
- XSS.
- Contrôle d'accès.
- Rate limiting.
- Validation serveur.
- Protection des endpoints sensibles.
- Sécurisation des webhooks.
- Protection contre les accès directs aux commandes d'autres clients.

## 17.3 Paiement

Ne jamais stocker :
- Numéro complet de carte.
- Cryptogramme.
- Données bancaires sensibles.

Le prestataire gère les données de paiement.

## 17.4 RGPD

Prévoir :
- Information sur les traitements.
- Consentements appropriés.
- Politique de conservation.
- Droit d'accès.
- Droit de rectification.
- Droit à l'effacement lorsque applicable.
- Gestion des sous-traitants.
- Traçabilité.
- Protection des données.

Les données nécessaires à l'exécution d'une commande doivent être distinguées des données utilisées à des fins marketing.

---

# 18. SEO, PERFORMANCE ET ACCESSIBILITÉ

## 18.1 SEO

Les pages publiques de prestations doivent rester accessibles aux moteurs de recherche.

Le tunnel transactionnel peut être exclu de l'indexation.

Prévoir :
- URLs propres.
- Métadonnées.
- Canonicals.
- Sitemap.
- Pages diagnostics.
- Pages locales.
- Données structurées pertinentes.

## 18.2 Performance

Objectifs indicatifs :
- LCP inférieur ou égal à 2,5 s.
- INP inférieur ou égal à 200 ms.
- CLS inférieur ou égal à 0,1.

Optimisations :
- Rendu serveur.
- Requêtes optimisées.
- Indexation.
- Cache HTTP.
- Cache applicatif.
- Images optimisées.
- Chargement différé.
- Réduction du JavaScript.

## 18.3 Accessibilité

Cible WCAG 2.2 AA.

- Navigation clavier.
- Focus visible.
- Contrastes.
- Labels.
- Erreurs explicites.
- Champs correctement associés.
- Annonces des mises à jour dynamiques.
- Utilisation au lecteur d'écran.
- Alternatives aux interactions visuelles.

---

# 19. ANALYTICS ET OPTIMISATION DE CONVERSION

## 19.1 Événements

- checkout_started.
- project_selected.
- address_completed.
- property_completed.
- qualification_completed.
- quote_generated.
- diagnostic_added.
- diagnostic_removed.
- package_viewed.
- package_selected.
- cart_updated.
- checkout_identity_completed.
- appointment_viewed.
- appointment_selected.
- payment_method_selected.
- payment_started.
- payment_succeeded.
- payment_failed.
- order_confirmed.
- checkout_abandoned.

## 19.2 Indicateurs

- Taux de démarrage.
- Taux de complétion de l'étape 1.
- Taux de passage au panier.
- Taux de sélection des packs.
- Taux d'ajout de diagnostics.
- Panier moyen.
- Part du paiement en ligne.
- Taux d'abandon par étape.
- Taux d'échec de paiement.
- Taux de commandes confirmées.
- Délai moyen de commande.

## 19.3 Expérimentation

Prévoir des tests A/B futurs sur :
- Ordre de présentation des packs.
- Libellés des CTA.
- Présentation des économies.
- Position du récapitulatif.
- Affichage de la remise de 5 %.
- Formulation du paiement différé.

Ne pas modifier plusieurs paramètres simultanément dans un test sans protocole.

Respecter le consentement applicable aux outils de mesure.

---

# 20. IA ET ÉVOLUTIVITÉ

L'IA n'est pas nécessaire au fonctionnement du tunnel MVP.

Une évolution pourra utiliser Symfony AI pour :

- Aider à comprendre les rapports.
- Répondre aux questions documentaires.
- Rechercher dans les documents.
- Générer des explications pédagogiques.
- Assister les équipes.

Architecture envisagée :
- Symfony AI.
- Fournisseur LLM configurable.
- PostgreSQL.
- pgvector.
- RAG sur les documents autorisés.

Les composants expérimentaux doivent être isolés derrière des interfaces applicatives.

La logique critique de qualification, de tarification, de paiement et de réservation doit rester déterministe et vérifiable.

L'IA ne doit jamais confirmer seule une obligation réglementaire ou un prix définitif.

---

# 21. TESTS ET QUALITÉ

## 21.1 Tests unitaires

- Moteur tarifaire.
- Règles de qualification.
- Calcul des packs.
- Remises.
- TVA.
- Conditions d'éligibilité.
- Affectation.

## 21.2 Tests fonctionnels

- Sélection du projet.
- Adresse.
- Caractéristiques.
- Panier.
- Ajout d'un pack.
- Suppression d'une prestation.
- Reprise du tunnel.
- Choix d'un rendez-vous.
- Paiement.
- Confirmation.

## 21.3 Tests de sécurité

- Accès inter-clients.
- Manipulation des prix.
- Modification des identifiants.
- Webhooks invalides.
- Double paiement.
- Double réservation.
- Expiration des jetons.
- Accès aux documents.

## 21.4 Tests de concurrence

Tester notamment :
- Deux clients sur le même créneau.
- Deux validations simultanées.
- Deux webhooks identiques.
- Deux soumissions du formulaire.
- Expiration d'un verrou pendant le paiement.

## 21.5 Tests de charge

Utiliser des scénarios réalistes.

Mesurer :
- Latence.
- Débit.
- Utilisation mémoire.
- Nombre de workers.
- Charge SQL.
- Temps de calcul tarifaire.
- Temps de disponibilité.

Comparer FrankenPHP worker mode et mode classique.

---

# 22. ROADMAP DE DÉVELOPPEMENT

## Phase 1 — Foundation

- Initialisation Symfony.
- Configuration FrankenPHP.
- PostgreSQL.
- Doctrine.
- AssetMapper.
- Twig.
- Live Components.
- Design system.
- Authentification.
- Structure modulaire.

## Phase 2 — Qualification

- Projets.
- Biens.
- Adresse.
- Formulaires conditionnels.
- Moteur de règles.
- Historique des versions.

## Phase 3 — Pricing & Cart

- Catalogue de diagnostics.
- Moteur tarifaire.
- Packs.
- Panier.
- Calcul des économies.
- Snapshot des prix.

## Phase 4 — Réservation

- Calendriers.
- Disponibilités.
- Verrouillage.
- Affectation.
- Modification manuelle.
- Gestion des conflits.

## Phase 5 — Paiement & commande

- Prestataire.
- Paiement.
- Webhooks.
- Réservation sans paiement.
- Commande.
- Confirmation.

## Phase 6 — Back-office

- EasyAdmin.
- Commandes.
- Tarifs.
- Diagnostics.
- Packs.
- Planning.
- Paiements.
- Audit.

## Phase 7 — Conversion & qualité

- Sauvegarde automatique.
- Reprise.
- Analytics.
- Tests.
- Accessibilité.
- Performance.
- Sécurité.

---

# 23. CRITÈRES D'ACCEPTATION GLOBAUX

## UX

- [ ] Trois étapes principales maximum.
- [ ] Aucune création de compte obligatoire.
- [ ] Adresse avec autocomplétion.
- [ ] Champs conditionnels.
- [ ] Reprise du parcours.
- [ ] Récapitulatif persistant.
- [ ] Ajout et retrait des diagnostics.
- [ ] Packs sélectionnables.
- [ ] Absence de doublons tarifaires.
- [ ] Navigation sans perte de données.
- [ ] Responsive mobile.

## Tarification

- [ ] Calcul serveur.
- [ ] Prix estimatif identifié.
- [ ] Prix définitif identifié.
- [ ] Historique des versions.
- [ ] Remise de paiement en ligne.
- [ ] TVA configurable.
- [ ] Prix du pack transparent.
- [ ] Règles de cumul contrôlées.

## Réservation

- [ ] Disponibilités réelles.
- [ ] Calendriers individuels.
- [ ] Certifications contrôlées.
- [ ] Secteurs géographiques contrôlés.
- [ ] Verrouillage temporaire.
- [ ] Affectation automatique.
- [ ] Modification manuelle.
- [ ] Historique des modifications.

## Paiement

- [ ] Paiement sécurisé.
- [ ] Webhooks vérifiés.
- [ ] Idempotence.
- [ ] Gestion des échecs.
- [ ] Gestion des remboursements.
- [ ] Confirmation serveur.
- [ ] Réservation sans paiement.

## Back-office

- [ ] Gestion des commandes.
- [ ] Gestion des diagnostics.
- [ ] Gestion des packs.
- [ ] Gestion tarifaire.
- [ ] Gestion des règles.
- [ ] Gestion des diagnostiqueurs.
- [ ] Gestion du planning.
- [ ] Gestion des paiements.
- [ ] Historique des actions.

## Technique

- [ ] Monolithe Symfony modulaire.
- [ ] FrankenPHP opérationnel.
- [ ] Worker mode testé.
- [ ] Twig et Live Components.
- [ ] AssetMapper opérationnel.
- [ ] PostgreSQL.
- [ ] Messenger.
- [ ] Mailer.
- [ ] EasyAdmin.
- [ ] Tests automatisés.
- [ ] Sécurité.
- [ ] Performance.

---

# 24. DÉFINITION DU SUCCÈS

Le tunnel Quality’Diag est considéré comme réussi lorsque :

1. Un particulier peut obtenir une proposition tarifaire à partir de son projet et de son bien.
2. Il peut commander à l'unité ou sélectionner un pack.
3. Le prix est transparent et cohérent.
4. Il peut réserver un créneau réellement disponible.
5. Il peut payer ou réserver sans paiement immédiat.
6. Il peut interrompre puis reprendre son parcours.
7. Les équipes disposent automatiquement d'une commande exploitable.
8. Le diagnostiqueur affecté respecte les contraintes métier.
9. Les paiements et rendez-vous sont traçables.
10. Le tunnel fonctionne sans création obligatoire de compte.

**Principe directeur :**

Quality’Diag doit donner au client la sensation d'acheter un service aussi simplement qu'un produit e-commerce, tout en conservant la précision, les contrôles et les contraintes opérationnelles propres au diagnostic immobilier.

# QUALITY’DIAG — MISE À JOUR DU PRD
## Arbitrages métier, gestion de contenu et module de facturation

**Version :** 1.1  
**Architecture :** Symfony + FrankenPHP + Twig + Symfony UX Live Components + AssetMapper + EasyAdmin + PostgreSQL.

---

# 1. ARBITRAGES MÉTIER DÉFINITIFS

## 1.1 Prix

Le prix présenté au client dans le tunnel doit être définitif.

Le système doit donc collecter toutes les informations nécessaires avant de proposer les diagnostics et leurs prix.

Règles :
- Aucun prix estimatif présenté comme un prix ferme.
- Aucun supplément découvert après commande sans justification et procédure contractuelle appropriée.
- Toutes les règles tarifaires sont appliquées avant affichage.
- Les conditions de réalisation sont intégrées au calcul.
- Les remises sont visibles avant validation.
- Le prix est figé dans le snapshot de commande.

Si une situation particulière empêche un calcul fiable, elle est orientée vers une demande de prise en charge humaine, sans afficher un faux prix définitif.

## 1.2 Rendez-vous : fonctionnement human-in-the-loop

Quality’Diag ne confirme pas automatiquement un rendez-vous au moment de la commande.

Le client propose plusieurs disponibilités.

Parcours :
1. Le client accède à une sélection de dates.
2. Il indique plusieurs créneaux préférés, par ordre de préférence.
3. Il transmet sa demande.
4. Le système crée une demande de rendez-vous.
5. L'équipe de planification examine les contraintes.
6. L'équipe propose un créneau disponible.
7. Le client reçoit une notification.
8. Le client confirme ou refuse le créneau.
9. Si nécessaire, un nouveau créneau lui est proposé.
10. Le rendez-vous devient confirmé après validation des deux parties.

Le nombre de choix de disponibilités est configurable, avec trois propositions recommandées par défaut.

Le client doit pouvoir indiquer :
- Une date préférée.
- Une plage horaire.
- Plusieurs dates alternatives.
- Des contraintes d'accès.
- Des commentaires.

L'interface doit clairement distinguer :
- Disponibilités souhaitées.
- Proposition de rendez-vous.
- Rendez-vous confirmé.

Aucune disponibilité souhaitée ne doit être présentée comme une réservation ferme.

## 1.3 Conséquence sur la commande

La commande et le rendez-vous ont des cycles de vie indépendants.

Une commande peut être enregistrée alors que son rendez-vous reste à confirmer.

Exemple :
- Commande : confirmée.
- Paiement : payé.
- Rendez-vous : en attente de proposition.

La confirmation du paiement ne doit pas déclencher artificiellement la confirmation du rendez-vous.

---

# 2. MODULE BACK-OFFICE — GESTION DE CONTENU (CMS)

## 2.1 Objectif

Le back-office doit intégrer un véritable module de gestion de contenu permettant à l'équipe Quality’Diag de gérer le site sans intervention technique.

L'équipe doit pouvoir créer, modifier, publier, dépublier et optimiser les contenus éditoriaux.

Le CMS doit être intégré au projet Symfony et administrable depuis EasyAdmin, avec des interfaces personnalisées lorsque nécessaire.

## 2.2 Gestion des pages

CRUD complet des pages du site.

Champs :
- Titre.
- Slug.
- Résumé.
- Contenu.
- Image principale.
- Galerie.
- Auteur.
- Catégorie.
- Statut.
- Date de publication.
- Date de modification.
- Date de publication programmée.
- Métadonnées SEO.
- Canonical.
- Open Graph.
- Indexation.
- Ordre d'affichage.

Statuts :
- Brouillon.
- En relecture.
- Publié.
- Programmé.
- Archivé.

Fonctionnalités :
- Prévisualisation.
- Publication immédiate.
- Publication programmée.
- Dépublication.
- Duplication.
- Historique des versions.
- Restauration d'une version antérieure.
- Gestion des redirections lors d'un changement de slug.

## 2.3 Types de contenus

Le CMS doit gérer plusieurs types de contenus.

### Pages institutionnelles
- Accueil.
- Cabinet.
- Présentation de Quality’Diag.
- Présentation de SDI Expertise.
- Contact.
- Mentions légales.
- Confidentialité.
- Conditions générales.
- Informations réglementaires.

### Pages diagnostics
- DPE.
- Amiante.
- Plomb.
- Gaz.
- Électricité.
- Termites.
- Carrez.
- Boutin.
- ERP.
- ENSA.
- Audit énergétique.
- Amiante avant travaux.
- Autres prestations administrables.

Chaque page utilise un template éditorial structuré.

### Pages de services
- Diagnostic avant vente.
- Diagnostic avant location.
- Diagnostic avant travaux.
- Services professionnels.

### Pages locales
- Agences.
- Villes desservies.
- Zones d'intervention.
- Pages territoriales.

Une page locale possède :
- Ville.
- Code postal.
- Zone géographique.
- Présentation locale.
- Prestations disponibles.
- Coordonnées de l'agence ou du secteur.
- Contenu éditorial.
- FAQ locale.
- SEO spécifique.

Éviter la génération automatique de pages locales pauvres ou dupliquées.

### Articles et actualités
- Titre.
- Chapeau.
- Contenu.
- Auteur.
- Catégorie.
- Tags.
- Image.
- Date de publication.
- Temps de lecture.
- Articles associés.
- SEO.

## 2.4 Éditeur de contenu

Prévoir un éditeur structuré et accessible aux équipes.

Blocs éditoriaux :
- Titre.
- Texte riche.
- Image.
- Galerie.
- Vidéo.
- Citation.
- Liste.
- Tableau.
- Bouton CTA.
- Encadré informatif.
- FAQ.
- Grille de prestations.
- Carte de diagnostic.
- Bandeau de réassurance.
- Témoignages.
- Bloc contact.
- Bloc simulateur de devis.

L'éditeur doit permettre de composer une page à partir de blocs autorisés.

Ne pas autoriser l'injection libre de scripts HTML/JavaScript.

Les blocs disposent de variantes de présentation prédéfinies respectant le design system.

## 2.5 Gestion des menus

Gestion administrable :
- Menu principal.
- Sous-menus.
- Mega-menu.
- Menu mobile.
- Pied de page.
- Liens secondaires.

Chaque élément possède :
- Libellé.
- URL ou référence de page.
- Parent.
- Ordre.
- Visibilité.
- Ouverture dans un nouvel onglet.

## 2.6 Gestion des médias

Bibliothèque centralisée.

Types :
- Images.
- PDF.
- Documents.
- Vidéos ou liens vidéo.

Fonctionnalités :
- Upload.
- Prévisualisation.
- Recherche.
- Filtrage.
- Alt text.
- Légende.
- Crédit.
- Dimensions.
- Poids.
- Date d'ajout.
- Réutilisation sur plusieurs pages.
- Suppression contrôlée.

Prévoir des variantes d'images optimisées pour les différents formats d'affichage.

Une image utilisée dans un contenu publié ne doit pas être supprimée silencieusement.

## 2.7 Gestion des FAQ

Entité FAQ :
- Question.
- Réponse.
- Catégorie.
- Type de page associé.
- Ordre.
- Statut.
- Date de publication.

Possibilité de réutiliser une même FAQ sur plusieurs pages.

## 2.8 Gestion des témoignages

- Nom ou identité affichable.
- Texte.
- Note éventuelle.
- Source.
- Date.
- Autorisation de publication.
- Statut.
- Ordre d'affichage.

Aucune publication automatique d'avis sans contrôle des droits et de l'origine.

## 2.9 Gestion des formulaires

Le back-office permet d'administrer :
- Formulaire de contact.
- Formulaire professionnel.
- Demande de devis spécifique.
- Demande de rappel.

Chaque formulaire définit :
- Champs.
- Champs obligatoires.
- Destinataires.
- Notifications.
- Message de confirmation.
- Politique de conservation.
- Protection anti-spam.

Le tunnel transactionnel conserve ses propres règles métier et ne doit pas être entièrement configurable comme un simple formulaire CMS.

## 2.10 SEO Manager

Fonctionnalités :
- Title.
- Meta description.
- Canonical.
- Robots index/follow.
- Open Graph.
- Twitter Cards.
- Slug.
- Redirections 301.
- Prévisualisation des résultats.
- Sitemap automatique.
- Gestion des pages exclues.
- Données structurées adaptées au type de contenu.

Les données structurées sont générées depuis les informations réelles du contenu.

## 2.11 Gestion des redirections

CRUD :
- URL source.
- URL cible.
- Type de redirection.
- Statut.
- Date de création.
- Auteur.

Prévoir :
- Détection des conflits.
- Détection des chaînes de redirection.
- Prévention des boucles.
- Historique.

## 2.12 Rôles éditoriaux

- Administrateur.
- Responsable éditorial.
- Rédacteur.
- Relecteur SEO.
- Lecteur.

Le rédacteur peut préparer un contenu sans disposer du droit de publication.

## 2.13 Dashboard éditorial

Indicateurs :
- Pages publiées.
- Brouillons.
- Contenus en attente.
- Publications programmées.
- Pages sans métadonnées SEO.
- Pages sans image.
- Pages nécessitant une mise à jour.
- Redirections récentes.

---

# 3. MODULE FACTURATION — QUALITY’DIAG BILLING

## 3.1 Vision

Créer un module complet de facturation intégré au cycle de production Quality’Diag.

Le dossier opérationnel constitue la source unique des données.

Le module reprend la philosophie fonctionnelle de Liciel :
- Zéro double saisie.
- Facturation depuis les dossiers.
- Documents traçables.
- Encaissements suivis.
- Gestion des avoirs.
- Relances.
- Exports comptables.
- Statistiques.
- Historique conservé.

Le module doit être intégré au back-office Quality’Diag et relié aux commandes, clients, biens, prestations, rendez-vous et dossiers.

## 3.2 Principes structurants

### Source unique

Les informations de facturation proviennent des données déjà présentes :
- Client.
- Organisation.
- Bien.
- Adresse.
- Dossier.
- Prestations.
- Tarifs.
- TVA.
- Paiements.

Aucune ressaisie des données déjà connues.

### Séparation opérationnelle

Une commande, un dossier de production, une facture et un paiement sont des objets distincts.

Ils sont liés, mais ne doivent pas être confondus.

Exemple :

Une commande peut donner naissance à un dossier, qui peut ensuite donner lieu à une facture et à plusieurs règlements.

Une facture peut également regrouper plusieurs dossiers selon les règles de facturation.

### Traçabilité

Toute action importante est historisée.

Une facture validée ne peut plus être modifiée ou supprimée.

Une correction passe par un avoir ou un document correctif conforme aux règles applicables.

---

# 4. GESTION DES DOCUMENTS DE FACTURATION

## 4.1 Types de documents

Le module gère :

- Devis.
- Proforma.
- Factures.
- Factures d'acompte si nécessaire.
- Factures de solde.
- Avoirs.
- Reçus de paiement.
- Factures acquittées.
- Bordereaux de remise en banque.
- États de relance.

## 4.2 Devis et proforma

Avant facturation :
- Générer un devis ou une proforma depuis la commande ou le dossier.
- Prévisualiser le document.
- Envoyer par e-mail.
- Télécharger en PDF.
- Suivre le statut.
- Transformer en facture selon les conditions autorisées.

La proforma est clairement identifiée comme document non définitif de facturation.

## 4.3 Factures

Création depuis :
- Une commande.
- Un dossier.
- Plusieurs dossiers.
- Une sélection de prestations.
- Une opération commerciale autorisée.

Informations :
- Émetteur.
- Client.
- Numéro.
- Date d'émission.
- Date d'échéance.
- Références des dossiers.
- Prestations.
- Quantités.
- Prix HT.
- TVA.
- Total TTC.
- Remises.
- Conditions de paiement.
- Mentions légales.

## 4.4 Validation d'une facture

Workflow :
1. Création d'un brouillon.
2. Vérification des informations.
3. Prévisualisation.
4. Validation.
5. Attribution du numéro définitif.
6. Génération du document.
7. Archivage.
8. Envoi au client.

Après validation :
- Aucune modification directe.
- Aucune suppression.
- Toute correction doit produire un document correctif adapté.
- Conservation de la facture initiale.

## 4.5 Numérotation

Mettre en place une numérotation :
- Continue.
- Chronologique.
- Unique.
- Sans doublon.
- Sans réutilisation de numéro.

La génération du numéro doit être atomique et sécurisée contre les validations simultanées.

Les séquences sont configurables selon le cadre comptable validé.

Une facture validée ne peut jamais être supprimée pour réutiliser son numéro.

Les documents brouillons et proformas ne consomment pas la séquence des factures définitives.

## 4.6 Avoirs

Un avoir est créé à partir d'une facture existante.

Informations :
- Facture d'origine.
- Motif.
- Montant.
- Lignes concernées.
- TVA.
- Date.
- Référence.
- Statut.

Fonctionnalités :
- Avoir total.
- Avoir partiel.
- Avoir sur une ou plusieurs prestations.
- Envoi au client.
- Remboursement associé si nécessaire.

L'avoir conserve un lien permanent avec la facture initiale.

## 4.7 Facturation multi-dossiers

Permettre de regrouper plusieurs dossiers sur une seule facture lorsque les règles commerciales et comptables le permettent.

Fonctionnement :
1. Sélection des dossiers.
2. Vérification de l'identité du débiteur.
3. Vérification des conditions de facturation.
4. Regroupement des prestations.
5. Génération de la facture.
6. Liaison de la facture aux dossiers.

Une même prestation ne doit pas être facturée deux fois.

Prévoir la possibilité d'exclure certains dossiers du regroupement.

---

# 5. GESTION DES RÈGLEMENTS

## 5.1 Moyens de paiement

- Carte bancaire.
- Virement bancaire.
- Chèque.
- Espèces lorsque le cadre applicable le permet.
- Autres moyens administrables.

## 5.2 Enregistrement des règlements

Chaque règlement possède :
- Référence.
- Client.
- Facture ou factures associées.
- Montant.
- Moyen de paiement.
- Date.
- Référence bancaire.
- Statut.
- Utilisateur ayant enregistré l'opération.

## 5.3 Paiements partiels

Autoriser :
- Paiement intégral.
- Acompte.
- Paiement partiel.
- Plusieurs règlements pour une facture.
- Affectation d'un règlement à plusieurs factures lorsque le cas est autorisé.

Le solde restant dû est calculé automatiquement.

## 5.4 Rapprochement

Le système doit permettre :
- De rapprocher un règlement d'une facture.
- D'identifier les paiements non affectés.
- De visualiser les factures partiellement payées.
- De visualiser les trop-perçus.
- De suivre les remboursements.

## 5.5 Facture acquittée

Lorsque le solde d'une facture est réglé :
- Le statut passe automatiquement à acquitté.
- La date de règlement complet est enregistrée.
- Une facture acquittée peut être générée.
- Le client peut accéder au document depuis son espace.

Ne pas confondre facture payée et facture simplement envoyée.

---

# 6. REMISE EN BANQUE

## 6.1 Objectif

Permettre de regrouper des encaissements pour suivre leur dépôt et leur traitement bancaire.

## 6.2 Bordereaux

Créer un bordereau de remise contenant :
- Numéro.
- Date.
- Type d'encaissement.
- Liste des règlements.
- Montant total.
- Banque.
- Référence.
- Statut.

## 6.3 Moyens concernés

- Chèques.
- Espèces.
- Virements selon le processus interne retenu.

## 6.4 Workflow

1. Sélection des règlements.
2. Constitution du bordereau.
3. Contrôle du montant.
4. Validation.
5. Dépôt.
6. Enregistrement de la remise.
7. Consultation de l'historique.

Prévoir les états :
- Brouillon.
- À déposer.
- Déposé.
- Confirmé.
- Annulé selon les conditions autorisées.

La remise en banque est un suivi opérationnel et ne doit pas provoquer une double comptabilisation du règlement.

---

# 7. RELANCES ET IMPAYÉS

## 7.1 Dashboard des impayés

Afficher :
- Montant total restant dû.
- Nombre de factures échues.
- Retards de paiement.
- Clients concernés.
- Ancienneté de la créance.
- Niveau de relance.

## 7.2 Niveaux de relance

Paramétrage des séquences :
- R1 : première relance.
- R2 : deuxième relance.
- R3 : dernière relance.

Chaque niveau définit :
- Délai après échéance.
- Modèle d'e-mail.
- Modèle de courrier.
- Modèle SMS si activé.
- Ton et contenu.
- Action suivante.
- Conditions d'exclusion.

Les délais sont administrables.

## 7.3 Traitement individuel ou en masse

Sélectionner plusieurs factures et déclencher :
- Envoi d'e-mail.
- Génération de courriers.
- Envoi de SMS via un fournisseur connecté.
- Export d'un état d'impayés.

Prévoir une prévisualisation avant envoi en masse.

## 7.4 Historique

Pour chaque facture :
- Relances effectuées.
- Date.
- Canal.
- Destinataire.
- Modèle utilisé.
- Résultat.
- Auteur.

## 7.5 Suspension des relances

Une facture peut être exclue temporairement des relances :
- Litige.
- Promesse de règlement.
- Dossier en vérification.
- Erreur de facturation.
- Procédure spécifique.

Chaque suspension possède un motif et une durée éventuelle.

---

# 8. EXPORTS ET INTÉGRATIONS COMPTABLES

## 8.1 Exports

- PDF.
- Excel.
- CSV.
- Archives groupées.

## 8.2 Exports comptables

Prévoir des formats d'export configurables pour faciliter l'intégration avec les logiciels comptables.

Cibles à étudier :
- Ciel.
- EBP.
- Quadra.
- Autres logiciels utilisés par SDI Expertise.

Ne pas supposer que tous les logiciels acceptent le même format.

Chaque connecteur d'export possède :
- Format.
- Mapping des champs.
- Comptes comptables.
- Journaux.
- Codes TVA.
- Contrôles.
- Historique des exports.

## 8.3 Export groupé

Permettre de sélectionner :
- Période.
- Clients.
- Factures.
- Avoirs.
- Paiements.
- Dossiers.

Générer une archive comprenant les pièces et un index récapitulatif.

## 8.4 Traçabilité

Chaque export conserve :
- Date.
- Utilisateur.
- Périmètre.
- Nombre de documents.
- Fichier généré.
- Statut.

---

# 9. FACTURATION ÉLECTRONIQUE

## 9.1 Objectif

Préparer Quality’Diag aux obligations françaises de facturation électronique.

Le système doit être conçu pour échanger avec une plateforme agréée (PA).

Quality’Diag ne doit pas prétendre être lui-même une plateforme agréée sans disposer de l'immatriculation nécessaire.

## 9.2 Architecture d'intégration

Créer une abstraction :

ElectronicInvoicingProviderInterface

Méthodes conceptuelles :
- submitInvoice().
- getInvoiceStatus().
- receiveWebhook().
- submitCreditNote().
- retrieveAcknowledgement().
- cancelOrCorrectAccordingToRules().

Chaque fournisseur implémente cette interface.

Cela permet de changer de plateforme sans réécrire le module de facturation.

## 9.3 Données structurées

Prévoir la gestion des données nécessaires aux formats structurés applicables :
- Identifiants des entreprises.
- SIREN/SIRET.
- Adresses.
- Numéros de TVA.
- Dates.
- Montants.
- TVA.
- Lignes.
- Conditions de paiement.
- Références.
- Statuts de cycle de vie.

Préparer les formats et profils reconnus dans le cadre réglementaire, notamment UBL et CII, selon les exigences applicables.

## 9.4 Cycle de vie

Statuts possibles :
- Brouillon.
- Prête à transmettre.
- Transmise.
- Reçue par la plateforme.
- Rejetée.
- Acceptée.
- Mise à disposition.
- Refusée.
- En litige.
- En paiement.
- Payée.

Les statuts doivent être synchronisés avec la plateforme lorsque cela est applicable.

## 9.5 E-reporting

Prévoir une architecture permettant de transmettre les données de transactions et de paiement lorsque les obligations s'appliquent.

Le périmètre exact dépend du type de client, de l'opération et des règles réglementaires.

## 9.6 Normes et évolutivité

Prévoir une architecture compatible avec les spécifications officielles et leurs évolutions.

Les normes AFNOR applicables doivent être suivies, notamment :
- XP Z12-012 pour les formats et profils de messages.
- XP Z12-013 pour les API d'interfaçage avec les plateformes agréées.
- XP Z12-014 pour les cas d'usage concernés.

Le connecteur doit être versionné et testé indépendamment du cœur métier.

---

# 10. CONFORMITÉ, INALTÉRABILITÉ ET ARCHIVAGE

## 10.1 Principe

Le module doit intégrer dès sa conception :
- Inaltérabilité des documents validés.
- Sécurisation des données.
- Conservation.
- Archivage.
- Traçabilité.

L'objectif est de construire une base technique robuste et auditable.

La conformité réglementaire effective doit être vérifiée avec un spécialiste et, lorsque nécessaire, un organisme certificateur.

## 10.2 Documents validés

Après validation :
- Document non modifiable.
- Numéro définitif.
- Date d'émission conservée.
- Empreinte numérique.
- Version du document conservée.
- Historique des actions.

Toute correction est produite par un document correctif adapté.

## 10.3 Archivage

Prévoir :
- Archivage des factures.
- Archivage des avoirs.
- Archivage des règlements.
- Archivage des pièces justificatives.
- Export des archives.
- Contrôle d'intégrité.
- Historique des accès.

L'archivage doit garantir la conservation et la restitution des pièces dans le temps.

## 10.4 NF525 : périmètre

La certification NF525 ne doit pas être considérée comme acquise ni systématiquement applicable à l'ensemble du module.

Le périmètre concerné doit être déterminé selon les fonctionnalités d'encaissement réellement utilisées et les obligations applicables à SDI Expertise.

Si la fonction de caisse est concernée, elle devra être isolée fonctionnellement et conçue pour répondre au référentiel applicable.

---

# 11. STATISTIQUES ET PILOTAGE FINANCIER

## 11.1 Dashboard financier

Indicateurs :
- Chiffre d'affaires.
- Facturation HT.
- Facturation TTC.
- Montants encaissés.
- Montants restant dus.
- Impayés.
- Avoirs.
- Panier moyen.
- Délai moyen de paiement.

Filtres :
- Période.
- Agence.
- Opérateur.
- Type de prestation.
- Type de client.
- Secteur géographique.
- Statut.

## 11.2 Rubriques statistiques

### 1. Chiffre d'affaires
- Évolution mensuelle.
- Évolution annuelle.
- Comparaison de périodes.

### 2. Impayés
- Montant.
- Ancienneté.
- Répartition R1/R2/R3.

### 3. Répartition par opérateur
- Nombre de dossiers.
- Facturation.
- CA associé.

### 4. Répartition géographique
- Carte par secteur.
- Volume de dossiers.
- CA par zone.

### 5. Familles de missions
- Répartition par diagnostic.
- Évolution des volumes.
- Évolution du CA.

### 6. Clients
- Particuliers.
- Professionnels.
- Clients récurrents.
- Principaux comptes.

### 7. Paiements
- Carte.
- Virement.
- Chèque.
- Espèces.
- Autres moyens.

### 8. Factures
- Émises.
- Payées.
- Partiellement payées.
- En retard.
- Annulées ou corrigées par avoir.

### 9. Rentabilité commerciale
- Panier moyen.
- Remises.
- Packs.
- Évolution des prix.

Chaque vue doit proposer un export Excel ou CSV lorsque pertinent.

Les indicateurs doivent préciser leur définition : chiffre d'affaires facturé, encaissé ou réalisé ne sont pas interchangeables.

---

# 12. ESPACE CLIENT — DOCUMENTS ET FACTURATION

L'espace client doit permettre :

- Consulter les commandes.
- Consulter les dossiers.
- Suivre l'état des rendez-vous.
- Télécharger les devis.
- Télécharger les factures.
- Télécharger les avoirs.
- Consulter les règlements.
- Voir le solde restant dû.
- Accéder aux liens de paiement.
- Télécharger les rapports de diagnostic lorsqu'ils sont disponibles.
- Mettre à jour certaines coordonnées.

Pour les professionnels :
- Vue multi-dossiers.
- Factures regroupées.
- Historique.
- Export documentaire.
- Gestion des contacts autorisés.

L'accès aux documents est sécurisé par authentification et contrôle d'appartenance.

---

# 13. MODÈLE DE DONNÉES COMPLÉMENTAIRE

## ContentPage
- id.
- title.
- slug.
- excerpt.
- contentBlocks.
- status.
- publishedAt.
- authorId.
- seoMetadata.
- canonicalUrl.
- createdAt.
- updatedAt.

## ContentRevision
- id.
- pageId.
- revisionNumber.
- contentSnapshot.
- authorId.
- createdAt.

## MediaAsset
- id.
- filePath.
- fileType.
- altText.
- caption.
- size.
- metadata.
- createdAt.

## ContentMenuItem
- id.
- label.
- url.
- parentId.
- position.
- visibility.

## Redirect
- id.
- sourceUrl.
- targetUrl.
- statusCode.
- active.

## Quote
- id.
- customerId.
- orderId nullable.
- reference.
- status.
- amount.
- validUntil.

## Invoice
- id.
- customerId.
- reference.
- invoiceNumber.
- issueDate.
- dueDate.
- subtotal.
- tax.
- total.
- paidAmount.
- remainingAmount.
- status.
- immutableSnapshot.
- documentHash.

## InvoiceLine
- id.
- invoiceId.
- dossierId nullable.
- description.
- quantity.
- unitPrice.
- taxRate.
- total.

## CreditNote
- id.
- originalInvoiceId.
- creditNoteNumber.
- reason.
- amount.
- status.
- documentHash.

## Payment
- id.
- customerId.
- amount.
- method.
- paymentDate.
- providerReference.
- status.

## PaymentAllocation
- id.
- paymentId.
- invoiceId.
- allocatedAmount.

## BankDeposit
- id.
- reference.
- depositDate.
- bankAccount.
- amount.
- status.

## BankDepositItem
- id.
- bankDepositId.
- paymentId.

## Reminder
- id.
- invoiceId.
- level.
- channel.
- sentAt.
- status.
- templateId.

## ElectronicInvoiceTransmission
- id.
- invoiceId.
- provider.
- externalReference.
- status.
- submittedAt.
- responsePayloadReference.

## InvoiceArchive
- id.
- invoiceId.
- archiveLocation.
- hash.
- archivedAt.

## AppointmentRequest
- id.
- orderId.
- customerId.
- status.
- preferredSlots.
- proposedSlot.
- confirmedSlot.
- internalComment.
- createdAt.
- updatedAt.

## AppointmentProposal
- id.
- appointmentRequestId.
- proposedStartAt.
- proposedEndAt.
- status.
- sentAt.
- respondedAt.

---

# 14. BACK-OFFICE — NAVIGATION CIBLE

Le back-office doit être organisé en domaines fonctionnels.

## Dashboard
- Vue d'ensemble.
- Activité commerciale.
- Activité opérationnelle.
- Alertes.
- Indicateurs financiers.

## Commercial
- Commandes.
- Devis.
- Clients.
- Prospects.
- Demandes.
- Configurations abandonnées.

## Production
- Dossiers.
- Diagnostics.
- Rendez-vous.
- Demandes de disponibilités.
- Planning.
- Affectations.
- Diagnostiqueurs.
- Rapports.

## Catalogue & Tarification
- Prestations.
- Packs.
- Règles de qualification.
- Règles tarifaires.
- Versions tarifaires.
- Promotions.

## Facturation
- Devis et proformas.
- Factures.
- Avoirs.
- Paiements.
- Règlements non affectés.
- Remises en banque.
- Impayés.
- Relances.
- Exports.
- Facturation électronique.
- Archives.

## Contenu & SEO
- Pages.
- Articles.
- Diagnostics éditoriaux.
- Pages locales.
- FAQ.
- Témoignages.
- Médias.
- Menus.
- Formulaires.
- Redirections.
- SEO.

## Administration
- Utilisateurs.
- Rôles.
- Permissions.
- Agences.
- Paramètres.
- Modèles d'e-mails.
- Modèles PDF.
- Journaux d'audit.
- Intégrations.

---

# 15. NOUVELLE ROADMAP

## P0 — Socle transactionnel
- Symfony.
- FrankenPHP.
- PostgreSQL.
- Design system.
- Tunnel de vente.
- Qualification.
- Tarification définitive.
- Packs.
- Panier.
- Demandes de disponibilités.
- Paiement.
- Commandes.

## P1 — Production et back-office
- Dossiers.
- Planning.
- Proposition de rendez-vous.
- Confirmation client.
- Affectation.
- Gestion des diagnostiqueurs.
- Notifications.

## P1 — CMS et SEO
- Pages.
- Articles.
- Pages diagnostics.
- Pages locales.
- Médias.
- FAQ.
- Menus.
- SEO.
- Redirections.

## P1 — Facturation
- Devis.
- Proformas.
- Factures.
- Avoirs.
- Paiements.
- Factures acquittées.
- Exports PDF et Excel.
- Historique.
- Archivage.
- Relances simples.

## P2 — Gestion financière avancée
- Facturation multi-dossiers.
- Paiements partiels.
- Remise en banque.
- Relances R1/R2/R3.
- Exports comptables spécifiques.
- Statistiques avancées.
- Rapprochements.

## P2 — Facturation électronique
- Connecteur plateforme agréée.
- Formats structurés.
- Transmission.
- Statuts.
- E-reporting.
- Tests d'interopérabilité.

## P3 — Évolutions
- Espace professionnel avancé.
- Automatisations commerciales.
- Statistiques approfondies.
- IA documentaire.
- RAG.
- Assistance client.

---

# 16. CRITÈRES D'ACCEPTATION COMPLÉMENTAIRES

## Rendez-vous
- [ ] Le client propose plusieurs créneaux.
- [ ] La demande est transmise à l'équipe.
- [ ] L'équipe peut proposer une disponibilité.
- [ ] Le client peut confirmer ou refuser.
- [ ] Une nouvelle proposition est possible.
- [ ] Aucun rendez-vous n'est confirmé sans validation.
- [ ] L'historique est conservé.

## CMS
- [ ] Pages administrables.
- [ ] Articles administrables.
- [ ] Pages locales administrables.
- [ ] Pages diagnostics administrables.
- [ ] Éditeur par blocs.
- [ ] Médias centralisés.
- [ ] Historique des versions.
- [ ] Workflow éditorial.
- [ ] Menus administrables.
- [ ] FAQ réutilisables.
- [ ] SEO administrable.
- [ ] Redirections administrables.

## Facturation
- [ ] Facturation depuis un dossier.
- [ ] Proforma.
- [ ] Facture définitive.
- [ ] Numérotation sécurisée.
- [ ] Immutabilité des factures validées.
- [ ] Avoir total et partiel.
- [ ] Facturation multi-dossiers.
- [ ] Paiements multiples.
- [ ] Paiements partiels.
- [ ] Facture acquittée.
- [ ] Remise en banque.
- [ ] Relances R1/R2/R3.
- [ ] Exports PDF, Excel et CSV.
- [ ] Archivage.
- [ ] Historique complet.
- [ ] Préparation à la facturation électronique.
- [ ] Architecture compatible avec une plateforme agréée.

---

**Principe directeur : Quality’Diag devient le système central de gestion de la relation client, de la commande, de la production, de la planification, de la facturation et du suivi documentaire. Le CMS permet de piloter le site sans dépendance technique ; le module de facturation permet de piloter l'activité sans double saisie.**
