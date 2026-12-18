package fr.qualitydiag.api.content;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Sème le contenu éditorial initial (diagnostics, interventions, FAQs, avis).
 * Idempotent — skip si les tables sont déjà peuplées.
 */
@Service
public class ContentSeedService {

    private static final Logger log = LoggerFactory.getLogger(ContentSeedService.class);

    private final ContentDiagnosticRepository diagRepo;
    private final ContentInterventionRepository interventionRepo;
    private final FaqRepository faqRepo;
    private final ReviewRepository reviewRepo;

    public ContentSeedService(ContentDiagnosticRepository diagRepo,
                               ContentInterventionRepository interventionRepo,
                               FaqRepository faqRepo,
                               ReviewRepository reviewRepo) {
        this.diagRepo = diagRepo;
        this.interventionRepo = interventionRepo;
        this.faqRepo = faqRepo;
        this.reviewRepo = reviewRepo;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onStartup() {
        try {
            if (diagRepo.countByIsActiveTrue() == 0) seedDiagnostics();
            if (interventionRepo.countByIsActiveTrue() == 0) seedInterventions();
            if (faqRepo.countByIsActiveTrue() == 0) seedFaqs();
            if (reviewRepo.countByIsActiveTrue() == 0) seedReviews();
        } catch (Exception e) {
            log.error("ContentSeed: erreur lors du seed du contenu", e);
        }
    }

    // ─────────────────────────────────────────────────────────────
    // Diagnostics
    // ─────────────────────────────────────────────────────────────

    @Transactional
    public void seedDiagnostics() {
        log.info("ContentSeed: seed des diagnostics éditoriaux…");
        int order = 0;

        order = saveDiag(order, "dpe", "DPE", "vente",
            "Le Diagnostic de Performance Énergétique évalue la consommation d'énergie et l'impact climatique de votre logement.",
            "Le Diagnostic de Performance Énergétique (DPE) est un document qui informe sur la quantité d'énergie et de gaz à effet de serre consommée ou dégagée par un logement. Il attribue une note de A (très performant) à G (très énergivore) et est opposable juridiquement depuis 2021.",
            List.of(
                "Vente d'un logement ou d'un local à usage d'habitation",
                "Mise en location d'un bien immobilier",
                "Publication d'une annonce immobilière (mention de la classe énergie obligatoire)",
                "Évaluation de travaux de rénovation énergétique"),
            "1 à 2 heures selon la superficie",
            "10 ans (sauf travaux modifiant la performance énergétique)",
            List.of("Titre de propriété ou bail", "Surface habitable (si connue)",
                    "Factures d'énergie récentes (optionnel mais utile)", "Plans du logement si disponibles"),
            null, null,
            List.of(
                faq("Le DPE est-il obligatoire pour vendre ?", "Oui, le DPE est obligatoire pour toute vente ou location d'un bien immobilier à usage d'habitation. Il doit être remis à l'acquéreur ou au locataire avant la signature."),
                faq("Quelle est la durée de validité du DPE ?", "Le DPE est valable 10 ans. Toutefois, si des travaux importants modifiant la performance énergétique ont été réalisés, il est conseillé d'en faire réaliser un nouveau."),
                faq("Que se passe-t-il si mon logement est classé G ?", "Les logements classés F et G sont considérés comme des \"passoires thermiques\". Des restrictions progressives à la location s'appliquent. Un DPE G signifie également que des travaux de rénovation énergétique sont vivement recommandés.")));

        order = saveDiag(order, "amiante", "Amiante", "vente",
            "Le diagnostic amiante identifie la présence de matériaux contenant de l'amiante dans les constructions antérieures à 1997.",
            "Le diagnostic amiante, ou état d'amiante, recherche la présence de matériaux et produits contenant de l'amiante dans les parties privatives d'un immeuble bâti. L'amiante est un matériau dangereux pour la santé dont l'utilisation a été interdite en France depuis le 1er janvier 1997.",
            List.of(
                "Vente d'un bien immobilier dont le permis de construire est antérieur au 1er juillet 1997",
                "Vérification de l'état sanitaire d'un logement ancien",
                "Avant tout projet de rénovation ou démolition"),
            "1 à 2 heures",
            "Illimitée si aucune présence d'amiante détectée (sinon, selon les préconisations du rapport)",
            List.of("Titre de propriété", "Date de construction du bâtiment",
                    "Plans si disponibles", "Anciens rapports de diagnostic si existants"),
            null, null,
            List.of(
                faq("Mon bien est récent, ai-je besoin d'un diagnostic amiante ?", "Si le permis de construire a été délivré après le 1er juillet 1997, le diagnostic amiante n'est pas obligatoire pour la vente, car l'amiante était déjà interdit dans la construction."),
                faq("Que se passe-t-il si de l'amiante est détecté ?", "En cas de détection d'amiante, le rapport précise l'état de conservation des matériaux et les préconisations : surveillance, confinement ou retrait. Des travaux peuvent être obligatoires si les matériaux sont dégradés."),
                faq("Quelle est la durée de validité du diagnostic amiante ?", "Si aucun amiante n'est détecté, le rapport est valable sans limite de durée. Si de l'amiante est présent, une périodicité de contrôle est précisée dans le rapport.")));

        order = saveDiag(order, "plomb", "Plomb (CREP)", "vente",
            "Le Constat de Risque d'Exposition au Plomb (CREP) détecte la présence de plomb dans les peintures des logements anciens.",
            "Le Constat de Risque d'Exposition au Plomb (CREP) recherche la présence de plomb dans les revêtements (principalement les peintures) d'un logement construit avant 1949. L'exposition au plomb peut provoquer des maladies graves, notamment chez les jeunes enfants (saturnisme).",
            List.of("Vente d'un logement construit avant le 1er janvier 1949",
                    "Location d'un bien construit avant 1949",
                    "Évaluation du risque sanitaire pour les occupants"),
            "1 à 3 heures selon la superficie et le nombre de pièces",
            "1 an pour la vente (si plomb détecté), 6 ans pour la location (si plomb détecté). Illimitée si absence de plomb.",
            List.of("Titre de propriété", "Date de construction du bâtiment", "Accès à toutes les pièces du logement"),
            null, null,
            List.of(
                faq("Le CREP est-il obligatoire pour tous les logements ?", "Non, le CREP est obligatoire uniquement pour les logements dont la date de construction est antérieure au 1er janvier 1949."),
                faq("Que faire si du plomb est détecté ?", "Si la concentration en plomb dépasse le seuil réglementaire, des travaux de confinement ou de retrait peuvent être nécessaires. Le rapport précise les zones concernées et les recommandations.")));

        order = saveDiag(order, "termites", "Termites", "vente",
            "Le diagnostic termites recherche la présence d'insectes xylophages (termites et autres) pouvant dégrader les structures en bois d'un bâtiment.",
            "L'état relatif à la présence de termites (communément appelé \"diagnostic termites\") est obligatoire dans les zones définies par arrêté préfectoral comme étant infestées ou susceptibles de l'être. Les termites peuvent causer des dégâts structurels importants en s'attaquant aux boiseries, parquets et charpentes.",
            List.of("Vente d'un bien situé dans une zone à risque termites",
                    "Acquisition d'un bien ancien avec des structures bois",
                    "Vérification de l'état sanitaire des boiseries"),
            "1 à 2 heures", "6 mois",
            List.of("Titre de propriété", "Accès à toutes les pièces, caves et combles", "Plans si disponibles"),
            "/images/diagnostics/termites.jpeg", "Inspection de charpente — recherche de termites et insectes xylophages",
            List.of(
                faq("Le diagnostic termites est-il obligatoire partout ?", "Non, il est obligatoire uniquement dans les communes situées dans des zones délimitées par arrêté préfectoral. Votre diagnostiqueur vérifiera si votre commune est concernée."),
                faq("Quelle est la durée de validité du diagnostic termites ?", "Le diagnostic termites est valable 6 mois seulement, en raison de l'évolution rapide possible des infestations.")));

        order = saveDiag(order, "gaz", "Gaz", "vente",
            "Le diagnostic gaz évalue l'état des installations intérieures de gaz pour prévenir les risques d'accidents (fuites, intoxications).",
            "Le diagnostic de l'installation intérieure de gaz porte sur les tuyauteries fixes, les appareils de chauffage et de production d'eau chaude alimentés en gaz, ainsi que leurs accessoires. Il permet de détecter les anomalies susceptibles de présenter des risques pour la sécurité des occupants.",
            List.of("Vente d'un logement dont l'installation de gaz a plus de 15 ans",
                    "Location d'un bien avec installation de gaz de plus de 15 ans",
                    "Vérification préventive de la sécurité de l'installation"),
            "1 à 2 heures", "3 ans pour la vente, 6 ans pour la location",
            List.of("Accès à l'installation de gaz (compteur, chaudière, appareils)",
                    "Contrat de maintenance de la chaudière si disponible",
                    "Date d'installation du gaz si connue"),
            null, null,
            List.of(
                faq("Mon installation de gaz est récente, ai-je besoin du diagnostic ?", "Le diagnostic gaz est obligatoire pour les installations ayant plus de 15 ans. Si votre installation est plus récente, vous devrez fournir l'attestation de conformité délivrée lors de l'installation."),
                faq("Que se passe-t-il en cas d'anomalie grave ?", "En cas d'anomalie présentant un danger immédiat, le diagnostiqueur est tenu d'informer immédiatement le propriétaire. Dans les cas les plus graves, il peut être nécessaire d'interrompre l'alimentation en gaz.")));

        order = saveDiag(order, "electricite", "Électricité", "vente",
            "Le diagnostic électricité vérifie la conformité et la sécurité des installations électriques intérieures d'un logement.",
            "Le diagnostic de l'état de l'installation intérieure d'électricité évalue la sécurité des personnes face aux risques électriques. Il porte sur le tableau de répartition, les circuits, les prises de courant, la mise à la terre et les dispositifs de protection.",
            List.of("Vente d'un logement dont l'installation électrique a plus de 15 ans",
                    "Location d'un bien avec installation électrique de plus de 15 ans",
                    "Vérification de la sécurité électrique du logement"),
            "1 à 3 heures selon la superficie", "3 ans pour la vente, 6 ans pour la location",
            List.of("Accès au tableau électrique et à l'ensemble des circuits",
                    "Date de la dernière mise aux normes si connue",
                    "Plans électriques si disponibles"),
            null, null,
            List.of(
                faq("Une installation récente nécessite-t-elle un diagnostic ?", "Si l'installation a moins de 15 ans et qu'une attestation de conformité (Consuel) a été délivrée, elle peut tenir lieu de diagnostic. Dans les autres cas, un diagnostic est obligatoire."),
                faq("Le diagnostic électricité identifie-t-il toutes les anomalies ?", "Le diagnostic est un contrôle visuel et fonctionnel. Il identifie les anomalies apparentes et les points de non-conformité majeurs, mais ne remplace pas une vérification complète par un électricien.")));

        order = saveDiag(order, "loi-carrez", "Loi Carrez", "vente",
            "La loi Carrez mesure la surface privative d'un lot en copropriété à vendre, garantissant une information exacte à l'acquéreur.",
            "Le mesurage loi Carrez est obligatoire pour la vente de tout lot de copropriété (appartement, local commercial…) d'une surface supérieure à 8 m². La surface privative est calculée selon des règles précises : sont déduites les surfaces dont la hauteur sous plafond est inférieure à 1,80 m, les murs, cloisons, marches, cages d'escalier, embrasures.",
            List.of("Vente d'un appartement en copropriété",
                    "Vente d'un local commercial en copropriété",
                    "Vérification de la superficie mentionnée dans un acte de vente"),
            "30 minutes à 1 heure",
            "Illimitée si aucun travaux modifiant la surface n'ont été réalisés",
            List.of("Titre de propriété ou règlement de copropriété", "Accès à toutes les pièces du lot"),
            null, null,
            List.of(
                faq("La loi Carrez s'applique-t-elle aux maisons individuelles ?", "Non, la loi Carrez ne s'applique qu'aux lots de copropriété. Pour les maisons individuelles, aucune obligation légale de mesurage n'existe pour la vente, bien que certains diagnostiqueurs proposent ce service."),
                faq("Que se passe-t-il si la surface mesurée est inférieure à celle indiquée ?", "Si la surface réelle est inférieure de plus de 5 % à la surface mentionnée dans l'acte de vente, l'acquéreur peut demander une réduction proportionnelle du prix dans l'année suivant la signature.")));

        order = saveDiag(order, "loi-boutin", "Loi Boutin", "location",
            "La loi Boutin mesure la surface habitable d'un logement mis en location, pour informer le locataire sur la superficie réelle.",
            "Le mesurage loi Boutin (ou surface habitable) est obligatoire pour la mise en location d'un logement vide à usage de résidence principale. La surface habitable est la surface de plancher construite, après déduction des surfaces occupées par les murs, cloisons, marches, cages d'escalier, gaines et embrasures de portes et fenêtres.",
            List.of("Location vide d'un logement à usage de résidence principale",
                    "Vérification de la surface mentionnée dans un bail",
                    "Renouvellement de bail avec mise à jour des informations"),
            "30 minutes à 1 heure",
            "Illimitée si aucun travaux modifiant la surface n'ont été réalisés",
            List.of("Accès à toutes les pièces du logement"),
            null, null,
            List.of(
                faq("La loi Boutin est-elle différente de la loi Carrez ?", "Oui, même si les deux mesurent une superficie, elles s'appliquent dans des contextes différents. La loi Carrez concerne la vente en copropriété, la loi Boutin concerne la location de logements à usage de résidence principale."),
                faq("Que se passe-t-il si la surface est erronée dans le bail ?", "Si la surface réelle est inférieure de plus de 5 % à la surface mentionnée dans le bail, le locataire peut demander une réduction proportionnelle du loyer dans le mois suivant la signature.")));

        order = saveDiag(order, "erp", "ERP", "vente",
            "L'État des Risques et Pollutions informe l'acquéreur ou locataire sur les risques naturels, miniers, technologiques et de pollution des sols.",
            "L'État des Risques et Pollutions (ERP) est un document qui informe l'acquéreur ou le locataire des risques et pollutions auxquels est exposé un bien immobilier. Il regroupe les informations relatives aux risques naturels (inondations, mouvements de terrain), technologiques, miniers et aux pollutions des sols.",
            List.of("Vente de tout bien immobilier situé dans une zone couverte par un plan de prévention des risques",
                    "Location d'un bien immobilier en zone à risque",
                    "Information sur l'exposition aux risques avant tout achat"),
            "30 minutes", "6 mois",
            List.of("Adresse exacte du bien", "Référence cadastrale si possible"),
            null, null,
            List.of(
                faq("L'ERP est-il obligatoire pour toutes les ventes ?", "L'ERP est obligatoire pour les ventes et locations de biens situés dans des zones couvertes par un plan de prévention des risques ou dans des zones de sismicité définies par l'État. La liste des communes concernées est consultable en préfecture."),
                faq("Que contient l'ERP ?", "L'ERP indique si le bien est situé dans une zone de risque (inondation, séisme, mouvement de terrain, risque industriel…), s'il est concerné par un plan de prévention et s'il a fait l'objet d'une indemnisation pour catastrophe naturelle.")));

        order = saveDiag(order, "ensa", "ENSA", "vente",
            "L'État des Nuisances Sonores Aériennes informe sur l'exposition du bien aux nuisances sonores liées au trafic aérien.",
            "L'État des Nuisances Sonores Aériennes (ENSA) est obligatoire pour les biens situés dans les zones de bruit définies par un Plan d'Exposition au Bruit (PEB). Il informe l'acquéreur ou le locataire de l'exposition potentielle aux nuisances sonores liées à un aéroport ou un aérodrome à proximité.",
            List.of("Vente ou location d'un bien situé dans le périmètre d'un plan d'exposition au bruit",
                    "Information de l'acquéreur sur les nuisances sonores aériennes"),
            "15 à 30 minutes", "6 mois",
            List.of("Adresse exacte du bien"),
            null, null,
            List.of(faq("Comment savoir si mon bien est concerné par l'ENSA ?", "Votre diagnostiqueur vérifiera si votre commune est couverte par un Plan d'Exposition au Bruit (PEB) lié à un aéroport ou aérodrome. Cette information est disponible auprès de la préfecture ou en mairie.")));

        order = saveDiag(order, "amiante-avant-travaux", "Amiante avant travaux", "travaux",
            "Le repérage amiante avant travaux identifie tous les matériaux susceptibles de contenir de l'amiante avant d'engager des travaux.",
            "Le repérage amiante avant travaux (ou démolition) est une mission de diagnostic approfondie visant à identifier tous les matériaux et produits contenant de l'amiante susceptibles d'être impactés par des travaux. Ce repérage est plus exhaustif que le diagnostic amiante classique et est obligatoire avant toute intervention sur un bâtiment construit avant 1997.",
            List.of("Travaux de rénovation ou réhabilitation d'un bâtiment antérieur à 1997",
                    "Démolition partielle ou totale d'un ouvrage",
                    "Travaux de second œuvre (cloisons, faux plafonds, revêtements de sol)",
                    "Protection des travailleurs et des occupants pendant les travaux"),
            "2 à 4 heures selon l'étendue des travaux", "Valable pour le chantier concerné uniquement",
            List.of("Description précise des travaux envisagés", "Plans du bâtiment si disponibles",
                    "Date de construction", "Accès aux zones concernées par les travaux"),
            null, null,
            List.of(
                faq("En quoi diffère-t-il du diagnostic amiante classique ?", "Le repérage avant travaux est plus approfondi : il explore tous les matériaux susceptibles d'être touchés par les travaux, y compris les zones normalement inaccessibles. L'objectif est de protéger les travailleurs qui interviendront sur le chantier."),
                faq("Est-il obligatoire pour de petits travaux ?", "Oui, pour tout bâtiment antérieur à 1997, un repérage amiante est obligatoire avant travaux, quelle que soit l'ampleur de ceux-ci, dès lors que des matériaux contenant potentiellement de l'amiante peuvent être impactés.")));

        order = saveDiag(order, "audit-energetique", "Audit énergétique", "energie",
            "L'audit énergétique fournit une analyse approfondie de la performance énergétique d'un logement et propose des scénarios de travaux de rénovation.",
            "L'audit énergétique réglementaire est obligatoire depuis 2023 pour la vente des logements classés F ou G (et progressivement E). Il va au-delà du DPE en proposant plusieurs scénarios de travaux de rénovation, leur coût estimatif et les gains énergétiques attendus. Il est réalisé par un professionnel qualifié.",
            List.of("Vente d'un logement classé F ou G (passoire thermique)",
                    "Évaluation de travaux de rénovation énergétique globale",
                    "Accès à certaines aides financières (MaPrimeRénov')",
                    "Planification d'un projet de rénovation énergétique ambitieux"),
            "2 à 4 heures sur place, plus temps de rédaction du rapport", "5 ans",
            List.of("Factures d'énergie des 2 à 3 dernières années",
                    "Plans du logement si disponibles",
                    "Nature et épaisseur des isolants si connus",
                    "Date de construction et historique des travaux"),
            null, null,
            List.of(
                faq("Quelle est la différence entre un DPE et un audit énergétique ?", "Le DPE évalue la performance énergétique actuelle et attribue une note. L'audit énergétique va plus loin : il analyse les causes de la mauvaise performance et propose des scénarios concrets de travaux avec leurs coûts estimatifs et les gains attendus."),
                faq("L'audit énergétique donne-t-il accès à des aides ?", "Oui, l'audit énergétique réglementaire est un prérequis pour accéder à certaines aides à la rénovation énergétique globale. Votre diagnostiqueur ou un conseiller France Rénov' peut vous renseigner sur les dispositifs disponibles.")));

        order = saveDiag(order, "assainissement-collectif", "Assainissement collectif", "technique",
            "Ce diagnostic vérifie le raccordement du bien au réseau public d'assainissement collectif et l'état de l'installation intérieure.",
            "Le diagnostic d'assainissement collectif vérifie que le bien est correctement raccordé au réseau public de collecte des eaux usées. Il examine les branchements, canalisations et regards de l'installation privative depuis le bien jusqu'au réseau public.",
            List.of("Vente d'un bien raccordé au réseau public d'assainissement",
                    "Vérification de la conformité du raccordement",
                    "Travaux de réhabilitation ou de raccordement"),
            "1 à 2 heures", "3 ans",
            List.of("Titre de propriété", "Accès aux regards et canalisations", "Plans de l'installation si disponibles"),
            null, null,
            List.of(faq("Ce diagnostic est-il obligatoire pour la vente ?", "Dans certaines communes, le contrôle de l'assainissement collectif est obligatoire lors de la vente. Renseignez-vous auprès de votre collectivité locale ou de votre diagnostiqueur.")));

        order = saveDiag(order, "assainissement-non-collectif", "Assainissement non collectif", "technique",
            "Ce diagnostic évalue l'état et la conformité d'une installation d'assainissement autonome (fosse septique, filtre à sable…).",
            "Le diagnostic d'assainissement non collectif (ANC) est obligatoire lors de la vente d'un bien équipé d'une installation d'assainissement autonome. Il vérifie le bon fonctionnement de l'installation et son adéquation avec les caractéristiques du terrain et du logement.",
            List.of("Vente d'un bien non raccordé au réseau public d'assainissement",
                    "Maisons individuelles avec fosse septique, micro-station ou filtre à sable",
                    "Mise en conformité de l'installation avant vente"),
            "1 à 2 heures", "3 ans",
            List.of("Titre de propriété", "Accès à l'installation (fosse, filtre, bac…)",
                    "Date d'installation et marque si connues", "Contrat de vidange si disponible"),
            null, null,
            List.of(
                faq("Qui réalise le diagnostic d'assainissement non collectif ?", "Ce diagnostic est réalisé par le SPANC (Service Public d'Assainissement Non Collectif) de la commune, ou peut être effectué par un diagnostiqueur agréé. Votre diagnostiqueur vous orientera selon votre situation."),
                faq("Que se passe-t-il si l'installation est non conforme ?", "L'acquéreur doit être informé de la non-conformité. Il dispose d'un délai d'un an après la vente pour réaliser les travaux de mise en conformité.")));

        order = saveDiag(order, "dta", "DTA", "travaux",
            "Le Dossier Technique Amiante centralise les informations sur la présence d'amiante dans les parties communes des immeubles d'habitation collectifs.",
            "Le Dossier Technique Amiante (DTA) est obligatoire pour les immeubles de grande hauteur (IGH) et les immeubles d'habitation collectifs dont le permis de construire est antérieur au 1er juillet 1997. Il centralise les résultats des repérages amiante dans les parties communes et doit être tenu à disposition des occupants et des intervenants.",
            List.of("Gestion des parties communes d'un immeuble collectif antérieur à 1997",
                    "Protection des travailleurs et des occupants",
                    "Obligation du propriétaire ou du syndic de copropriété",
                    "Avant tout travaux en parties communes"),
            "Variable selon la taille de l'immeuble",
            "Mise à jour périodique requise selon les résultats",
            List.of("Accès à toutes les parties communes", "Plans de l'immeuble si disponibles", "Anciens rapports de repérage si existants"),
            null, null,
            List.of(faq("Qui est responsable du DTA dans une copropriété ?", "Dans une copropriété, c'est le syndic qui est responsable de la constitution et de la mise à jour du DTA pour les parties communes. Chaque propriétaire est responsable du diagnostic dans ses parties privatives.")));

        order = saveDiag(order, "dtg", "DTG", "technique",
            "Le Diagnostic Technique Global évalue l'état général d'un immeuble en copropriété pour aider les copropriétaires à planifier les travaux.",
            "Le Diagnostic Technique Global (DTG) est une analyse complète de l'état d'un immeuble en copropriété. Il examine la structure, les équipements communs, la performance énergétique globale et permet d'établir un programme pluriannuel de travaux. Il est obligatoire dans certains cas (mises en demeure, copropriétés fragiles).",
            List.of("Évaluation de l'état général d'un immeuble en copropriété",
                    "Planification des travaux à court, moyen et long terme",
                    "Information des copropriétaires avant assemblée générale",
                    "Obligation légale dans certains contextes réglementaires"),
            "Variable selon la taille de l'immeuble (plusieurs jours pour les grands ensembles)", "10 ans",
            List.of("Accès à toutes les parties communes", "Derniers procès-verbaux d'assemblée générale",
                    "Derniers appels de charges", "Plans de l'immeuble"),
            null, null,
            List.of(faq("Le DTG est-il obligatoire pour toutes les copropriétés ?", "Le DTG est obligatoire dans certains cas précis : copropriétés sous procédure d'administration provisoire ou en état de carence, immeubles mis en demeure. D'autres copropriétés peuvent le réaliser volontairement.")));

        order = saveDiag(order, "pppt", "PPPT / DPP", "technique",
            "Le Plan Pluriannuel de Travaux (ou Diagnostic de Performance Partagé) planifie les travaux nécessaires dans une copropriété sur 10 ans.",
            "Le Plan Pluriannuel de Travaux (PPPT), aussi appelé Diagnostic de Performance Partagé (DPP), est obligatoire depuis 2023 pour les copropriétés de plus de 15 ans. Il s'appuie sur un diagnostic technique et propose un programme de travaux sur 10 ans pour maintenir l'immeuble en bon état et améliorer sa performance énergétique.",
            List.of("Obligation légale pour les copropriétés de plus de 15 ans",
                    "Planification des dépenses de travaux sur 10 ans",
                    "Anticipation des besoins de rénovation énergétique",
                    "Information des copropriétaires et futurs acquéreurs"),
            "Variable selon la taille de la copropriété", "10 ans",
            List.of("Accès à toutes les parties communes", "Carnet d'entretien de l'immeuble",
                    "DTG si déjà réalisé", "Derniers rapports de contrôle des équipements"),
            null, null,
            List.of(faq("PPPT et DTG sont-ils la même chose ?", "Non, bien qu'ils soient complémentaires. Le DTG est un état des lieux de l'immeuble. Le PPPT/DPP est un programme de travaux planifié sur 10 ans. Le DTG peut servir de base à l'établissement du PPPT.")));

        order = saveDiag(order, "etat-des-lieux", "État des lieux", "location",
            "L'état des lieux décrit précisément l'état du logement et de ses équipements à l'entrée et à la sortie du locataire.",
            "L'état des lieux est un document qui décrit de manière précise et contradictoire l'état d'un logement et de ses équipements, réalisé à l'entrée et à la sortie du locataire. Il permet de distinguer les dégradations imputables au locataire de l'usure normale et de l'état préexistant à l'entrée.",
            List.of("Entrée dans un logement en location", "Sortie d'un locataire d'un logement",
                    "Établissement d'un document opposable en cas de litige",
                    "Réalisation par un tiers impartial pour sécuriser les deux parties"),
            "1 à 2 heures selon la superficie et le nombre de pièces",
            "Document unique valable pour la durée du bail",
            List.of("Bail de location signé", "Pièces d'identité du propriétaire et du locataire",
                    "Inventaire du mobilier si meublé", "Relevés de compteurs (eau, gaz, électricité)"),
            null, null,
            List.of(
                faq("Est-il obligatoire de faire réaliser l'état des lieux par un professionnel ?", "Non, les parties peuvent réaliser l'état des lieux elles-mêmes. Faire appel à un professionnel apporte néanmoins une garantie d'impartialité et de rigueur, utile en cas de litige ultérieur."),
                faq("Que se passe-t-il si l'état des lieux de sortie révèle des dégradations ?", "Les dégradations constatées à la sortie et absentes de l'état des lieux d'entrée peuvent faire l'objet d'une retenue sur le dépôt de garantie. Les pièces justificatives (devis, factures) doivent être fournies.")));

        order = saveDiag(order, "infiltrometrie", "Infiltrométrie", "energie",
            "L'infiltrométrie mesure l'étanchéité à l'air d'un bâtiment (test de la porte soufflante) pour évaluer ses déperditions thermiques.",
            "L'infiltrométrie, aussi appelée test BlowerDoor ou mesure de perméabilité à l'air, permet de quantifier les infiltrations d'air parasites dans un bâtiment. Elle est réalisée à l'aide d'une porte soufflante qui met le bâtiment en dépression pour mesurer son débit de fuite. Ce test est notamment requis pour les constructions BBC/RT2012/RE2020.",
            List.of("Vérification de la conformité d'une construction neuve (RT2012, RE2020)",
                    "Diagnostic avant rénovation pour identifier les défauts d'étanchéité",
                    "Évaluation des performances énergétiques d'un bâtiment",
                    "Prerequis pour certaines aides à la rénovation"),
            "2 à 4 heures", null,
            List.of("Plans du bâtiment", "Accès à l'ensemble du bâtiment", "Nature des matériaux d'isolation si connue"),
            null, null,
            List.of(faq("En quoi l'infiltrométrie est-elle utile pour une rénovation ?", "En identifiant les zones de fuite d'air, l'infiltrométrie permet de cibler les travaux d'étanchéité. Une mauvaise étanchéité à l'air peut représenter une part significative des déperditions thermiques d'un logement.")));

        order = saveDiag(order, "imagerie-thermique", "Imagerie thermique", "energie",
            "L'imagerie thermique (thermographie) utilise une caméra infrarouge pour détecter les ponts thermiques, défauts d'isolation et infiltrations d'humidité.",
            "La thermographie infrarouge est une technique de diagnostic non destructif qui permet de visualiser les variations de température en surface d'un bâtiment. Elle révèle les ponts thermiques, les défauts d'isolation, les infiltrations d'eau et les défauts d'étanchéité à l'air, permettant ainsi de cibler les travaux de rénovation.",
            List.of("Identification des ponts thermiques et défauts d'isolation",
                    "Détection d'infiltrations d'eau ou d'humidité",
                    "Vérification de la qualité d'une rénovation thermique",
                    "Diagnostic avant travaux d'amélioration énergétique"),
            "1 à 3 heures selon la superficie (réalisable uniquement par temps froid)", null,
            List.of("Accès à l'ensemble des pièces", "Plans du bâtiment si disponibles"),
            null, null,
            List.of(faq("À quelle période réaliser une thermographie ?", "La thermographie est fiable uniquement lorsqu'il existe un écart de température suffisant entre l'intérieur et l'extérieur (au moins 10°C). Elle est donc idéalement réalisée en période froide (automne, hiver).")));

        order = saveDiag(order, "dpe-tertiaire", "DPE tertiaire", "energie",
            "Le DPE tertiaire évalue la performance énergétique des locaux à usage non résidentiel (bureaux, commerces, entrepôts…).",
            "Le Diagnostic de Performance Énergétique tertiaire s'applique aux bâtiments ou parties de bâtiments à usage autre que l'habitation : bureaux, commerces, hôtels, établissements de santé, etc. Il utilise une méthode de calcul adaptée aux spécificités des bâtiments non résidentiels et attribue une classe énergétique de A à G.",
            List.of("Vente ou location de locaux commerciaux, bureaux ou entrepôts",
                    "Vente ou location d'un bâtiment mixte (habitation + commerce)",
                    "Conformité réglementaire pour le secteur tertiaire"),
            "2 à 4 heures selon la superficie", "10 ans",
            List.of("Factures d'énergie des 2 à 3 dernières années", "Plans des locaux",
                    "Nature des équipements de chauffage, climatisation et ventilation",
                    "Horaires et conditions d'utilisation des locaux"),
            null, null,
            List.of(faq("En quoi le DPE tertiaire diffère-t-il du DPE résidentiel ?", "Le DPE tertiaire utilise une méthode de calcul différente, tenant compte des usages spécifiques des bâtiments non résidentiels (éclairage, climatisation, usage intensif…). Il est réalisé par un diagnostiqueur ayant une qualification spécifique.")));

        saveDiag(order, "expertise-technique", "Expertise technique", "technique",
            "L'expertise technique du bâtiment évalue l'état structurel et technique d'un bien immobilier, notamment avant acquisition ou en cas de sinistre.",
            "L'expertise technique du bâtiment est une mission d'évaluation approfondie de l'état d'un bien immobilier, réalisée par un expert qualifié. Elle porte sur la structure (fondations, charpente, murs porteurs), les équipements et les éventuelles pathologies du bâtiment (fissures, humidité, affaissements…).",
            List.of("Acquisition d'un bien immobilier ancien (due diligence technique)",
                    "Évaluation après sinistre (inondation, incendie, mouvement de terrain)",
                    "Contestation ou expertise amiable entre parties",
                    "Évaluation avant travaux de rénovation lourde"),
            "2 à 6 heures selon la complexité", null,
            List.of("Titre de propriété", "Plans du bâtiment si disponibles",
                    "Historique des travaux et des sinistres",
                    "Rapports d'expertise antérieurs si disponibles"),
            null, null,
            List.of(
                faq("En quoi l'expertise technique diffère-t-elle des diagnostics réglementaires ?", "Les diagnostics réglementaires vérifient des points précis définis par la loi (plomb, amiante, énergie…). L'expertise technique est une mission plus globale qui évalue l'état général du bien, ses pathologies et sa valeur. Elle est généralement requise à la demande du propriétaire ou d'un assureur."),
                faq("Est-ce obligatoire pour acheter un bien ?", "L'expertise technique n'est pas obligatoire légalement, mais elle est fortement recommandée avant l'acquisition d'un bien ancien. Elle permet d'anticiper des travaux importants et de négocier en connaissance de cause.")));

        log.info("ContentSeed: {} diagnostics seedés.", diagRepo.countByIsActiveTrue());
    }

    private int saveDiag(int order, String slug, String name, String category,
                          String shortDesc, String fullDesc,
                          List<String> useCases, String duration, String validity,
                          List<String> requiredDocs,
                          String illustrationPath, String illustrationAlt,
                          List<ContentDiagnosticFaq> faqs) {
        ContentDiagnostic d = new ContentDiagnostic();
        d.setSlug(slug);
        d.setName(name);
        d.setCategory(category);
        d.setShortDescription(shortDesc);
        d.setFullDescription(fullDesc);
        d.setUseCases(useCases);
        d.setDuration(duration);
        d.setValidity(validity);
        d.setRequiredDocuments(requiredDocs);
        d.setIllustrationPath(illustrationPath);
        d.setIllustrationAlt(illustrationAlt);
        d.setDisplayOrder(order);
        for (ContentDiagnosticFaq f : faqs) f.setDiagnostic(d);
        d.setFaqs(faqs);
        diagRepo.save(d);
        return order + 1;
    }

    private static ContentDiagnosticFaq faq(String q, String a) {
        ContentDiagnosticFaq f = new ContentDiagnosticFaq();
        f.setQuestion(q);
        f.setAnswer(a);
        return f;
    }

    // ─────────────────────────────────────────────────────────────
    // Interventions
    // ─────────────────────────────────────────────────────────────

    @Transactional
    public void seedInterventions() {
        log.info("ContentSeed: seed des interventions éditoriaux…");

        saveIntervention(0, "vente", "01", "Avant vente",
            "Vendre un bien.",
            "Constitution du Dossier de Diagnostics Techniques (DDT).",
            "Le DDT regroupe les diagnostics obligatoires à remettre à l'acquéreur au plus tard à la signature du compromis. Sa composition dépend de la nature du bien, de son année de construction, de son installation énergétique et de sa commune.",
            List.of("dpe", "amiante", "plomb", "electricite", "gaz", "termites", "erp", "loi-carrez"),
            List.of(
                Map.of("num", "01", "titre", "Qualification du bien", "desc", "Type, surface, année, équipements, commune — pour déterminer les diagnostics applicables."),
                Map.of("num", "02", "titre", "Devis détaillé", "desc", "Proposition poste par poste, sans frais cachés, adaptée à votre bien."),
                Map.of("num", "03", "titre", "Intervention", "desc", "Un diagnostiqueur certifié réalise l'ensemble des diagnostics en une seule visite lorsque cela est possible."),
                Map.of("num", "04", "titre", "Remise du DDT", "desc", "Dossier consolidé, lisible et prêt à être transmis au notaire ou à l'agence.")),
            List.of("Titre de propriété", "Surface habitable (si connue)",
                    "Année de construction / permis de construire",
                    "Factures d'énergie récentes (optionnel)", "Plans du logement (si disponibles)",
                    "Anciens rapports de diagnostic (si existants)"),
            "Pour une copropriété, le mesurage Loi Carrez est obligatoire. L'ERP, le DPE et l'état des installations gaz/électricité (> 15 ans) sont systématiques.");

        saveIntervention(1, "location", "02", "Avant location",
            "Mettre en location.",
            "DDT locatif adapté à la nature et à la date du bail.",
            "La mise en location d'un bien à usage d'habitation impose un dossier simplifié mais rigoureux. Le DPE est opposable ; la classe énergie figure obligatoirement dans l'annonce. D'autres diagnostics peuvent s'ajouter selon la commune, l'âge du bien et l'installation.",
            List.of("dpe", "plomb", "electricite", "gaz", "erp", "loi-boutin"),
            List.of(
                Map.of("num", "01", "titre", "Qualification du bail", "desc", "Nature du bien, date du bail, commune, équipements à contrôler."),
                Map.of("num", "02", "titre", "Devis", "desc", "Proposition claire, adaptée à la mise en location."),
                Map.of("num", "03", "titre", "Intervention", "desc", "Réalisation des diagnostics locatifs en une seule visite."),
                Map.of("num", "04", "titre", "Remise des rapports", "desc", "Documents prêts à être annexés au bail et à la publication de l'annonce.")),
            List.of("Titre de propriété ou mandat de gestion", "Surface habitable (loi Boutin)",
                    "Année de construction", "Copie du précédent DPE si existant",
                    "Caractéristiques des équipements de chauffage"),
            "Les logements classés G au DPE ne peuvent plus être loués à de nouveaux locataires depuis le 1er janvier 2025. Une étape d'audit énergétique peut être pertinente.");

        saveIntervention(2, "travaux", "03", "Avant travaux",
            "Préparer un chantier.",
            "Repérages amiante et plomb avant démolition ou rénovation.",
            "Avant tout projet de rénovation lourde ou de démolition sur un bâti ancien, un repérage préalable des matériaux à risque est obligatoire. Il protège les artisans, les occupants et vous permet de sécuriser votre chantier.",
            List.of("amiante-avant-travaux", "plomb", "amiante"),
            List.of(
                Map.of("num", "01", "titre", "Cadrage du chantier", "desc", "Nature des travaux, zones concernées, contraintes de calendrier."),
                Map.of("num", "02", "titre", "Repérage sur site", "desc", "Prélèvements, inspections et identification des matériaux à risque."),
                Map.of("num", "03", "titre", "Analyse laboratoire", "desc", "Les échantillons sont confiés à un laboratoire accrédité COFRAC."),
                Map.of("num", "04", "titre", "Rapport & recommandations", "desc", "Document remis à l'entreprise de travaux avec préconisations.")),
            List.of("Permis de construire / déclaration préalable", "Plans du bien",
                    "Nature précise des travaux envisagés",
                    "Anciens rapports amiante / plomb (si existants)"),
            "Le repérage amiante avant travaux (RAT) est à distinguer du diagnostic amiante avant vente : son périmètre est plus large et comprend des matériaux non visibles.");

        saveIntervention(3, "professionnels", "04", "Professionnels",
            "Services aux professionnels.",
            "Agences, syndics, gestionnaires et entreprises de travaux.",
            "Quality'Diag accompagne les professionnels de l'immobilier et du bâtiment dans la durée. Nous mettons en place un cadre partagé : interlocuteur unique, planification récurrente, délais maîtrisés, facturation centralisée.",
            List.of("dpe", "audit-energetique", "amiante", "plomb", "electricite", "gaz", "erp", "loi-carrez", "loi-boutin", "amiante-avant-travaux"),
            List.of(
                Map.of("num", "01", "titre", "Cadrage du partenariat", "desc", "Volumétrie, prestations récurrentes, interlocuteurs, exigences qualité."),
                Map.of("num", "02", "titre", "Mise en place", "desc", "Canal de demande dédié, grille tarifaire, délais garantis."),
                Map.of("num", "03", "titre", "Interventions récurrentes", "desc", "Planification, interventions rapides, rapports lisibles et uniformisés."),
                Map.of("num", "04", "titre", "Suivi", "desc", "Bilan régulier des interventions, ajustements et facturation centralisée.")),
            List.of("Mandat ou contrat de gestion", "Liste des biens et équipements",
                    "Volumétrie estimée", "Interlocuteur unique côté client"),
            "Pour un partenariat récurrent, nous proposons une mise à disposition dédiée et un point d'entrée unique côté cabinet.");

        log.info("ContentSeed: {} interventions seedées.", interventionRepo.countByIsActiveTrue());
    }

    private void saveIntervention(int order, String slug, String num, String name,
                                   String title, String subTitle, String intro,
                                   List<String> diagnosticSlugs,
                                   List<Map<String, String>> etapes,
                                   List<String> documents, String bonASavoir) {
        ContentIntervention i = new ContentIntervention();
        i.setSlug(slug);
        i.setNum(num);
        i.setName(name);
        i.setTitle(title);
        i.setSubTitle(subTitle);
        i.setIntro(intro);
        i.setDiagnosticSlugs(diagnosticSlugs);
        i.setEtapes(etapes);
        i.setDocuments(documents);
        i.setBonASavoir(bonASavoir);
        i.setDisplayOrder(order);
        interventionRepo.save(i);
    }

    // ─────────────────────────────────────────────────────────────
    // FAQs homepage
    // ─────────────────────────────────────────────────────────────

    @Transactional
    public void seedFaqs() {
        log.info("ContentSeed: seed des FAQs homepage…");
        int order = 0;
        for (String[] qa : new String[][]{
            {"Quels diagnostics sont obligatoires pour vendre ?",
             "Pour la vente d'un bien à usage d'habitation, le DDT peut comprendre selon les cas : DPE, amiante (avant juillet 1997), CREP (avant 1949), état des installations gaz et électricité (si > 15 ans), termites (si la commune est concernée), ERP et Loi Carrez. Le cabinet vérifie les diagnostics applicables à votre bien avant toute intervention."},
            {"Quelle est la durée de validité d'un DPE ?",
             "Un DPE est généralement valable dix ans. Des règles transitoires s'appliquent aux DPE antérieurs à la réforme de 2021. Si des travaux modifient la performance du logement, un nouveau DPE est recommandé."},
            {"Dans quels délais intervenez-vous ?",
             "Nos délais dépendent de la nature du bien et de la saisonnalité. Nous vous indiquons la première date disponible lors de la qualification de votre demande."},
            {"Comment obtenir un devis ?",
             "Le simulateur en ligne permet de décrire votre bien et votre projet en quelques minutes. Vous pouvez également appeler le cabinet au 01 60 43 48 29 ou passer par le formulaire de contact."},
            {"Quels secteurs géographiques couvrez-vous ?",
             "Quality'Diag intervient principalement en Seine-et-Marne et dans les communes limitrophes d'Île-de-France Est. Toute autre zone fait l'objet d'une étude préalable au cas par cas."},
        }) {
            Faq f = new Faq();
            f.setContext("homepage");
            f.setQuestion(qa[0]);
            f.setAnswer(qa[1]);
            f.setDisplayOrder(order++);
            faqRepo.save(f);
        }
        log.info("ContentSeed: {} FAQs seedées.", faqRepo.countByIsActiveTrue());
    }

    // ─────────────────────────────────────────────────────────────
    // Avis clients
    // ─────────────────────────────────────────────────────────────

    @Transactional
    public void seedReviews() {
        log.info("ContentSeed: seed des avis clients…");
        int order = 0;
        for (Object[] r : new Object[][]{
            {"Marie-Christine", "Bussy-Saint-Georges", (short) 5,
             "Intervention rapide et sérieuse pour notre vente. Le rapport DPE était clair et prêt pour le notaire en moins de 48 h. Je recommande.",
             "Google", LocalDate.of(2026, 10, 1)},
            {"Laurent", "Chessy", (short) 5,
             "Professionnel, ponctuel et pédagogue. Il a pris le temps d'expliquer les résultats du diagnostic amiante. Dossier complet et bien présenté.",
             "Google", LocalDate.of(2026, 9, 1)},
            {"Sophie", "Serris", (short) 5,
             "Cabinet très réactif. J'avais un délai serré pour la signature chez le notaire, ils ont réussi à intervenir sous 24 h. Merci pour le professionnalisme.",
             "Google", LocalDate.of(2026, 8, 1)},
        }) {
            Review rev = new Review();
            rev.setAuthorName((String) r[0]);
            rev.setCity((String) r[1]);
            rev.setRating((short) r[2]);
            rev.setComment((String) r[3]);
            rev.setSource((String) r[4]);
            rev.setReviewDate((LocalDate) r[5]);
            rev.setDisplayOrder(order++);
            reviewRepo.save(rev);
        }
        log.info("ContentSeed: {} avis seedés.", reviewRepo.countByIsActiveTrue());
    }
}
