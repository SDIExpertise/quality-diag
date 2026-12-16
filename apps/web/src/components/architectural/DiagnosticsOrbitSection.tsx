"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { OrbitList } from "./OrbitList";

type DiagFiche = {
  slug: string;
  name: string;
  shortDescription: string;
  validity: string;
  biensConcernes: string;
  dureeIntervention: string;
};

const venteLocation: DiagFiche[] = [
  {
    slug: "dpe",
    name: "DPE",
    shortDescription:
      "Évalue la consommation énergétique et l'empreinte carbone de votre logement. Opposable juridiquement depuis 2021, il conditionne la mise en location des passoires thermiques.",
    validity: "10 ans",
    biensConcernes: "Logements résidentiels, annonces immobilières",
    dureeIntervention: "1 à 2 heures",
  },
  {
    slug: "amiante",
    name: "Amiante",
    shortDescription:
      "Identifie la présence de matériaux amiantés dans les constructions antérieures au 1er juillet 1997. Obligatoire à la vente pour tout bien bâti avant cette date.",
    validity: "Illimitée (si absence constatée)",
    biensConcernes: "Biens construits avant le 1er juillet 1997",
    dureeIntervention: "1 à 2 heures",
  },
  {
    slug: "plomb",
    name: "Plomb (CREP)",
    shortDescription:
      "Détecte la présence de plomb dans les revêtements des logements anciens. Vise à prévenir le saturnisme, notamment chez les enfants en bas âge.",
    validity: "1 an (vente) · 6 ans (location)",
    biensConcernes: "Logements construits avant le 1er janvier 1949",
    dureeIntervention: "1 à 3 heures",
  },
  {
    slug: "gaz",
    name: "Gaz",
    shortDescription:
      "Évalue la sécurité de l'installation intérieure de gaz : tuyauteries, appareils de chauffage, production d'eau chaude. Obligatoire dès 15 ans d'installation.",
    validity: "3 ans (vente) · 6 ans (location)",
    biensConcernes: "Installations de gaz de plus de 15 ans",
    dureeIntervention: "1 à 2 heures",
  },
  {
    slug: "electricite",
    name: "Électricité",
    shortDescription:
      "Vérifie la conformité et la sécurité des circuits électriques intérieurs : tableau, prises, mise à la terre, dispositifs de protection différentielle.",
    validity: "3 ans (vente) · 6 ans (location)",
    biensConcernes: "Installations électriques de plus de 15 ans",
    dureeIntervention: "1 à 3 heures",
  },
  {
    slug: "termites",
    name: "Termites",
    shortDescription:
      "Recherche la présence d'insectes xylophages susceptibles d'attaquer les structures bois. Obligatoire dans les zones à risque définies par arrêté préfectoral.",
    validity: "6 mois",
    biensConcernes: "Biens situés en zone termitée (arrêté préfectoral)",
    dureeIntervention: "1 à 2 heures",
  },
  {
    slug: "erp",
    name: "ERP",
    shortDescription:
      "Informe sur l'exposition du bien aux risques naturels, miniers, technologiques et aux pollutions des sols. Obligatoire dans toutes les zones à plan de prévention.",
    validity: "6 mois",
    biensConcernes: "Biens situés en zone couverte par un PPR",
    dureeIntervention: "30 minutes",
  },
  {
    slug: "loi-carrez",
    name: "Loi Carrez",
    shortDescription:
      "Mesure la surface privative exacte d'un lot en copropriété. Toute erreur de plus de 5 % ouvre droit à une réduction proportionnelle du prix de vente.",
    validity: "Illimitée (sans travaux modificatifs)",
    biensConcernes: "Lots de copropriété à la vente (> 8 m²)",
    dureeIntervention: "30 min à 1 heure",
  },
  {
    slug: "loi-boutin",
    name: "Loi Boutin",
    shortDescription:
      "Mesure la surface habitable d'un logement mis en location vide. Toute erreur de plus de 5 % permet au locataire de demander une réduction de loyer.",
    validity: "Illimitée (sans travaux modificatifs)",
    biensConcernes: "Logements vides mis en location principale",
    dureeIntervention: "30 min à 1 heure",
  },
  {
    slug: "ensa",
    name: "ENSA",
    shortDescription:
      "Informe l'acquéreur ou le locataire sur l'exposition du bien aux nuisances sonores liées à un aéroport ou aérodrome voisin (Plan d'Exposition au Bruit).",
    validity: "6 mois",
    biensConcernes: "Biens situés dans le périmètre d'un PEB",
    dureeIntervention: "15 à 30 minutes",
  },
];

const travauxDemolition: DiagFiche[] = [
  {
    slug: "amiante-avant-travaux",
    name: "Amiante avant travaux",
    shortDescription:
      "Repérage exhaustif de tous les matériaux amiantés susceptibles d'être impactés par un chantier. Plus approfondi que le diagnostic classique, il protège les travailleurs.",
    validity: "Valable pour le chantier concerné",
    biensConcernes: "Tout bâtiment antérieur à 1997 avant travaux",
    dureeIntervention: "2 à 4 heures",
  },
  {
    slug: "dta",
    name: "DTA",
    shortDescription:
      "Centralise les résultats des repérages amiante dans les parties communes des immeubles collectifs antérieurs à 1997. Obligation du syndic ou du propriétaire.",
    validity: "Mise à jour périodique selon résultats",
    biensConcernes: "Parties communes d'immeubles collectifs (< 1997)",
    dureeIntervention: "Variable selon l'immeuble",
  },
  {
    slug: "audit-energetique",
    name: "Audit énergétique",
    shortDescription:
      "Analyse approfondie de la performance énergétique d'un logement classé F ou G. Propose des scénarios de travaux avec coûts estimatifs et gains attendus.",
    validity: "5 ans",
    biensConcernes: "Logements classés F ou G (passoires thermiques)",
    dureeIntervention: "2 à 4 heures",
  },
  {
    slug: "infiltrometrie",
    name: "Infiltrométrie",
    shortDescription:
      "Mesure la perméabilité à l'air d'un bâtiment (test BlowerDoor). Obligatoire pour les constructions neuves RT2012/RE2020, utile avant rénovation.",
    validity: "Ponctuel (selon chantier)",
    biensConcernes: "Constructions neuves, bâtiments avant rénovation",
    dureeIntervention: "2 à 4 heures",
  },
  {
    slug: "imagerie-thermique",
    name: "Imagerie thermique",
    shortDescription:
      "Visualise les ponts thermiques, défauts d'isolation et infiltrations d'humidité grâce à une caméra infrarouge. À réaliser en période froide (écart ≥ 10 °C).",
    validity: "Ponctuel (selon saison)",
    biensConcernes: "Bâtiments résidentiels et tertiaires",
    dureeIntervention: "1 à 3 heures",
  },
  {
    slug: "dpe-tertiaire",
    name: "DPE tertiaire",
    shortDescription:
      "Évalue la performance énergétique des locaux non résidentiels : bureaux, commerces, hôtels, entrepôts. Méthode de calcul adaptée aux usages tertiaires.",
    validity: "10 ans",
    biensConcernes: "Locaux commerciaux, bureaux, bâtiments tertiaires",
    dureeIntervention: "2 à 4 heures",
  },
  {
    slug: "dtg",
    name: "DTG",
    shortDescription:
      "Évalue l'état général d'un immeuble en copropriété : structure, équipements, performance énergétique. Sert de base au plan pluriannuel de travaux.",
    validity: "10 ans",
    biensConcernes: "Immeubles en copropriété (obligatoire dans certains cas)",
    dureeIntervention: "Variable selon l'immeuble",
  },
  {
    slug: "pppt",
    name: "PPPT / DPP",
    shortDescription:
      "Programme de travaux planifié sur 10 ans pour maintenir un immeuble en bon état. Obligatoire depuis 2023 pour les copropriétés de plus de 15 ans.",
    validity: "10 ans",
    biensConcernes: "Copropriétés de plus de 15 ans",
    dureeIntervention: "Variable selon la copropriété",
  },
  {
    slug: "expertise-technique",
    name: "Expertise technique",
    shortDescription:
      "Évaluation approfondie de l'état structurel d'un bien : fondations, charpente, murs porteurs, pathologies (fissures, humidité). Recommandée avant toute acquisition.",
    validity: "Ponctuel (mission à la demande)",
    biensConcernes: "Tout bien avant acquisition ou après sinistre",
    dureeIntervention: "2 à 6 heures",
  },
  {
    slug: "assainissement-non-collectif",
    name: "Assainissement ANC",
    shortDescription:
      "Évalue la conformité d'une installation autonome (fosse septique, micro-station, filtre à sable). Obligatoire à la vente pour tout bien non raccordé au réseau public.",
    validity: "3 ans",
    biensConcernes: "Biens non raccordés au réseau public",
    dureeIntervention: "1 à 2 heures",
  },
];

const CATEGORIES = [
  { id: "vente", label: "01 / VENTE & LOCATION", items: venteLocation },
  { id: "travaux", label: "02 / TRAVAUX & DÉMOLITION", items: travauxDemolition },
] as const;

type CategoryId = (typeof CATEGORIES)[number]["id"];

export function DiagnosticsOrbitSection() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("vente");
  const [activeIndex, setActiveIndex] = useState(0);

  const currentList = CATEGORIES.find((c) => c.id === activeCategory)!.items;
  const currentDiag = currentList[activeIndex] ?? currentList[0];
  const displayIndex = activeIndex + 1;
  const totalCount = currentList.length;

  function handleCategoryChange(id: CategoryId) {
    setActiveCategory(id);
    setActiveIndex(0);
  }

  return (
    <div className="border border-[#1A1A1A] flex flex-col lg:flex-row min-h-[540px]">
      {/* ── Colonne gauche ── */}
      <div className="lg:w-1/2 flex flex-col border-b lg:border-b-0 lg:border-r border-[#1A1A1A]">
        {/* Tabs */}
        <div className="flex border-b border-[#1A1A1A]">
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className="flex-1 px-6 py-4 text-left font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.18em] transition-colors border-r last:border-r-0 border-[#1A1A1A]"
                style={{
                  backgroundColor: isActive ? "#163A6D" : "transparent",
                  color: isActive ? "#F4F3EF" : "#686C72",
                  borderRadius: 0,
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Orbit List */}
        <div className="flex-1">
          <OrbitList
            key={activeCategory}
            items={currentList.map((d) => ({ id: d.slug, label: d.name }))}
            value={activeIndex}
            defaultValue={0}
            onValueChange={setActiveIndex}
            autoPlay={false}
            itemHeight={28}
            radius={520}
            shift={52}
            accent="#E63900"
            className="h-full min-h-[440px] rounded-none"
          />
        </div>
      </div>

      {/* ── Colonne droite ── */}
      <div className="lg:w-1/2 flex flex-col justify-between p-10 lg:p-12">
        {/* Index + titre + description */}
        <div>
          <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] tabular-nums" style={{ color: "#E63900" }}>
            {String(displayIndex).padStart(2, "0")} / {String(totalCount).padStart(2, "0")}
          </span>

          <h3
            key={`${activeCategory}-${activeIndex}-title`}
            className="mt-4 font-[family-name:var(--font-space-grotesk)] text-3xl lg:text-4xl font-semibold text-[var(--color-brand-blue)] leading-tight"
          >
            {currentDiag.name}
          </h3>

          <p
            key={`${activeCategory}-${activeIndex}-desc`}
            className="mt-5 text-sm leading-relaxed text-[var(--color-ink-muted)] max-w-sm"
          >
            {currentDiag.shortDescription}
          </p>
        </div>

        {/* Mini-grille caractéristiques */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 border border-[#1A1A1A]">
          <div className="p-5 border-b sm:border-b-0 sm:border-r border-[#1A1A1A]">
            <span className="block font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-2">
              Validité
            </span>
            <span className="block text-xs font-medium text-[var(--color-ink)] leading-snug">
              {currentDiag.validity}
            </span>
          </div>
          <div className="p-5 border-b sm:border-b-0 sm:border-r border-[#1A1A1A]">
            <span className="block font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-2">
              Biens concernés
            </span>
            <span className="block text-xs font-medium text-[var(--color-ink)] leading-snug">
              {currentDiag.biensConcernes}
            </span>
          </div>
          <div className="p-5">
            <span className="block font-[family-name:var(--font-plex-mono)] text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-2">
              Remise du rapport
            </span>
            <span className="block text-xs font-medium text-[var(--color-ink)] leading-snug">
              {currentDiag.dureeIntervention}
            </span>
          </div>
        </div>

        {/* Boutons */}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/devis"
            className="inline-flex items-center gap-2 border border-[#1A1A1A] px-6 py-3 font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-brand-blue)] hover:border-[var(--color-brand-blue)] hover:text-[#F4F3EF]"
            style={{ borderRadius: 0 }}
          >
            Demander un devis
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/diagnostics/${currentDiag.slug}`}
            className="inline-flex items-center gap-2 px-6 py-3 font-[family-name:var(--font-space-grotesk)] text-sm font-medium text-[var(--color-brand-red)] transition-colors hover:text-[var(--color-brand-blue)]"
          >
            Voir la fiche complète
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
