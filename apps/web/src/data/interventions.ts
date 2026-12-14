export type Intervention = {
  slug: string
  num: string
  nom: string
  titre: string
  sousTitre: string
  intro: string
  diagnosticsSlugs: string[]
  etapes: { num: string; titre: string; desc: string }[]
  documents: string[]
  bonAsavoir?: string
}

export const interventions: Intervention[] = [
  {
    slug: 'vente',
    num: '01',
    nom: 'Avant vente',
    titre: 'Vendre un bien.',
    sousTitre: 'Constitution du Dossier de Diagnostics Techniques (DDT).',
    intro:
      "Le DDT regroupe les diagnostics obligatoires à remettre à l’acquéreur au plus tard à la signature du compromis. Sa composition dépend de la nature du bien, de son année de construction, de son installation énergétique et de sa commune.",
    diagnosticsSlugs: ['dpe', 'amiante', 'plomb', 'electricite', 'gaz', 'termites', 'erp', 'loi-carrez'],
    etapes: [
      { num: '01', titre: 'Qualification du bien', desc: 'Type, surface, année, équipements, commune — pour déterminer les diagnostics applicables.' },
      { num: '02', titre: 'Devis détaillé', desc: 'Proposition poste par poste, sans frais cachés, adaptée à votre bien.' },
      { num: '03', titre: 'Intervention', desc: "Un diagnostiqueur certifié réalise l'ensemble des diagnostics en une seule visite lorsque cela est possible." },
      { num: '04', titre: 'Remise du DDT', desc: 'Dossier consolidé, lisible et prêt à être transmis au notaire ou à l’agence.' },
    ],
    documents: [
      'Titre de propriété',
      'Surface habitable (si connue)',
      'Année de construction / permis de construire',
      'Factures d’énergie récentes (optionnel)',
      'Plans du logement (si disponibles)',
      'Anciens rapports de diagnostic (si existants)',
    ],
    bonAsavoir:
      "Pour une copropriété, le mesurage Loi Carrez est obligatoire. L'ERP, le DPE et l'état des installations gaz/électricité (> 15 ans) sont systématiques.",
  },
  {
    slug: 'location',
    num: '02',
    nom: 'Avant location',
    titre: 'Mettre en location.',
    sousTitre: 'DDT locatif adapté à la nature et à la date du bail.',
    intro:
      "La mise en location d’un bien à usage d’habitation impose un dossier simplifié mais rigoureux. Le DPE est opposable ; la classe énergie figure obligatoirement dans l’annonce. D’autres diagnostics peuvent s’ajouter selon la commune, l’âge du bien et l’installation.",
    diagnosticsSlugs: ['dpe', 'plomb', 'electricite', 'gaz', 'erp', 'loi-boutin'],
    etapes: [
      { num: '01', titre: 'Qualification du bail', desc: 'Nature du bien, date du bail, commune, équipements à contrôler.' },
      { num: '02', titre: 'Devis', desc: 'Proposition claire, adaptée à la mise en location.' },
      { num: '03', titre: 'Intervention', desc: 'Réalisation des diagnostics locatifs en une seule visite.' },
      { num: '04', titre: 'Remise des rapports', desc: 'Documents prêts à être annexés au bail et à la publication de l’annonce.' },
    ],
    documents: [
      'Titre de propriété ou mandat de gestion',
      'Surface habitable (loi Boutin)',
      'Année de construction',
      'Copie du précédent DPE si existant',
      'Caractéristiques des équipements de chauffage',
    ],
    bonAsavoir:
      "Les logements classés G au DPE ne peuvent plus être loués à de nouveaux locataires depuis le 1er janvier 2025. Une étape d’audit énergétique peut être pertinente.",
  },
  {
    slug: 'travaux',
    num: '03',
    nom: 'Avant travaux',
    titre: 'Préparer un chantier.',
    sousTitre: 'Repérages amiante et plomb avant démolition ou rénovation.',
    intro:
      "Avant tout projet de rénovation lourde ou de démolition sur un bâti ancien, un repérage préalable des matériaux à risque est obligatoire. Il protège les artisans, les occupants et vous permet de sécuriser votre chantier.",
    diagnosticsSlugs: ['amiante-avant-travaux', 'plomb', 'amiante'],
    etapes: [
      { num: '01', titre: 'Cadrage du chantier', desc: 'Nature des travaux, zones concernées, contraintes de calendrier.' },
      { num: '02', titre: 'Repérage sur site', desc: "Prélèvements, inspections et identification des matériaux à risque." },
      { num: '03', titre: 'Analyse laboratoire', desc: 'Les échantillons sont confiés à un laboratoire accrédité COFRAC.' },
      { num: '04', titre: 'Rapport & recommandations', desc: 'Document remis à l’entreprise de travaux avec préconisations.' },
    ],
    documents: [
      'Permis de construire / déclaration préalable',
      'Plans du bien',
      'Nature précise des travaux envisagés',
      'Anciens rapports amiante / plomb (si existants)',
    ],
    bonAsavoir:
      "Le repérage amiante avant travaux (RAT) est à distinguer du diagnostic amiante avant vente : son périmètre est plus large et comprend des matériaux non visibles.",
  },
  {
    slug: 'professionnels',
    num: '04',
    nom: 'Professionnels',
    titre: 'Services aux professionnels.',
    sousTitre: 'Agences, syndics, gestionnaires et entreprises de travaux.',
    intro:
      "Quality’Diag accompagne les professionnels de l’immobilier et du bâtiment dans la durée. Nous mettons en place un cadre partagé : interlocuteur unique, planification récurrente, délais maîtrisés, facturation centralisée.",
    diagnosticsSlugs: ['dpe', 'audit-energetique', 'amiante', 'plomb', 'electricite', 'gaz', 'erp', 'loi-carrez', 'loi-boutin', 'amiante-avant-travaux'],
    etapes: [
      { num: '01', titre: 'Cadrage du partenariat', desc: 'Volumétrie, prestations récurrentes, interlocuteurs, exigences qualité.' },
      { num: '02', titre: 'Mise en place', desc: 'Canal de demande dédié, grille tarifaire, délais garantis.' },
      { num: '03', titre: 'Interventions récurrentes', desc: 'Planification, interventions rapides, rapports lisibles et uniformisés.' },
      { num: '04', titre: 'Suivi', desc: 'Bilan régulier des interventions, ajustements et facturation centralisée.' },
    ],
    documents: [
      'Mandat ou contrat de gestion',
      'Liste des biens et équipements',
      'Volumétrie estimée',
      'Interlocuteur unique côté client',
    ],
    bonAsavoir:
      "Pour un partenariat récurrent, nous proposons une mise à disposition dédiée et un point d’entrée unique côté cabinet.",
  },
]

export function findIntervention(slug: string) {
  return interventions.find((i) => i.slug === slug)
}
