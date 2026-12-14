export type Agence = {
  slug: string
  num: string
  nom: string
  ville: string
  adresse: string
  codePostal: string
  tel: string
  email: string
  horaires: string
  zone: string
  communes: string[]
  presentation: string
  prestations: string[]
  faq: { q: string; a: string }[]
}

export const agences: Agence[] = [
  {
    slug: 'serris',
    num: '01',
    nom: 'Agence Serris',
    ville: 'Serris',
    adresse: '21 bd Robert Thiboust',
    codePostal: '77700',
    tel: '01 60 43 48 29',
    email: 'contact@qualitydiag.fr',
    horaires: 'Lun – Ven, 9h – 18h',
    zone: 'Marne-la-Vallée & Seine-et-Marne Ouest',
    communes: [
      'Serris',
      'Chessy',
      'Bussy-Saint-Georges',
      'Montévrain',
      'Torcy',
      'Lagny-sur-Marne',
      'Chelles',
      'Meaux',
      'Marne-la-Vallée',
    ],
    presentation:
      "L’agence Quality’Diag de Serris est le point d’ancrage historique du cabinet. Elle intervient sur l’ensemble du Val d’Europe, de Marne-la-Vallée et plus largement sur la Seine-et-Marne Ouest, pour les particuliers et les professionnels de l’immobilier.",
    prestations: [
      'Diagnostic avant vente',
      'Diagnostic avant location',
      'Diagnostic avant travaux',
      'Audit énergétique',
      'Services professionnels (agences, syndics, gestionnaires)',
    ],
    faq: [
      {
        q: 'Intervenez-vous en semaine uniquement ?',
        a: "L'agence travaille du lundi au vendredi. Des interventions ponctuelles le samedi peuvent être organisées selon les disponibilités.",
      },
      {
        q: 'Quels délais pour un rendez-vous ?',
        a: "Les délais dépendent de la saisonnalité. Nous vous indiquons la première date disponible lors de la qualification de votre demande.",
      },
      {
        q: 'Zone d’intervention au-delà de la liste ?',
        a: "Pour une commune non listée, contactez le cabinet : nous étudions chaque demande et vous confirmons la faisabilité.",
      },
    ],
  },
]

export function findAgence(slug: string) {
  return agences.find((a) => a.slug === slug)
}
