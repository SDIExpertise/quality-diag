'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Phone, MapPin, Clock, Mail, Check, ArrowRight } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { SDISignature } from '@/components/brand/SDISignature'

const subjects = [
  'Demande de devis',
  'Question sur un diagnostic',
  'Demande d’urgence',
  'Renseignement général',
  'Partenariat professionnel',
  'Autre',
]

export default function ContactPage() {
  const [form, setForm] = useState({
    nom: '',
    email: '',
    telephone: '',
    sujet: '',
    adresseBien: '',
    message: '',
    consentement: false,
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        if (res.status === 429) setError('Trop de tentatives. Merci de réessayer dans une minute.')
        else if (res.status === 422) setError('Un ou plusieurs champs sont invalides.')
        else setError("Impossible d'envoyer le message pour l'instant.")
        return
      }
      setSubmitted(true)
    } catch {
      setError('Erreur réseau. Vérifiez votre connexion.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="qd-bg-paper">
      {/* Hero */}
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-14">
          <SectionLabel number="CTC">Contact</SectionLabel>
          <h1 className="qd-editorial-title mt-8">Parlons-en.</h1>
          <p className="qd-editorial-lead mt-6">
            Appelez le cabinet, écrivez-nous ou prenez rendez-vous à l’agence Serris.
            L’équipe Quality’Diag vous répond en moins de 24 heures ouvrées.
          </p>
        </div>
      </section>

      <section className="qd-bg-paper">
        <div className="qd-container py-14 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-12">
            {/* Coordonnées */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-7">
                <SectionLabel number="A">Coordonnées</SectionLabel>
                <ul className="mt-6 space-y-5">
                  <InfoRow Icon={MapPin} label="Agence Serris">
                    21 bd Robert Thiboust<br />77700 Serris
                  </InfoRow>
                  <InfoRow Icon={Phone} label="Téléphone">
                    <a href="tel:0160434829" className="hover:text-[var(--color-brand-blue)]">
                      01 60 43 48 29
                    </a>
                  </InfoRow>
                  <InfoRow Icon={Mail} label="E-mail">
                    <a href="mailto:contact@qualitydiag.fr" className="hover:text-[var(--color-brand-blue)]">
                      contact@qualitydiag.fr
                    </a>
                  </InfoRow>
                  <InfoRow Icon={Clock} label="Horaires">
                    Lun – Ven, 9h – 18h
                  </InfoRow>
                </ul>
              </div>

              <div className="rounded-md bg-[var(--color-brand-blue)] text-[var(--color-paper)] p-7">
                <SectionLabel number="B" variant="paper">Devis en ligne</SectionLabel>
                <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-medium text-white">
                  Vous préférez le simulateur ?
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[rgba(243,241,236,0.78)]">
                  Quatre étapes rapides pour qualifier votre demande et recevoir une proposition adaptée.
                </p>
                <Link
                  href="/devis"
                  className="mt-5 inline-flex items-center justify-center gap-2 w-full rounded-md bg-[var(--color-brand-red)] px-4 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                >
                  Lancer le simulateur
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="pt-2">
                <SDISignature />
              </div>
            </aside>

            {/* Formulaire */}
            <div className="lg:col-span-7">
              <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-8 lg:p-10">
                {submitted ? (
                  <div className="py-10 text-center">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-brand-red)] text-white">
                      <Check className="h-6 w-6" />
                    </span>
                    <h2 className="mt-6 font-[family-name:var(--font-space-grotesk)] text-2xl font-medium text-[var(--color-brand-blue)]">
                      Message bien reçu.
                    </h2>
                    <p className="mt-3 text-sm text-[var(--color-ink-muted)] max-w-md mx-auto">
                      Un membre de l’équipe Quality’Diag revient vers vous rapidement.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={onSubmit} className="space-y-6">
                    <SectionLabel number="01">Votre message</SectionLabel>
                    <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-medium text-[var(--color-brand-blue)]">
                      Écrivez-nous.
                    </h2>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <LabeledInput label="Nom complet" value={form.nom} onChange={(v) => setForm({ ...form, nom: v })} required />
                      <LabeledInput label="E-mail" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <LabeledInput label="Téléphone" type="tel" value={form.telephone} onChange={(v) => setForm({ ...form, telephone: v })} />
                      <LabeledSelect
                        label="Sujet"
                        value={form.sujet}
                        onChange={(v) => setForm({ ...form, sujet: v })}
                        options={subjects}
                        required
                      />
                    </div>
                    <LabeledInput
                      label="Adresse du bien (si applicable)"
                      value={form.adresseBien}
                      onChange={(v) => setForm({ ...form, adresseBien: v })}
                    />
                    <div>
                      <label className="qd-tech-label mb-2 block">Message</label>
                      <textarea
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        rows={5}
                        required
                        className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm resize-none focus:outline-none focus:border-[var(--color-brand-blue)]"
                      />
                    </div>

                    <label className="flex items-start gap-3 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.consentement}
                        onChange={(e) => setForm({ ...form, consentement: e.target.checked })}
                        required
                        className="mt-0.5 h-4 w-4 accent-[var(--color-brand-red)]"
                      />
                      <span className="text-[var(--color-ink-muted)] leading-relaxed">
                        J’accepte que mes données soient utilisées pour traiter ma demande, conformément à la{' '}
                        <Link href="/politique-confidentialite" className="text-[var(--color-brand-blue)] underline underline-offset-2">
                          politique de confidentialité
                        </Link>
                        .
                      </span>
                    </label>

                    {error && <p className="text-sm text-[var(--color-brand-red)]">{error}</p>}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-60"
                    >
                      {submitting ? 'Envoi…' : 'Envoyer le message'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function InfoRow({
  Icon,
  label,
  children,
}: {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  label: string
  children: React.ReactNode
}) {
  return (
    <li className="flex items-start gap-4">
      <span className="shrink-0 mt-1">
        <Icon className="h-4 w-4 text-[var(--color-brand-red)]" strokeWidth={1.5} />
      </span>
      <div>
        <p className="qd-tech-label">{label}</p>
        <p className="mt-1 text-sm text-[var(--color-ink)]">{children}</p>
      </div>
    </li>
  )
}

function LabeledInput({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  required?: boolean
}) {
  return (
    <div>
      <label className="qd-tech-label mb-2 block">{label}{required && <span className="text-[var(--color-brand-red)] ml-1">*</span>}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-brand-blue)]"
      />
    </div>
  )
}

function LabeledSelect({
  label,
  value,
  onChange,
  options,
  required,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
  required?: boolean
}) {
  return (
    <div>
      <label className="qd-tech-label mb-2 block">{label}{required && <span className="text-[var(--color-brand-red)] ml-1">*</span>}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-brand-blue)]"
      >
        <option value="">Sélectionner…</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  )
}
