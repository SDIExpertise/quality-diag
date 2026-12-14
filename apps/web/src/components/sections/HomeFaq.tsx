'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'

const faqs = [
  {
    q: 'Quels diagnostics sont obligatoires pour vendre ?',
    a: "Pour la vente d’un bien à usage d’habitation, le DDT peut comprendre selon les cas : DPE, amiante (avant juillet 1997), CREP (avant 1949), état des installations gaz et électricité (si > 15 ans), termites (si la commune est concernée), ERP et Loi Carrez. Le cabinet vérifie les diagnostics applicables à votre bien avant toute intervention.",
  },
  {
    q: 'Quelle est la durée de validité d’un DPE ?',
    a: "Un DPE est généralement valable dix ans. Des règles transitoires s’appliquent aux DPE antérieurs à la réforme de 2021. Si des travaux modifient la performance du logement, un nouveau DPE est recommandé.",
  },
  {
    q: 'Dans quels délais intervenez-vous ?',
    a: "Nos délais dépendent de la nature du bien et de la saisonnalité. Nous vous indiquons la première date disponible lors de la qualification de votre demande.",
  },
  {
    q: 'Comment obtenir un devis ?',
    a: "Le simulateur en ligne permet de décrire votre bien et votre projet en quelques minutes. Vous pouvez également appeler le cabinet au 01 60 43 48 29 ou passer par le formulaire de contact.",
  },
  {
    q: 'Quels secteurs géographiques couvrez-vous ?',
    a: "Quality’Diag intervient principalement en Seine-et-Marne et dans les communes limitrophes d’Île-de-France Est. Toute autre zone fait l’objet d’une étude préalable au cas par cas.",
  },
]

export function HomeFaq() {
  return (
    <section className="qd-bg-paper border-t border-[var(--color-border)]">
      <div className="qd-container py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <SectionLabel number="009">Questions fréquentes</SectionLabel>
            <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-4xl lg:text-5xl font-semibold text-[var(--color-brand-blue)] leading-[1.05] tracking-tight">
              Les réponses,
              <br />
              <span className="italic font-light">sans détours.</span>
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[var(--color-ink-muted)] max-w-sm">
              Une sélection des questions les plus fréquentes. Pour un cas précis, l’équipe reste à votre disposition.
            </p>
          </div>

          <ul className="lg:col-span-7 border-t border-[var(--color-brand-blue)]">
            {faqs.map((f, i) => (
              <FaqItem key={i} num={String(i + 1).padStart(2, '0')} q={f.q} a={f.a} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function FaqItem({ num, q, a }: { num: string; q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="border-b border-[var(--color-border)]">
      <button
        className="w-full text-left py-6 lg:py-7 flex items-start gap-6"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums mt-1.5 shrink-0">
          {num}
        </span>
        <span className="flex-1 font-[family-name:var(--font-space-grotesk)] text-lg lg:text-xl font-medium text-[var(--color-brand-blue)]">
          {q}
        </span>
        <span
          className={`shrink-0 mt-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border transition-transform duration-300 ${
            open ? 'rotate-45 border-[var(--color-brand-red)] text-[var(--color-brand-red)]' : 'border-[var(--color-brand-blue)] text-[var(--color-brand-blue)]'
          }`}
          aria-hidden
        >
          <Plus className="h-4 w-4" />
        </span>
      </button>
      <div
        className="grid overflow-hidden transition-[grid-template-rows] duration-300"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="min-h-0">
          <p className="pb-6 pl-10 lg:pl-12 pr-10 text-[15px] leading-relaxed text-[var(--color-ink-muted)] max-w-2xl">
            {a}
          </p>
        </div>
      </div>
    </li>
  )
}
