'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { z } from 'zod'
import { ArrowLeft, ArrowRight, Check, Home as HomeIcon, Key, Wrench, Building2 } from 'lucide-react'
import { SectionLabel } from '@/components/architectural/SectionLabel'

/* ─────────────────────────────── Schéma ─────────────────────────────── */

const projetEnum = z.enum(['vente', 'location', 'travaux', 'professionnel'])
const bienEnum = z.enum(['maison', 'appartement', 'local', 'autre'])

const schema = z.object({
  projet: projetEnum,
  bien: bienEnum,
  surface: z
    .string()
    .min(1, 'Surface requise')
    .refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'Surface invalide'),
  anneeConstruction: z
    .string()
    .optional()
    .refine((v) => !v || (!isNaN(Number(v)) && Number(v) >= 1700 && Number(v) <= new Date().getFullYear()), 'Année invalide'),
  precisions: z.string().optional(),
  adresse: z.string().min(2, 'Adresse requise'),
  codePostal: z.string().regex(/^\d{5}$/, 'Code postal à 5 chiffres'),
  ville: z.string().min(2, 'Ville requise'),
  infos: z.string().optional(),
  prenom: z.string().min(2, 'Prénom requis'),
  nom: z.string().min(2, 'Nom requis'),
  email: z.string().email('E-mail invalide'),
  telephone: z
    .string()
    .regex(/^(?:\+33|0)[1-9](?:[\s.-]?\d{2}){4}$/, 'Téléphone invalide'),
  message: z.string().optional(),
  consentement: z.literal(true, { message: 'Consentement requis' }),
})

type FormData = {
  projet: z.infer<typeof projetEnum> | ''
  bien: z.infer<typeof bienEnum> | ''
  surface: string
  anneeConstruction: string
  precisions: string
  adresse: string
  codePostal: string
  ville: string
  infos: string
  prenom: string
  nom: string
  email: string
  telephone: string
  message: string
  consentement: boolean
}

const initial: FormData = {
  projet: '',
  bien: '',
  surface: '',
  anneeConstruction: '',
  precisions: '',
  adresse: '',
  codePostal: '',
  ville: '',
  infos: '',
  prenom: '',
  nom: '',
  email: '',
  telephone: '',
  message: '',
  consentement: false,
}

const STORAGE_KEY = 'qd_devis_v1'

/* ─────────────────────────────── Options ─────────────────────────────── */

const projets = [
  { value: 'vente', label: 'Je vends un bien', desc: 'Constitution du DDT avant signature.', Icon: HomeIcon },
  { value: 'location', label: 'Je mets en location', desc: 'DDT locatif adapté au bail.', Icon: Key },
  { value: 'travaux', label: 'Je prévois des travaux', desc: 'Repérages amiante et plomb avant chantier.', Icon: Wrench },
  { value: 'professionnel', label: 'Je suis un professionnel', desc: 'Agence, syndic, gestionnaire ou entreprise.', Icon: Building2 },
] as const

const biens = [
  { value: 'maison', label: 'Maison' },
  { value: 'appartement', label: 'Appartement' },
  { value: 'local', label: 'Local professionnel' },
  { value: 'autre', label: 'Autre' },
] as const

const steps = [
  { num: '01', title: 'Projet', hint: 'La nature de votre demande' },
  { num: '02', title: 'Bien', hint: 'Les caractéristiques' },
  { num: '03', title: 'Localisation', hint: "L'adresse d'intervention" },
  { num: '04', title: 'Contact', hint: 'Pour vous recontacter' },
] as const

/* ─────────────────────────────── Page ─────────────────────────────── */

export default function DevisPage() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Sauvegarde temporaire (localStorage)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as { step: number; form: FormData }
        if (saved.form) setForm({ ...initial, ...saved.form })
        if (typeof saved.step === 'number') setStep(Math.min(saved.step, steps.length - 1))
      }
    } catch { /* noop */ }
  }, [])

  useEffect(() => {
    if (submitted) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, form }))
    } catch { /* noop */ }
  }, [step, form, submitted])

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key as string]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key as string]
        return next
      })
    }
  }

  const validateStep = (): boolean => {
    const stepFields: Record<number, (keyof FormData)[]> = {
      0: ['projet'],
      1: ['bien', 'surface', 'anneeConstruction', 'precisions'],
      2: ['adresse', 'codePostal', 'ville'],
      3: ['prenom', 'nom', 'email', 'telephone', 'consentement'],
    }
    const fields = stepFields[step] ?? []
    const partial = schema.pick(
      Object.fromEntries(fields.map((f) => [f, true])) as Record<keyof FormData, true>,
    )
    const result = partial.safeParse(form)
    if (!result.success) {
      const next: Record<string, string> = {}
      for (const issue of result.error.issues) {
        next[issue.path[0] as string] = issue.message
      }
      setErrors(next)
      return false
    }
    setErrors({})
    return true
  }

  const next = () => {
    if (!validateStep()) return
    setStep((s) => Math.min(s + 1, steps.length))
  }

  const back = () => setStep((s) => Math.max(s - 1, 0))

  const submit = async () => {
    if (!validateStep()) return
    const result = schema.safeParse(form)
    if (!result.success) {
      const next: Record<string, string> = {}
      for (const issue of result.error.issues) next[issue.path[0] as string] = issue.message
      setErrors(next)
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      })
      if (!res.ok) {
        if (res.status === 422) {
          const body = (await res.json()) as { issues?: { path: string; message: string }[] }
          if (body.issues) {
            const map: Record<string, string> = {}
            for (const it of body.issues) map[it.path] = it.message
            setErrors(map)
          }
          return
        }
        if (res.status === 429) {
          setErrors({ _submit: 'Trop de tentatives. Merci de réessayer dans une minute.' })
          return
        }
        setErrors({ _submit: "Impossible d'envoyer la demande pour l'instant." })
        return
      }
      setSubmitted(true)
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      setErrors({ _submit: 'Erreur réseau. Vérifiez votre connexion.' })
    } finally {
      setSubmitting(false)
    }
  }

  const progress = useMemo(() => ((step + 1) / steps.length) * 100, [step])

  if (submitted) return <Confirmation />

  return (
    <div className="qd-bg-paper">
      {/* Hero */}
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-14">
          <SectionLabel number="DEV">Simulateur de devis</SectionLabel>
          <h1 className="qd-editorial-title mt-8">
            Décrivez votre projet.
          </h1>
          <p className="qd-editorial-lead mt-6">
            Quatre étapes rapides pour qualifier votre demande. Nous vous recontactons ensuite avec une proposition adaptée.
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="qd-bg-paper">
        <div className="qd-container py-14 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-12">
            {/* Stepper */}
            <aside className="lg:col-span-4">
              <ol className="space-y-1">
                {steps.map((s, i) => (
                  <li
                    key={s.num}
                    className={`flex items-start gap-4 py-4 border-b border-[var(--color-border)] transition-opacity ${
                      i > step ? 'opacity-50' : ''
                    }`}
                  >
                    <span
                      className={`shrink-0 mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 font-[family-name:var(--font-plex-mono)] text-[11px] tabular-nums ${
                        i < step
                          ? 'border-[var(--color-brand-red)] bg-[var(--color-brand-red)] text-white'
                          : i === step
                          ? 'border-[var(--color-brand-blue)] text-[var(--color-brand-blue)]'
                          : 'border-[var(--color-border)] text-[var(--color-ink-muted)]'
                      }`}
                    >
                      {i < step ? <Check className="h-3.5 w-3.5" /> : s.num}
                    </span>
                    <div>
                      <p className="font-[family-name:var(--font-space-grotesk)] text-base font-medium text-[var(--color-brand-blue)]">
                        {s.title}
                      </p>
                      <p className="text-xs text-[var(--color-ink-muted)]">{s.hint}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-8">
                <div className="h-[2px] bg-[var(--color-border)] relative overflow-hidden rounded-full">
                  <div
                    className="absolute inset-y-0 left-0 bg-[var(--color-brand-red)] transition-[width] duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-3 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
                  Étape {step + 1} / {steps.length}
                </p>
              </div>
            </aside>

            {/* Form body */}
            <div className="lg:col-span-8">
              <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] p-8 lg:p-10 min-h-[460px]">
                {step === 0 && <StepProjet form={form} set={set} error={errors.projet} />}
                {step === 1 && <StepBien form={form} set={set} errors={errors} />}
                {step === 2 && <StepLocalisation form={form} set={set} errors={errors} />}
                {step === 3 && <StepContact form={form} set={set} errors={errors} />}
              </div>

              {errors._submit && (
                <p className="mt-4 text-sm text-[var(--color-brand-red)]">{errors._submit}</p>
              )}
              <div className="mt-6 flex items-center justify-between">
                <button
                  type="button"
                  onClick={back}
                  disabled={step === 0}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] disabled:opacity-40 hover:text-[var(--color-brand-blue)]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Précédent
                </button>
                {step < steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={next}
                    className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                  >
                    Suivant
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={submit}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] disabled:opacity-60"
                  >
                    {submitting ? 'Envoi…' : 'Transmettre ma demande'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ─────────────────────────────── Étapes ─────────────────────────────── */

type Setter = <K extends keyof FormData>(key: K, value: FormData[K]) => void

function StepProjet({ form, set, error }: { form: FormData; set: Setter; error?: string }) {
  return (
    <div>
      <SectionLabel number="01">Projet</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Quel est votre projet ?
      </h2>
      <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
        Choisissez la situation qui correspond le mieux à votre demande.
      </p>

      <div className="mt-8 grid sm:grid-cols-2 gap-3">
        {projets.map((p) => {
          const selected = form.projet === p.value
          return (
            <button
              key={p.value}
              type="button"
              onClick={() => set('projet', p.value)}
              className={`text-left rounded-md border p-5 transition-colors ${
                selected
                  ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue-soft)]'
                  : 'border-[var(--color-border)] hover:border-[var(--color-brand-blue)]'
              }`}
              aria-pressed={selected}
            >
              <p.Icon className="h-5 w-5 text-[var(--color-brand-red)]" strokeWidth={1.5} />
              <p className="mt-4 font-[family-name:var(--font-space-grotesk)] text-base font-medium text-[var(--color-brand-blue)]">
                {p.label}
              </p>
              <p className="mt-1 text-xs text-[var(--color-ink-muted)]">{p.desc}</p>
            </button>
          )
        })}
      </div>

      {error && <p className="mt-4 text-sm text-[var(--color-brand-red)]">{error}</p>}
    </div>
  )
}

function StepBien({ form, set, errors }: { form: FormData; set: Setter; errors: Record<string, string> }) {
  return (
    <div>
      <SectionLabel number="02">Bien</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Décrivez votre bien.
      </h2>

      <div className="mt-8 space-y-6">
        <Field label="Type de bien" error={errors.bien}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {biens.map((b) => {
              const selected = form.bien === b.value
              return (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => set('bien', b.value)}
                  className={`rounded-md border px-4 py-2.5 text-sm font-medium transition-colors ${
                    selected
                      ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue-soft)] text-[var(--color-brand-blue)]'
                      : 'border-[var(--color-border)] text-[var(--color-ink)] hover:border-[var(--color-brand-blue)]'
                  }`}
                  aria-pressed={selected}
                >
                  {b.label}
                </button>
              )
            })}
          </div>
        </Field>

        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="Surface (m²)" error={errors.surface}>
            <TextInput
              value={form.surface}
              onChange={(v) => set('surface', v)}
              inputMode="numeric"
              placeholder="ex. 85"
            />
          </Field>
          <Field label="Année de construction (si connue)" error={errors.anneeConstruction}>
            <TextInput
              value={form.anneeConstruction}
              onChange={(v) => set('anneeConstruction', v)}
              inputMode="numeric"
              placeholder="ex. 1985"
            />
          </Field>
        </div>

        <Field label="Précisions complémentaires (optionnel)" error={errors.precisions}>
          <textarea
            value={form.precisions}
            onChange={(e) => set('precisions', e.target.value)}
            rows={3}
            placeholder="Ex. chauffage gaz, cheminée, combles aménagés…"
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm resize-none focus:outline-none focus:border-[var(--color-brand-blue)]"
          />
        </Field>
      </div>
    </div>
  )
}

function StepLocalisation({ form, set, errors }: { form: FormData; set: Setter; errors: Record<string, string> }) {
  return (
    <div>
      <SectionLabel number="03">Localisation</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Où se situe le bien ?
      </h2>

      <div className="mt-8 space-y-6">
        <Field label="Adresse" error={errors.adresse}>
          <TextInput value={form.adresse} onChange={(v) => set('adresse', v)} placeholder="N° et nom de rue" />
        </Field>
        <div className="grid sm:grid-cols-[1fr_2fr] gap-6">
          <Field label="Code postal" error={errors.codePostal}>
            <TextInput
              value={form.codePostal}
              onChange={(v) => set('codePostal', v)}
              inputMode="numeric"
              placeholder="77700"
              maxLength={5}
            />
          </Field>
          <Field label="Ville" error={errors.ville}>
            <TextInput value={form.ville} onChange={(v) => set('ville', v)} placeholder="Serris" />
          </Field>
        </div>
        <Field label="Informations complémentaires (optionnel)" error={errors.infos}>
          <textarea
            value={form.infos}
            onChange={(e) => set('infos', e.target.value)}
            rows={3}
            placeholder="Code d'accès, bâtiment, étage, contact sur place…"
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm resize-none focus:outline-none focus:border-[var(--color-brand-blue)]"
          />
        </Field>
      </div>
    </div>
  )
}

function StepContact({ form, set, errors }: { form: FormData; set: Setter; errors: Record<string, string> }) {
  return (
    <div>
      <SectionLabel number="04">Contact</SectionLabel>
      <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold text-[var(--color-brand-blue)]">
        Vos coordonnées.
      </h2>
      <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
        Récapitulatif : {labelProjet(form.projet)} · {labelBien(form.bien)}
        {form.surface && ` · ${form.surface} m²`}
        {form.ville && ` · ${form.ville}`}
      </p>

      <div className="mt-8 space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="Prénom" error={errors.prenom}>
            <TextInput value={form.prenom} onChange={(v) => set('prenom', v)} />
          </Field>
          <Field label="Nom" error={errors.nom}>
            <TextInput value={form.nom} onChange={(v) => set('nom', v)} />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="E-mail" error={errors.email}>
            <TextInput value={form.email} onChange={(v) => set('email', v)} type="email" />
          </Field>
          <Field label="Téléphone" error={errors.telephone}>
            <TextInput value={form.telephone} onChange={(v) => set('telephone', v)} type="tel" placeholder="06 00 00 00 00" />
          </Field>
        </div>
        <Field label="Votre message (optionnel)" error={errors.message}>
          <textarea
            value={form.message}
            onChange={(e) => set('message', e.target.value)}
            rows={4}
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm resize-none focus:outline-none focus:border-[var(--color-brand-blue)]"
          />
        </Field>

        <label className="flex items-start gap-3 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={form.consentement}
            onChange={(e) => set('consentement', e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[var(--color-brand-red)]"
          />
          <span className="text-[var(--color-ink-muted)] leading-relaxed">
            J’accepte que mes données soient utilisées par Quality’Diag pour traiter ma demande de devis,
            conformément à la{' '}
            <Link href="/politique-confidentialite" className="text-[var(--color-brand-blue)] underline underline-offset-2">
              politique de confidentialité
            </Link>
            .
          </span>
        </label>
        {errors.consentement && (
          <p className="text-sm text-[var(--color-brand-red)]">{errors.consentement}</p>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────── Primitives ─────────────────────────────── */

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="qd-tech-label mb-2 block">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-xs text-[var(--color-brand-red)]">{error}</p>}
    </div>
  )
}

function TextInput({
  value,
  onChange,
  type = 'text',
  inputMode,
  placeholder,
  maxLength,
}: {
  value: string
  onChange: (v: string) => void
  type?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
  placeholder?: string
  maxLength?: number
}) {
  return (
    <input
      type={type}
      inputMode={inputMode}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-brand-blue)]"
    />
  )
}

function labelProjet(p: FormData['projet']) {
  return projets.find((x) => x.value === p)?.label ?? '—'
}
function labelBien(b: FormData['bien']) {
  return biens.find((x) => x.value === b)?.label ?? '—'
}

/* ─────────────────────────────── Confirmation ─────────────────────────────── */

function Confirmation() {
  return (
    <section className="qd-bg-paper">
      <div className="qd-container py-24 lg:py-32 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-brand-red)] text-white">
          <Check className="h-6 w-6" />
        </span>
        <h1 className="qd-editorial-title mt-8">Demande transmise.</h1>
        <p className="qd-editorial-lead mt-6 mx-auto">
          Merci. L’équipe Quality’Diag revient vers vous rapidement avec une proposition adaptée à votre bien et à votre projet.
          Un e-mail de confirmation vous sera adressé.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3.5 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
          >
            Retour à l’accueil
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/diagnostics"
            className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3.5 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white"
          >
            Découvrir nos expertises
          </Link>
        </div>
      </div>
    </section>
  )
}
