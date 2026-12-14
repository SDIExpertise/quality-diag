export type Conseil = {
  slug: string
  categorie: string
  date: string
  dateIso: string
  tempsLecture: string
  titre: string
  extrait: string
  corps: string[]
}

export const categoriesConseils = [
  'Tous',
  'DPE',
  'Audit énergétique',
  'Amiante',
  'Location',
  'Vente',
  'Réglementation',
] as const

export type CategorieConseil = (typeof categoriesConseils)[number]

export const conseils: Conseil[] = [
  {
    slug: 'dpe-classe-g-location-2025',
    categorie: 'DPE',
    date: '14 nov. 2026',
    dateIso: '2026-11-14',
    tempsLecture: '5 min',
    titre: 'Logements classés G : ce qui change pour la location en 2025',
    extrait:
      'Depuis le 1er janvier 2025, les logements classés G au DPE ne peuvent plus être loués à de nouveaux locataires. Rappel des règles, cas particuliers et points de vigilance pour les bailleurs.',
    corps: [
      "La loi Climat et Résilience de 2021 a instauré un calendrier d'interdiction progressive de mise en location des logements les moins performants. Depuis le 1er janvier 2025, les logements classés G au Diagnostic de Performance Énergétique (DPE) sont concernés.",
      "Concrètement : un nouveau bail d'habitation à usage de résidence principale ne peut plus être signé pour un logement classé G, sauf exceptions prévues par la loi. Les baux en cours ne sont pas automatiquement remis en cause, mais ils devront se conformer aux évolutions successives du calendrier.",
      "Pour anticiper, deux approches : faire réaliser un audit énergétique, qui propose des scénarios chiffrés de rénovation, ou engager des travaux ciblés sur l'isolation et le mode de chauffage. Dans tous les cas, un nouveau DPE sera nécessaire pour attester du changement de classe.",
      "Le DPE reste opposable juridiquement. Les informations communiquées dans les annonces de location doivent être exactes et correspondre au rapport en vigueur.",
    ],
  },
  {
    slug: 'audit-energetique-differences-dpe',
    categorie: 'Audit énergétique',
    date: '02 oct. 2026',
    dateIso: '2026-10-02',
    tempsLecture: '6 min',
    titre: 'Audit énergétique : différences avec le DPE et cas d’obligation',
    extrait:
      "L'audit énergétique propose des scénarios chiffrés de rénovation. Dans quels cas est-il obligatoire ? Qu'apporte-t-il de plus que le DPE ?",
    corps: [
      "Le Diagnostic de Performance Énergétique (DPE) attribue une classe A à G au logement. L'audit énergétique va plus loin : il décrit les travaux à engager pour améliorer cette classe, avec des scénarios chiffrés et hiérarchisés.",
      "Depuis le 1er avril 2023, l'audit énergétique est obligatoire pour la vente des maisons et immeubles en monopropriété classés F ou G au DPE. Il s'est progressivement étendu à d'autres classes selon un calendrier dédié.",
      "L'audit propose au minimum deux scénarios de rénovation : un bouquet de travaux atteignant au moins la classe E, et un second atteignant la classe B. Chaque scénario comprend une estimation des économies d'énergie, du coût et des aides mobilisables.",
      "Ce document est remis à l'acquéreur au plus tard lors de la signature. Il n'impose pas de réaliser les travaux, mais éclaire l'acquéreur sur les améliorations possibles du bien.",
    ],
  },
  {
    slug: 'amiante-avant-travaux-chantier',
    categorie: 'Amiante',
    date: '18 sep. 2026',
    dateIso: '2026-09-18',
    tempsLecture: '4 min',
    titre: 'Amiante avant travaux : préparer sereinement son chantier',
    extrait:
      "Avant une rénovation lourde ou une démolition, le repérage amiante avant travaux protège artisans et occupants. Nos recommandations pratiques.",
    corps: [
      "Le repérage amiante avant travaux (RAT) est à distinguer du diagnostic amiante avant vente. Son périmètre est plus large : il inclut les matériaux non visibles qui pourraient être impactés par le chantier.",
      "Il doit être réalisé avant toute opération susceptible de libérer des fibres d'amiante : perçage, ponçage, décapage, dépose d'un revêtement, démolition d'une cloison. Le défaut de repérage expose le maître d'ouvrage et l'entreprise à des sanctions.",
      "En pratique, le diagnostiqueur identifie les zones à risque, effectue des prélèvements conformes et les transmet à un laboratoire accrédité COFRAC. Le rapport précise les matériaux concernés, leur localisation et les préconisations pour l'entreprise.",
      "Nos recommandations : lancer le repérage en amont du devis de travaux, transmettre le rapport à toutes les entreprises consultées et conserver une trace signée de la remise du document.",
    ],
  },
  {
    slug: 'erp-pourquoi-obligatoire',
    categorie: 'Réglementation',
    date: '12 août 2026',
    dateIso: '2026-08-12',
    tempsLecture: '3 min',
    titre: 'ERP : pourquoi ce document est systématique à la vente et à la location',
    extrait:
      "L'État des Risques et Pollutions (ERP) informe sur les risques naturels, miniers, technologiques et de pollution. Obligatoire dans tous les cas.",
    corps: [
      "L'ERP est à distinguer des autres diagnostics par sa nature documentaire : il n'implique pas de visite sur site. Il s'appuie sur les documents officiels établis par les préfectures pour chaque commune.",
      "Il doit être remis à l'acquéreur ou au locataire avant la signature, et doit dater de moins de six mois. Son défaut peut entraîner une réduction du prix ou une annulation de la vente.",
      "Pour une commune donnée, l'ERP couvre les plans de prévention des risques (inondation, mouvements de terrain, retrait-gonflement des argiles…), les risques miniers, les risques technologiques, la sismicité, le radon et les anciens sites pollués.",
      "L'ERP est inclus dans la quasi-totalité de nos dossiers de diagnostic. Nous le mettons à jour à chaque intervention pour garantir sa validité à la date de la transaction.",
    ],
  },
  {
    slug: 'checklist-documents-vente',
    categorie: 'Vente',
    date: '04 juil. 2026',
    dateIso: '2026-07-04',
    tempsLecture: '4 min',
    titre: 'Vente : la checklist des documents à préparer pour les diagnostics',
    extrait:
      "Préparer en amont facilite l'intervention et accélère la constitution du DDT. Voici les pièces à rassembler.",
    corps: [
      "Un diagnostic bien préparé est un diagnostic rapide. Nous recommandons de rassembler les documents suivants avant l'intervention.",
      "Titre de propriété et règlement de copropriété le cas échéant, année de construction ou copie du permis de construire, plans du logement s'ils existent, factures d'énergie sur deux ou trois ans, descriptif des équipements de chauffage et de production d'eau chaude.",
      "Pour les biens anciens : anciens rapports de diagnostic (amiante, plomb, termites), carnet d'entretien de la chaudière, attestations de conformité électrique ou gaz si des travaux ont été réalisés récemment.",
      "Ces documents ne remplacent pas le travail du diagnostiqueur, mais ils permettent d'accélérer la qualification du bien et de produire des rapports plus précis.",
    ],
  },
]

export function findConseil(slug: string) {
  return conseils.find((c) => c.slug === slug)
}

export function conseilsByCategory(cat: CategorieConseil) {
  if (cat === 'Tous') return conseils
  return conseils.filter((c) => c.categorie === cat)
}
