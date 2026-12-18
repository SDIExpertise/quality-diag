'use client'

import { useState } from 'react'
import { Loader2, Check } from 'lucide-react'
import { submitProfessionalLead } from '@/lib/api/pricing'
import { SectionLabel } from '@/components/architectural/SectionLabel'

export function ProfessionnelsLeadForm() {
  const [form, setForm] = useState({
    contactName: '',
    companyName: '',
    email: '',
    phone: '',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.contactName || !form.email) return
    setSubmitting(true)
    setError(null)
    try {
      await submitProfessionalLead({ ...form, source: 'page-professionnels' })
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d'envoyer la demande. Contactez-nous par téléphone.")
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-8 flex flex-col items-start gap-4">
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[var(--color-brand-blue)]">
          <Check className="h-5 w-5 text-white" />
        </span>
        <div>
          <p className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[var(--color-brand-blue)]">
            Demande envoyée.
          </p>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)] leading-relaxed">
            Notre équipe vous recontacte sous 24 heures ouvrées pour convenir d&apos;un cadre partenariat adapté.
          </p>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <SectionLabel number="B">Formulaire de contact professionnel</SectionLabel>

      <div className="mt-5 grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pro-contact-name" className="block font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] mb-1.5 text-[#686C72]">
            Nom / Prénom <span aria-hidden className="text-[var(--color-brand-red)]">*</span>
          </label>
          <input
            id="pro-contact-name"
            type="text"
            required
            value={form.contactName}
            onChange={set('contactName')}
            placeholder="Jean Dupont"
            className="w-full px-3 py-2 text-sm border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[#9A9890] focus:outline-none focus:border-[#1A1A1A]"
          />
        </div>
        <div>
          <label htmlFor="pro-company-name" className="block font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] mb-1.5 text-[#686C72]">
            Société / Agence
          </label>
          <input
            id="pro-company-name"
            type="text"
            value={form.companyName}
            onChange={set('companyName')}
            placeholder="Agence Dupont Immobilier"
            className="w-full px-3 py-2 text-sm border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[#9A9890] focus:outline-none focus:border-[#1A1A1A]"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pro-email" className="block font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] mb-1.5 text-[#686C72]">
            Email <span aria-hidden className="text-[var(--color-brand-red)]">*</span>
          </label>
          <input
            id="pro-email"
            type="email"
            required
            value={form.email}
            onChange={set('email')}
            placeholder="jean@agence.fr"
            className="w-full px-3 py-2 text-sm border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[#9A9890] focus:outline-none focus:border-[#1A1A1A]"
          />
        </div>
        <div>
          <label htmlFor="pro-phone" className="block font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] mb-1.5 text-[#686C72]">
            Téléphone
          </label>
          <input
            id="pro-phone"
            type="tel"
            value={form.phone}
            onChange={set('phone')}
            placeholder="06 00 00 00 00"
            className="w-full px-3 py-2 text-sm border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[#9A9890] focus:outline-none focus:border-[#1A1A1A]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="pro-message" className="block font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.14em] mb-1.5 text-[#686C72]">
          Votre besoin
        </label>
        <textarea
          id="pro-message"
          rows={4}
          value={form.message}
          onChange={set('message')}
          placeholder="Décrivez votre activité et le volume de dossiers mensuel estimé…"
          className="w-full px-3 py-2 text-sm border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[#9A9890] focus:outline-none focus:border-[#1A1A1A] resize-none"
        />
      </div>

      {error && (
        <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em]" style={{ color: '#B23B3B' }}>
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || !form.contactName || !form.email}
        className="w-full flex items-center justify-center gap-2 py-3 text-white font-[family-name:var(--font-plex-mono)] text-xs uppercase tracking-[0.14em] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ backgroundColor: 'var(--color-brand-blue)' }}
      >
        {submitting ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            Envoi…
          </>
        ) : (
          'Envoyer la demande'
        )}
      </button>

      <p className="text-[11px] text-[var(--color-ink-muted)] leading-relaxed">
        Vos coordonnées sont utilisées uniquement pour vous recontacter. Aucun démarchage commercial.
      </p>
    </form>
  )
}
