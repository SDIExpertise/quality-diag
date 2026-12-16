export type Diagnostic = {
  slug: string
  name: string
  category: 'vente' | 'location' | 'travaux' | 'energie' | 'technique'
  shortDescription: string
  fullDescription: string
  useCases: string[]
  duration: string
  validity: string | null
  requiredDocuments: string[]
  faqs: { question: string; answer: string }[]
  illustration?: string
  illustrationAlt?: string
}

export const diagnostics: Diagnostic[] = [
  {
    slug: 'dpe',
    name: 'DPE',
    category: 'vente',
    shortDescription: 'Le Diagnostic de Performance Énergétique évalue la consommation d\'énergie et l\'impact climatique de votre logement.',
    fullDescription: 'Le Diagnostic de Performance Énergétique (DPE) est un document qui informe sur la quantité d\'énergie et de gaz à effet de serre consommée ou dégagée par un logement. Il attribue une note de A (très performant) à G (très énergivore) et est opposable juridiquement depuis 2021.',
    useCases: [
      'Vente d\'un logement ou d\'un local à usage d\'habitation',
      'Mise en location d\'un bien immobilier',
      'Publication d\'une annonce immobilière (mention de la classe énergie obligatoire)',
      'Évaluation de travaux de rénovation énergétique',
    ],
    duration: '1 à 2 heures selon la superficie',
    validity: '10 ans (sauf travaux modifiant la performance énergétique)',
    requiredDocuments: [
      'Titre de propriété ou bail',
      'Surface habitable (si connue)',
      'Factures d\'énergie récentes (optionnel mais utile)',
      'Plans du logement si disponibles',
    ],
    faqs: [
      {
        question: 'Le DPE est-il obligatoire pour vendre ?',
        answer: 'Oui, le DPE est obligatoire pour toute vente ou location d\'un bien immobilier à usage d\'habitation. Il doit être remis à l\'acquéreur ou au locataire avant la signature.',
      },
      {
        question: 'Quelle est la durée de validité du DPE ?',
        answer: 'Le DPE est valable 10 ans. Toutefois, si des travaux importants modifiant la performance énergétique ont été réalisés, il est conseillé d\'en faire réaliser un nouveau.',
      },
      {
        question: 'Que se passe-t-il si mon logement est classé G ?',
        answer: 'Les logements classés F et G sont considérés comme des "passoires thermiques". Des restrictions progressives à la location s\'appliquent. Un DPE G signifie également que des travaux de rénovation énergétique sont vivement recommandés.',
      },
    ],
  },
  {
    slug: 'amiante',
    name: 'Amiante',
    category: 'vente',
    shortDescription: 'Le diagnostic amiante identifie la présence de matériaux contenant de l\'amiante dans les constructions antérieures à 1997.',
    fullDescription: 'Le diagnostic amiante, ou état d\'amiante, recherche la présence de matériaux et produits contenant de l\'amiante dans les parties privatives d\'un immeuble bâti. L\'amiante est un matériau dangereux pour la santé dont l\'utilisation a été interdite en France depuis le 1er janvier 1997.',
    useCases: [
      'Vente d\'un bien immobilier dont le permis de construire est antérieur au 1er juillet 1997',
      'Vérification de l\'état sanitaire d\'un logement ancien',
      'Avant tout projet de rénovation ou démolition',
    ],
    duration: '1 à 2 heures',
    validity: 'Illimitée si aucune présence d\'amiante détectée (sinon, selon les préconisations du rapport)',
    requiredDocuments: [
      'Titre de propriété',
      'Date de construction du bâtiment',
      'Plans si disponibles',
      'Anciens rapports de diagnostic si existants',
    ],
    faqs: [
      {
        question: 'Mon bien est récent, ai-je besoin d\'un diagnostic amiante ?',
        answer: 'Si le permis de construire a été délivré après le 1er juillet 1997, le diagnostic amiante n\'est pas obligatoire pour la vente, car l\'amiante était déjà interdit dans la construction.',
      },
      {
        question: 'Que se passe-t-il si de l\'amiante est détecté ?',
        answer: 'En cas de détection d\'amiante, le rapport précise l\'état de conservation des matériaux et les préconisations : surveillance, confinement ou retrait. Des travaux peuvent être obligatoires si les matériaux sont dégradés.',
      },
      {
        question: 'Quelle est la durée de validité du diagnostic amiante ?',
        answer: 'Si aucun amiante n\'est détecté, le rapport est valable sans limite de durée. Si de l\'amiante est présent, une périodicité de contrôle est précisée dans le rapport.',
      },
    ],
  },
  {
    slug: 'plomb',
    name: 'Plomb (CREP)',
    category: 'vente',
    shortDescription: 'Le Constat de Risque d\'Exposition au Plomb (CREP) détecte la présence de plomb dans les peintures des logements anciens.',
    fullDescription: 'Le Constat de Risque d\'Exposition au Plomb (CREP) recherche la présence de plomb dans les revêtements (principalement les peintures) d\'un logement construit avant 1949. L\'exposition au plomb peut provoquer des maladies graves, notamment chez les jeunes enfants (saturnisme).',
    useCases: [
      'Vente d\'un logement construit avant le 1er janvier 1949',
      'Location d\'un bien construit avant 1949',
      'Évaluation du risque sanitaire pour les occupants',
    ],
    duration: '1 à 3 heures selon la superficie et le nombre de pièces',
    validity: '1 an pour la vente (si plomb détecté), 6 ans pour la location (si plomb détecté). Illimitée si absence de plomb.',
    requiredDocuments: [
      'Titre de propriété',
      'Date de construction du bâtiment',
      'Accès à toutes les pièces du logement',
    ],
    faqs: [
      {
        question: 'Le CREP est-il obligatoire pour tous les logements ?',
        answer: 'Non, le CREP est obligatoire uniquement pour les logements dont la date de construction est antérieure au 1er janvier 1949.',
      },
      {
        question: 'Que faire si du plomb est détecté ?',
        answer: 'Si la concentration en plomb dépasse le seuil réglementaire, des travaux de confinement ou de retrait peuvent être nécessaires. Le rapport précise les zones concernées et les recommandations.',
      },
    ],
  },
  {
    slug: 'termites',
    name: 'Termites',
    category: 'vente',
    illustration: '/images/diagnostics/termites.jpeg',
    illustrationAlt: 'Inspection de charpente — recherche de termites et insectes xylophages',
    shortDescription: 'Le diagnostic termites recherche la présence d\'insectes xylophages (termites et autres) pouvant dégrader les structures en bois d\'un bâtiment.',
    fullDescription: 'L\'état relatif à la présence de termites (communément appelé "diagnostic termites") est obligatoire dans les zones définies par arrêté préfectoral comme étant infestées ou susceptibles de l\'être. Les termites peuvent causer des dégâts structurels importants en s\'attaquant aux boiseries, parquets et charpentes.',
    useCases: [
      'Vente d\'un bien situé dans une zone à risque termites',
      'Acquisition d\'un bien ancien avec des structures bois',
      'Vérification de l\'état sanitaire des boiseries',
    ],
    duration: '1 à 2 heures',
    validity: '6 mois',
    requiredDocuments: [
      'Titre de propriété',
      'Accès à toutes les pièces, caves et combles',
      'Plans si disponibles',
    ],
    faqs: [
      {
        question: 'Le diagnostic termites est-il obligatoire partout ?',
        answer: 'Non, il est obligatoire uniquement dans les communes situées dans des zones délimitées par arrêté préfectoral. Votre diagnostiqueur vérifiera si votre commune est concernée.',
      },
      {
        question: 'Quelle est la durée de validité du diagnostic termites ?',
        answer: 'Le diagnostic termites est valable 6 mois seulement, en raison de l\'évolution rapide possible des infestations.',
      },
    ],
  },
  {
    slug: 'gaz',
    name: 'Gaz',
    category: 'vente',
    shortDescription: 'Le diagnostic gaz évalue l\'état des installations intérieures de gaz pour prévenir les risques d\'accidents (fuites, intoxications).',
    fullDescription: 'Le diagnostic de l\'installation intérieure de gaz porte sur les tuyauteries fixes, les appareils de chauffage et de production d\'eau chaude alimentés en gaz, ainsi que leurs accessoires. Il permet de détecter les anomalies susceptibles de présenter des risques pour la sécurité des occupants.',
    useCases: [
      'Vente d\'un logement dont l\'installation de gaz a plus de 15 ans',
      'Location d\'un bien avec installation de gaz de plus de 15 ans',
      'Vérification préventive de la sécurité de l\'installation',
    ],
    duration: '1 à 2 heures',
    validity: '3 ans pour la vente, 6 ans pour la location',
    requiredDocuments: [
      'Accès à l\'installation de gaz (compteur, chaudière, appareils)',
      'Contrat de maintenance de la chaudière si disponible',
      'Date d\'installation du gaz si connue',
    ],
    faqs: [
      {
        question: 'Mon installation de gaz est récente, ai-je besoin du diagnostic ?',
        answer: 'Le diagnostic gaz est obligatoire pour les installations ayant plus de 15 ans. Si votre installation est plus récente, vous devrez fournir l\'attestation de conformité délivrée lors de l\'installation.',
      },
      {
        question: 'Que se passe-t-il en cas d\'anomalie grave ?',
        answer: 'En cas d\'anomalie présentant un danger immédiat, le diagnostiqueur est tenu d\'informer immédiatement le propriétaire. Dans les cas les plus graves, il peut être nécessaire d\'interrompre l\'alimentation en gaz.',
      },
    ],
  },
  {
    slug: 'electricite',
    name: 'Électricité',
    category: 'vente',
    shortDescription: 'Le diagnostic électricité vérifie la conformité et la sécurité des installations électriques intérieures d\'un logement.',
    fullDescription: 'Le diagnostic de l\'état de l\'installation intérieure d\'électricité évalue la sécurité des personnes face aux risques électriques. Il porte sur le tableau de répartition, les circuits, les prises de courant, la mise à la terre et les dispositifs de protection.',
    useCases: [
      'Vente d\'un logement dont l\'installation électrique a plus de 15 ans',
      'Location d\'un bien avec installation électrique de plus de 15 ans',
      'Vérification de la sécurité électrique du logement',
    ],
    duration: '1 à 3 heures selon la superficie',
    validity: '3 ans pour la vente, 6 ans pour la location',
    requiredDocuments: [
      'Accès au tableau électrique et à l\'ensemble des circuits',
      'Date de la dernière mise aux normes si connue',
      'Plans électriques si disponibles',
    ],
    faqs: [
      {
        question: 'Une installation récente nécessite-t-elle un diagnostic ?',
        answer: 'Si l\'installation a moins de 15 ans et qu\'une attestation de conformité (Consuel) a été délivrée, elle peut tenir lieu de diagnostic. Dans les autres cas, un diagnostic est obligatoire.',
      },
      {
        question: 'Le diagnostic électricité identifie-t-il toutes les anomalies ?',
        answer: 'Le diagnostic est un contrôle visuel et fonctionnel. Il identifie les anomalies apparentes et les points de non-conformité majeurs, mais ne remplace pas une vérification complète par un électricien.',
      },
    ],
  },
  {
    slug: 'loi-carrez',
    name: 'Loi Carrez',
    category: 'vente',
    shortDescription: 'La loi Carrez mesure la surface privative d\'un lot en copropriété à vendre, garantissant une information exacte à l\'acquéreur.',
    fullDescription: 'Le mesurage loi Carrez est obligatoire pour la vente de tout lot de copropriété (appartement, local commercial…) d\'une surface supérieure à 8 m². La surface privative est calculée selon des règles précises : sont déduites les surfaces dont la hauteur sous plafond est inférieure à 1,80 m, les murs, cloisons, marches, cages d\'escalier, embrasures.',
    useCases: [
      'Vente d\'un appartement en copropriété',
      'Vente d\'un local commercial en copropriété',
      'Vérification de la superficie mentionnée dans un acte de vente',
    ],
    duration: '30 minutes à 1 heure',
    validity: 'Illimitée si aucun travaux modifiant la surface n\'ont été réalisés',
    requiredDocuments: [
      'Titre de propriété ou règlement de copropriété',
      'Accès à toutes les pièces du lot',
    ],
    faqs: [
      {
        question: 'La loi Carrez s\'applique-t-elle aux maisons individuelles ?',
        answer: 'Non, la loi Carrez ne s\'applique qu\'aux lots de copropriété. Pour les maisons individuelles, aucune obligation légale de mesurage n\'existe pour la vente, bien que certains diagnostiqueurs proposent ce service.',
      },
      {
        question: 'Que se passe-t-il si la surface mesurée est inférieure à celle indiquée ?',
        answer: 'Si la surface réelle est inférieure de plus de 5 % à la surface mentionnée dans l\'acte de vente, l\'acquéreur peut demander une réduction proportionnelle du prix dans l\'année suivant la signature.',
      },
    ],
  },
  {
    slug: 'loi-boutin',
    name: 'Loi Boutin',
    category: 'location',
    shortDescription: 'La loi Boutin mesure la surface habitable d\'un logement mis en location, pour informer le locataire sur la superficie réelle.',
    fullDescription: 'Le mesurage loi Boutin (ou surface habitable) est obligatoire pour la mise en location d\'un logement vide à usage de résidence principale. La surface habitable est la surface de plancher construite, après déduction des surfaces occupées par les murs, cloisons, marches, cages d\'escalier, gaines et embrasures de portes et fenêtres.',
    useCases: [
      'Location vide d\'un logement à usage de résidence principale',
      'Vérification de la surface mentionnée dans un bail',
      'Renouvellement de bail avec mise à jour des informations',
    ],
    duration: '30 minutes à 1 heure',
    validity: 'Illimitée si aucun travaux modifiant la surface n\'ont été réalisés',
    requiredDocuments: [
      'Accès à toutes les pièces du logement',
    ],
    faqs: [
      {
        question: 'La loi Boutin est-elle différente de la loi Carrez ?',
        answer: 'Oui, même si les deux mesurent une superficie, elles s\'appliquent dans des contextes différents. La loi Carrez concerne la vente en copropriété, la loi Boutin concerne la location de logements à usage de résidence principale.',
      },
      {
        question: 'Que se passe-t-il si la surface est erronée dans le bail ?',
        answer: 'Si la surface réelle est inférieure de plus de 5 % à la surface mentionnée dans le bail, le locataire peut demander une réduction proportionnelle du loyer dans le mois suivant la signature.',
      },
    ],
  },
  {
    slug: 'erp',
    name: 'ERP',
    category: 'vente',
    shortDescription: 'L\'État des Risques et Pollutions informe l\'acquéreur ou locataire sur les risques naturels, miniers, technologiques et de pollution des sols.',
    fullDescription: 'L\'État des Risques et Pollutions (ERP) est un document qui informe l\'acquéreur ou le locataire des risques et pollutions auxquels est exposé un bien immobilier. Il regroupe les informations relatives aux risques naturels (inondations, mouvements de terrain), technologiques, miniers et aux pollutions des sols.',
    useCases: [
      'Vente de tout bien immobilier situé dans une zone couverte par un plan de prévention des risques',
      'Location d\'un bien immobilier en zone à risque',
      'Information sur l\'exposition aux risques avant tout achat',
    ],
    duration: '30 minutes',
    validity: '6 mois',
    requiredDocuments: [
      'Adresse exacte du bien',
      'Référence cadastrale si possible',
    ],
    faqs: [
      {
        question: 'L\'ERP est-il obligatoire pour toutes les ventes ?',
        answer: 'L\'ERP est obligatoire pour les ventes et locations de biens situés dans des zones couvertes par un plan de prévention des risques ou dans des zones de sismicité définies par l\'État. La liste des communes concernées est consultable en préfecture.',
      },
      {
        question: 'Que contient l\'ERP ?',
        answer: 'L\'ERP indique si le bien est situé dans une zone de risque (inondation, séisme, mouvement de terrain, risque industriel…), s\'il est concerné par un plan de prévention et s\'il a fait l\'objet d\'une indemnisation pour catastrophe naturelle.',
      },
    ],
  },
  {
    slug: 'ensa',
    name: 'ENSA',
    category: 'vente',
    shortDescription: 'L\'État des Nuisances Sonores Aériennes informe sur l\'exposition du bien aux nuisances sonores liées au trafic aérien.',
    fullDescription: 'L\'État des Nuisances Sonores Aériennes (ENSA) est obligatoire pour les biens situés dans les zones de bruit définies par un Plan d\'Exposition au Bruit (PEB). Il informe l\'acquéreur ou le locataire de l\'exposition potentielle aux nuisances sonores liées à un aéroport ou un aérodrome à proximité.',
    useCases: [
      'Vente ou location d\'un bien situé dans le périmètre d\'un plan d\'exposition au bruit',
      'Information de l\'acquéreur sur les nuisances sonores aériennes',
    ],
    duration: '15 à 30 minutes',
    validity: '6 mois',
    requiredDocuments: [
      'Adresse exacte du bien',
    ],
    faqs: [
      {
        question: 'Comment savoir si mon bien est concerné par l\'ENSA ?',
        answer: 'Votre diagnostiqueur vérifiera si votre commune est couverte par un Plan d\'Exposition au Bruit (PEB) lié à un aéroport ou aérodrome. Cette information est disponible auprès de la préfecture ou en mairie.',
      },
    ],
  },
  {
    slug: 'assainissement-collectif',
    name: 'Assainissement collectif',
    category: 'technique',
    shortDescription: 'Ce diagnostic vérifie le raccordement du bien au réseau public d\'assainissement collectif et l\'état de l\'installation intérieure.',
    fullDescription: 'Le diagnostic d\'assainissement collectif vérifie que le bien est correctement raccordé au réseau public de collecte des eaux usées. Il examine les branchements, canalisations et regards de l\'installation privative depuis le bien jusqu\'au réseau public.',
    useCases: [
      'Vente d\'un bien raccordé au réseau public d\'assainissement',
      'Vérification de la conformité du raccordement',
      'Travaux de réhabilitation ou de raccordement',
    ],
    duration: '1 à 2 heures',
    validity: '3 ans',
    requiredDocuments: [
      'Titre de propriété',
      'Accès aux regards et canalisations',
      'Plans de l\'installation si disponibles',
    ],
    faqs: [
      {
        question: 'Ce diagnostic est-il obligatoire pour la vente ?',
        answer: 'Dans certaines communes, le contrôle de l\'assainissement collectif est obligatoire lors de la vente. Renseignez-vous auprès de votre collectivité locale ou de votre diagnostiqueur.',
      },
    ],
  },
  {
    slug: 'assainissement-non-collectif',
    name: 'Assainissement non collectif',
    category: 'technique',
    shortDescription: 'Ce diagnostic évalue l\'état et la conformité d\'une installation d\'assainissement autonome (fosse septique, filtre à sable…).',
    fullDescription: 'Le diagnostic d\'assainissement non collectif (ANC) est obligatoire lors de la vente d\'un bien équipé d\'une installation d\'assainissement autonome. Il vérifie le bon fonctionnement de l\'installation et son adéquation avec les caractéristiques du terrain et du logement.',
    useCases: [
      'Vente d\'un bien non raccordé au réseau public d\'assainissement',
      'Maisons individuelles avec fosse septique, micro-station ou filtre à sable',
      'Mise en conformité de l\'installation avant vente',
    ],
    duration: '1 à 2 heures',
    validity: '3 ans',
    requiredDocuments: [
      'Titre de propriété',
      'Accès à l\'installation (fosse, filtre, bac…)',
      'Date d\'installation et marque si connues',
      'Contrat de vidange si disponible',
    ],
    faqs: [
      {
        question: 'Qui réalise le diagnostic d\'assainissement non collectif ?',
        answer: 'Ce diagnostic est réalisé par le SPANC (Service Public d\'Assainissement Non Collectif) de la commune, ou peut être effectué par un diagnostiqueur agréé. Votre diagnostiqueur vous orientera selon votre situation.',
      },
      {
        question: 'Que se passe-t-il si l\'installation est non conforme ?',
        answer: 'L\'acquéreur doit être informé de la non-conformité. Il dispose d\'un délai d\'un an après la vente pour réaliser les travaux de mise en conformité.',
      },
    ],
  },
  {
    slug: 'amiante-avant-travaux',
    name: 'Amiante avant travaux',
    category: 'travaux',
    shortDescription: 'Le repérage amiante avant travaux identifie tous les matériaux susceptibles de contenir de l\'amiante avant d\'engager des travaux.',
    fullDescription: 'Le repérage amiante avant travaux (ou démolition) est une mission de diagnostic approfondie visant à identifier tous les matériaux et produits contenant de l\'amiante susceptibles d\'être impactés par des travaux. Ce repérage est plus exhaustif que le diagnostic amiante classique et est obligatoire avant toute intervention sur un bâtiment construit avant 1997.',
    useCases: [
      'Travaux de rénovation ou réhabilitation d\'un bâtiment antérieur à 1997',
      'Démolition partielle ou totale d\'un ouvrage',
      'Travaux de second œuvre (cloisons, faux plafonds, revêtements de sol)',
      'Protection des travailleurs et des occupants pendant les travaux',
    ],
    duration: '2 à 4 heures selon l\'étendue des travaux',
    validity: 'Valable pour le chantier concerné uniquement',
    requiredDocuments: [
      'Description précise des travaux envisagés',
      'Plans du bâtiment si disponibles',
      'Date de construction',
      'Accès aux zones concernées par les travaux',
    ],
    faqs: [
      {
        question: 'En quoi diffère-t-il du diagnostic amiante classique ?',
        answer: 'Le repérage avant travaux est plus approfondi : il explore tous les matériaux susceptibles d\'être touchés par les travaux, y compris les zones normalement inaccessibles. L\'objectif est de protéger les travailleurs qui interviendront sur le chantier.',
      },
      {
        question: 'Est-il obligatoire pour de petits travaux ?',
        answer: 'Oui, pour tout bâtiment antérieur à 1997, un repérage amiante est obligatoire avant travaux, quelle que soit l\'ampleur de ceux-ci, dès lors que des matériaux contenant potentiellement de l\'amiante peuvent être impactés.',
      },
    ],
  },
  {
    slug: 'dta',
    name: 'DTA',
    category: 'travaux',
    shortDescription: 'Le Dossier Technique Amiante centralise les informations sur la présence d\'amiante dans les parties communes des immeubles d\'habitation collectifs.',
    fullDescription: 'Le Dossier Technique Amiante (DTA) est obligatoire pour les immeubles de grande hauteur (IGH) et les immeubles d\'habitation collectifs dont le permis de construire est antérieur au 1er juillet 1997. Il centralise les résultats des repérages amiante dans les parties communes et doit être tenu à disposition des occupants et des intervenants.',
    useCases: [
      'Gestion des parties communes d\'un immeuble collectif antérieur à 1997',
      'Protection des travailleurs et des occupants',
      'Obligation du propriétaire ou du syndic de copropriété',
      'Avant tout travaux en parties communes',
    ],
    duration: 'Variable selon la taille de l\'immeuble',
    validity: 'Mise à jour périodique requise selon les résultats',
    requiredDocuments: [
      'Accès à toutes les parties communes',
      'Plans de l\'immeuble si disponibles',
      'Anciens rapports de repérage si existants',
    ],
    faqs: [
      {
        question: 'Qui est responsable du DTA dans une copropriété ?',
        answer: 'Dans une copropriété, c\'est le syndic qui est responsable de la constitution et de la mise à jour du DTA pour les parties communes. Chaque propriétaire est responsable du diagnostic dans ses parties privatives.',
      },
    ],
  },
  {
    slug: 'audit-energetique',
    name: 'Audit énergétique',
    category: 'energie',
    shortDescription: 'L\'audit énergétique fournit une analyse approfondie de la performance énergétique d\'un logement et propose des scénarios de travaux de rénovation.',
    fullDescription: 'L\'audit énergétique réglementaire est obligatoire depuis 2023 pour la vente des logements classés F ou G (et progressivement E). Il va au-delà du DPE en proposant plusieurs scénarios de travaux de rénovation, leur coût estimatif et les gains énergétiques attendus. Il est réalisé par un professionnel qualifié.',
    useCases: [
      'Vente d\'un logement classé F ou G (passoire thermique)',
      'Évaluation de travaux de rénovation énergétique globale',
      'Accès à certaines aides financières (MaPrimeRénov\')',
      'Planification d\'un projet de rénovation énergétique ambitieux',
    ],
    duration: '2 à 4 heures sur place, plus temps de rédaction du rapport',
    validity: '5 ans',
    requiredDocuments: [
      'Factures d\'énergie des 2 à 3 dernières années',
      'Plans du logement si disponibles',
      'Nature et épaisseur des isolants si connus',
      'Date de construction et historique des travaux',
    ],
    faqs: [
      {
        question: 'Quelle est la différence entre un DPE et un audit énergétique ?',
        answer: 'Le DPE évalue la performance énergétique actuelle et attribue une note. L\'audit énergétique va plus loin : il analyse les causes de la mauvaise performance et propose des scénarios concrets de travaux avec leurs coûts estimatifs et les gains attendus.',
      },
      {
        question: 'L\'audit énergétique donne-t-il accès à des aides ?',
        answer: 'Oui, l\'audit énergétique réglementaire est un prérequis pour accéder à certaines aides à la rénovation énergétique globale. Votre diagnostiqueur ou un conseiller France Rénov\' peut vous renseigner sur les dispositifs disponibles.',
      },
    ],
  },
  {
    slug: 'dtg',
    name: 'DTG',
    category: 'technique',
    shortDescription: 'Le Diagnostic Technique Global évalue l\'état général d\'un immeuble en copropriété pour aider les copropriétaires à planifier les travaux.',
    fullDescription: 'Le Diagnostic Technique Global (DTG) est une analyse complète de l\'état d\'un immeuble en copropriété. Il examine la structure, les équipements communs, la performance énergétique globale et permet d\'établir un programme pluriannuel de travaux. Il est obligatoire dans certains cas (mises en demeure, copropriétés fragiles).',
    useCases: [
      'Évaluation de l\'état général d\'un immeuble en copropriété',
      'Planification des travaux à court, moyen et long terme',
      'Information des copropriétaires avant assemblée générale',
      'Obligation légale dans certains contextes réglementaires',
    ],
    duration: 'Variable selon la taille de l\'immeuble (plusieurs jours pour les grands ensembles)',
    validity: '10 ans',
    requiredDocuments: [
      'Accès à toutes les parties communes',
      'Derniers procès-verbaux d\'assemblée générale',
      'Derniers appels de charges',
      'Plans de l\'immeuble',
    ],
    faqs: [
      {
        question: 'Le DTG est-il obligatoire pour toutes les copropriétés ?',
        answer: 'Le DTG est obligatoire dans certains cas précis : copropriétés sous procédure d\'administration provisoire ou en état de carence, immeubles mis en demeure. D\'autres copropriétés peuvent le réaliser volontairement.',
      },
    ],
  },
  {
    slug: 'pppt',
    name: 'PPPT / DPP',
    category: 'technique',
    shortDescription: 'Le Plan Pluriannuel de Travaux (ou Diagnostic de Performance Partagé) planifie les travaux nécessaires dans une copropriété sur 10 ans.',
    fullDescription: 'Le Plan Pluriannuel de Travaux (PPPT), aussi appelé Diagnostic de Performance Partagé (DPP), est obligatoire depuis 2023 pour les copropriétés de plus de 15 ans. Il s\'appuie sur un diagnostic technique et propose un programme de travaux sur 10 ans pour maintenir l\'immeuble en bon état et améliorer sa performance énergétique.',
    useCases: [
      'Obligation légale pour les copropriétés de plus de 15 ans',
      'Planification des dépenses de travaux sur 10 ans',
      'Anticipation des besoins de rénovation énergétique',
      'Information des copropriétaires et futurs acquéreurs',
    ],
    duration: 'Variable selon la taille de la copropriété',
    validity: '10 ans',
    requiredDocuments: [
      'Accès à toutes les parties communes',
      'Carnet d\'entretien de l\'immeuble',
      'DTG si déjà réalisé',
      'Derniers rapports de contrôle des équipements',
    ],
    faqs: [
      {
        question: 'PPPT et DTG sont-ils la même chose ?',
        answer: 'Non, bien qu\'ils soient complémentaires. Le DTG est un état des lieux de l\'immeuble. Le PPPT/DPP est un programme de travaux planifié sur 10 ans. Le DTG peut servir de base à l\'établissement du PPPT.',
      },
    ],
  },
  {
    slug: 'etat-des-lieux',
    name: 'État des lieux',
    category: 'location',
    shortDescription: 'L\'état des lieux décrit précisément l\'état du logement et de ses équipements à l\'entrée et à la sortie du locataire.',
    fullDescription: 'L\'état des lieux est un document qui décrit de manière précise et contradictoire l\'état d\'un logement et de ses équipements, réalisé à l\'entrée et à la sortie du locataire. Il permet de distinguer les dégradations imputables au locataire de l\'usure normale et de l\'état préexistant à l\'entrée.',
    useCases: [
      'Entrée dans un logement en location',
      'Sortie d\'un locataire d\'un logement',
      'Établissement d\'un document opposable en cas de litige',
      'Réalisation par un tiers impartial pour sécuriser les deux parties',
    ],
    duration: '1 à 2 heures selon la superficie et le nombre de pièces',
    validity: 'Document unique valable pour la durée du bail',
    requiredDocuments: [
      'Bail de location signé',
      'Pièces d\'identité du propriétaire et du locataire',
      'Inventaire du mobilier si meublé',
      'Relevés de compteurs (eau, gaz, électricité)',
    ],
    faqs: [
      {
        question: 'Est-il obligatoire de faire réaliser l\'état des lieux par un professionnel ?',
        answer: 'Non, les parties peuvent réaliser l\'état des lieux elles-mêmes. Faire appel à un professionnel apporte néanmoins une garantie d\'impartialité et de rigueur, utile en cas de litige ultérieur.',
      },
      {
        question: 'Que se passe-t-il si l\'état des lieux de sortie révèle des dégradations ?',
        answer: 'Les dégradations constatées à la sortie et absentes de l\'état des lieux d\'entrée peuvent faire l\'objet d\'une retenue sur le dépôt de garantie. Les pièces justificatives (devis, factures) doivent être fournies.',
      },
    ],
  },
  {
    slug: 'infiltrometrie',
    name: 'Infiltrométrie',
    category: 'energie',
    shortDescription: 'L\'infiltrométrie mesure l\'étanchéité à l\'air d\'un bâtiment (test de la porte soufflante) pour évaluer ses déperditions thermiques.',
    fullDescription: 'L\'infiltrométrie, aussi appelée test BlowerDoor ou mesure de perméabilité à l\'air, permet de quantifier les infiltrations d\'air parasites dans un bâtiment. Elle est réalisée à l\'aide d\'une porte soufflante qui met le bâtiment en dépression pour mesurer son débit de fuite. Ce test est notamment requis pour les constructions BBC/RT2012/RE2020.',
    useCases: [
      'Vérification de la conformité d\'une construction neuve (RT2012, RE2020)',
      'Diagnostic avant rénovation pour identifier les défauts d\'étanchéité',
      'Évaluation des performances énergétiques d\'un bâtiment',
      'Prerequis pour certaines aides à la rénovation',
    ],
    duration: '2 à 4 heures',
    validity: null,
    requiredDocuments: [
      'Plans du bâtiment',
      'Accès à l\'ensemble du bâtiment',
      'Nature des matériaux d\'isolation si connue',
    ],
    faqs: [
      {
        question: 'En quoi l\'infiltrométrie est-elle utile pour une rénovation ?',
        answer: 'En identifiant les zones de fuite d\'air, l\'infiltrométrie permet de cibler les travaux d\'étanchéité. Une mauvaise étanchéité à l\'air peut représenter une part significative des déperditions thermiques d\'un logement.',
      },
    ],
  },
  {
    slug: 'imagerie-thermique',
    name: 'Imagerie thermique',
    category: 'energie',
    shortDescription: 'L\'imagerie thermique (thermographie) utilise une caméra infrarouge pour détecter les ponts thermiques, défauts d\'isolation et infiltrations d\'humidité.',
    fullDescription: 'La thermographie infrarouge est une technique de diagnostic non destructif qui permet de visualiser les variations de température en surface d\'un bâtiment. Elle révèle les ponts thermiques, les défauts d\'isolation, les infiltrations d\'eau et les défauts d\'étanchéité à l\'air, permettant ainsi de cibler les travaux de rénovation.',
    useCases: [
      'Identification des ponts thermiques et défauts d\'isolation',
      'Détection d\'infiltrations d\'eau ou d\'humidité',
      'Vérification de la qualité d\'une rénovation thermique',
      'Diagnostic avant travaux d\'amélioration énergétique',
    ],
    duration: '1 à 3 heures selon la superficie (réalisable uniquement par temps froid)',
    validity: null,
    requiredDocuments: [
      'Accès à l\'ensemble des pièces',
      'Plans du bâtiment si disponibles',
    ],
    faqs: [
      {
        question: 'À quelle période réaliser une thermographie ?',
        answer: 'La thermographie est fiable uniquement lorsqu\'il existe un écart de température suffisant entre l\'intérieur et l\'extérieur (au moins 10°C). Elle est donc idéalement réalisée en période froide (automne, hiver).',
      },
    ],
  },
  {
    slug: 'dpe-tertiaire',
    name: 'DPE tertiaire',
    category: 'energie',
    shortDescription: 'Le DPE tertiaire évalue la performance énergétique des locaux à usage non résidentiel (bureaux, commerces, entrepôts…).',
    fullDescription: 'Le Diagnostic de Performance Énergétique tertiaire s\'applique aux bâtiments ou parties de bâtiments à usage autre que l\'habitation : bureaux, commerces, hôtels, établissements de santé, etc. Il utilise une méthode de calcul adaptée aux spécificités des bâtiments non résidentiels et attribue une classe énergétique de A à G.',
    useCases: [
      'Vente ou location de locaux commerciaux, bureaux ou entrepôts',
      'Vente ou location d\'un bâtiment mixte (habitation + commerce)',
      'Conformité réglementaire pour le secteur tertiaire',
    ],
    duration: '2 à 4 heures selon la superficie',
    validity: '10 ans',
    requiredDocuments: [
      'Factures d\'énergie des 2 à 3 dernières années',
      'Plans des locaux',
      'Nature des équipements de chauffage, climatisation et ventilation',
      'Horaires et conditions d\'utilisation des locaux',
    ],
    faqs: [
      {
        question: 'En quoi le DPE tertiaire diffère-t-il du DPE résidentiel ?',
        answer: 'Le DPE tertiaire utilise une méthode de calcul différente, tenant compte des usages spécifiques des bâtiments non résidentiels (éclairage, climatisation, usage intensif…). Il est réalisé par un diagnostiqueur ayant une qualification spécifique.',
      },
    ],
  },
  {
    slug: 'expertise-technique',
    name: 'Expertise technique',
    category: 'technique',
    shortDescription: 'L\'expertise technique du bâtiment évalue l\'état structurel et technique d\'un bien immobilier, notamment avant acquisition ou en cas de sinistre.',
    fullDescription: 'L\'expertise technique du bâtiment est une mission d\'évaluation approfondie de l\'état d\'un bien immobilier, réalisée par un expert qualifié. Elle porte sur la structure (fondations, charpente, murs porteurs), les équipements et les éventuelles pathologies du bâtiment (fissures, humidité, affaissements…).',
    useCases: [
      'Acquisition d\'un bien immobilier ancien (due diligence technique)',
      'Évaluation après sinistre (inondation, incendie, mouvement de terrain)',
      'Contestation ou expertise amiable entre parties',
      'Évaluation avant travaux de rénovation lourde',
    ],
    duration: '2 à 6 heures selon la complexité',
    validity: null,
    requiredDocuments: [
      'Titre de propriété',
      'Plans du bâtiment si disponibles',
      'Historique des travaux et des sinistres',
      'Rapports d\'expertise antérieurs si disponibles',
    ],
    faqs: [
      {
        question: 'En quoi l\'expertise technique diffère-t-elle des diagnostics réglementaires ?',
        answer: 'Les diagnostics réglementaires vérifient des points précis définis par la loi (plomb, amiante, énergie…). L\'expertise technique est une mission plus globale qui évalue l\'état général du bien, ses pathologies et sa valeur. Elle est généralement requise à la demande du propriétaire ou d\'un assureur.',
      },
      {
        question: 'Est-ce obligatoire pour acheter un bien ?',
        answer: 'L\'expertise technique n\'est pas obligatoire légalement, mais elle est fortement recommandée avant l\'acquisition d\'un bien ancien. Elle permet d\'anticiper des travaux importants et de négocier en connaissance de cause.',
      },
    ],
  },
]
