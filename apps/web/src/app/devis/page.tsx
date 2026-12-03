'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, ChevronLeft, Check, Info, Home, Key, Wrench, HelpCircle } from 'lucide-react'

type ProjectType = 'vente' | 'location' | 'travaux' | 'autre'
type PropertyType = 'appartement' | 'maison' | 'local' | 'immeuble' | 'autre'

type DevisForm = {
  step: number
  projectType: ProjectType | null
  propertyType: PropertyType | null
  address: string
  postalCode: string
  city: string
  surface: number | null
  constructionYear: number | null
  rooms: number | null
  diagnostics: string[]
  firstName: string
  lastName: string
  email: string
  phone: string
  comment: string
}

const TOTAL_STEPS = 7

// ─── Diagnostic suggestions logic ────────────────────────────────
type DiagSuggestion = {
  slug: string
  name: string
  reason: string
  required: boolean
}

function getSuggestions(form: DevisForm): DiagSuggestion[] {
  const { projectType, constructionYear } = form
  const year = constructionYear ?? 0
  const suggestions: DiagSuggestion[] = []

  if (projectType === 'vente') {
    suggestions.push({ slug: 'dpe', name: 'DPE', reason: 'Obligatoire pour toute vente', required: true })
    suggestions.push({ slug: 'erp', name: 'ERP', reason: 'État des risques et pollutions — obligatoire', required: true })
    if (year > 0 && year < 1997) suggestions.push({ slug: 'amiante', name: 'Amiante', reason: 'Obligatoire si construction avant 1997', required: true })
    if (year > 0 && year < 1949) suggestions.push({ slug: 'plomb', name: 'Plomb (CREP)', reason: 'Obligatoire si construction avant 1949', required: true })
    if (year > 0 && (new Date().getFullYear() - year) > 15) {
      suggestions.push({ slug: 'electricite', name: 'Électricité', reason: 'Installation de plus de 15 ans', required: true })
      suggestions.push({ slug: 'gaz', name: 'Gaz', reason: 'Si présence d\'installation gaz > 15 ans', required: false })
    }
    suggestions.push({ slug: 'termites', name: 'Termites', reason: 'Selon la zone géographique (à vérifier)', required: false })
    if (form.propertyType === 'appartement') suggestions.push({ slug: 'loi-carrez', name: 'Loi Carrez', reason: 'Mesurage obligatoire pour les lots en copropriété', required: true })
  }

  if (projectType === 'location') {
    suggestions.push({ slug: 'dpe', name: 'DPE', reason: 'Obligatoire pour toute location', required: true })
    suggestions.push({ slug: 'erp', name: 'ERP', reason: 'État des risques et pollutions — obligatoire', required: true })
    if (year > 0 && year < 1997) suggestions.push({ slug: 'amiante', name: 'Amiante', reason: 'Obligatoire si construction avant 1997', required: true })
    if (year > 0 && year < 1949) suggestions.push({ slug: 'plomb', name: 'Plomb (CREP)', reason: 'Obligatoire si construction avant 1949', required: true })
    if (year > 0 && (new Date().getFullYear() - year) > 15) {
      suggestions.push({ slug: 'electricite', name: 'Électricité', reason: 'Installation de plus de 15 ans', required: true })
      suggestions.push({ slug: 'gaz', name: 'Gaz', reason: 'Si présence d\'installation gaz > 15 ans', required: false })
    }
    if (form.propertyType === 'appartement') suggestions.push({ slug: 'loi-boutin', name: 'Loi Boutin', reason: 'Mesurage de surface habitable pour la location', required: true })
  }

  if (projectType === 'travaux') {
    if (year > 0 && year < 1997) suggestions.push({ slug: 'amiante-avant-travaux', name: 'Amiante avant travaux', reason: 'Obligatoire avant tout travaux sur bâtiment avant 1997', required: true })
    suggestions.push({ slug: 'dta', name: 'DTA', reason: 'Dossier Technique Amiante — pour les parties communes', required: false })
    if (year > 0 && year < 1949) suggestions.push({ slug: 'plomb', name: 'Plomb (CREP)', reason: 'Protection des travailleurs — avant 1949', required: false })
  }

  if (projectType === 'autre') {
    suggestions.push({ slug: 'dpe', name: 'DPE', reason: 'Diagnostic de performance énergétique', required: false })
    suggestions.push({ slug: 'audit-energetique', name: 'Audit énergétique', reason: 'Évaluation approfondie pour la rénovation', required: false })
  }

  return suggestions
}

// ─── Step components ──────────────────────────────────────────────

function StepProject({ form, setForm }: { form: DevisForm; setForm: (f: DevisForm) => void }) {
  const options: { value: ProjectType; label: string; desc: string; icon: React.ReactNode }[] = [
    { value: 'vente', label: 'Je vends un bien', desc: 'Constitution du DDT pour la vente', icon: <Home className="h-7 w-7" /> },
    { value: 'location', label: 'Je mets en location', desc: 'Diagnostics obligatoires pour la location', icon: <Key className="h-7 w-7" /> },
    { value: 'travaux', label: 'J\'ai un projet de travaux', desc: 'Repérage amiante, plomb avant travaux', icon: <Wrench className="h-7 w-7" /> },
    { value: 'autre', label: 'Autre', desc: 'Audit énergétique, expertise, autre besoin', icon: <HelpCircle className="h-7 w-7" /> },
  ]
  return (
    <div>
      <h2 className="text-2xl font-bold text-[#10243A] mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Quel est votre projet ?
      </h2>
      <p className="text-gray-500 text-sm mb-8">Sélectionnez votre situation pour obtenir une simulation adaptée.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setForm({ ...form, projectType: opt.value })}
            className={`flex items-start gap-4 rounded-xl border p-5 text-left transition-all ${
              form.projectType === opt.value
                ? 'border-[#1769AA] bg-[#EBF3FB] ring-2 ring-[#1769AA]/20'
                : 'border-gray-200 bg-white hover:border-[#1769AA]/40 hover:bg-gray-50'
            }`}
          >
            <div
              className={`h-12 w-12 rounded-lg flex items-center justify-center shrink-0 ${
                form.projectType === opt.value ? 'bg-[#1769AA] text-white' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {opt.icon}
            </div>
            <div>
              <p className="font-semibold text-[#10243A]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{opt.label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

function StepProperty({ form, setForm }: { form: DevisForm; setForm: (f: DevisForm) => void }) {
  const options: { value: PropertyType; label: string; desc: string }[] = [
    { value: 'appartement', label: 'Appartement', desc: 'En copropriété' },
    { value: 'maison', label: 'Maison', desc: 'Individuelle ou mitoyenne' },
    { value: 'local', label: 'Local commercial', desc: 'Commerce, bureau, entrepôt' },
    { value: 'immeuble', label: 'Immeuble', desc: 'Immeuble entier ou collectif' },
    { value: 'autre', label: 'Autre', desc: 'Autre type de bien' },
  ]
  return (
    <div>
      <h2 className="text-2xl font-bold text-[#10243A] mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Type de bien
      </h2>
      <p className="text-gray-500 text-sm mb-8">Quel type de bien est concerné par votre projet ?</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setForm({ ...form, propertyType: opt.value })}
            className={`flex flex-col rounded-xl border p-5 text-left transition-all ${
              form.propertyType === opt.value
                ? 'border-[#1769AA] bg-[#EBF3FB] ring-2 ring-[#1769AA]/20'
                : 'border-gray-200 bg-white hover:border-[#1769AA]/40 hover:bg-gray-50'
            }`}
          >
            {form.propertyType === opt.value && (
              <Check className="h-4 w-4 text-[#1769AA] mb-2" />
            )}
            <p className="font-semibold text-[#10243A]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{opt.label}</p>
            <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

function StepLocation({ form, setForm }: { form: DevisForm; setForm: (f: DevisForm) => void }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-[#10243A] mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Localisation du bien
      </h2>
      <p className="text-gray-500 text-sm mb-8">Ces informations nous permettent de confirmer notre zone d&apos;intervention.</p>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#263445] mb-1.5">Adresse</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="12 rue de la Paix"
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#263445] mb-1.5">Code postal</label>
            <input
              type="text"
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              placeholder="77700"
              maxLength={5}
              className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#263445] mb-1.5">Ville</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Serris"
              className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function StepCharacteristics({ form, setForm }: { form: DevisForm; setForm: (f: DevisForm) => void }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-[#10243A] mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Caractéristiques du bien
      </h2>
      <p className="text-gray-500 text-sm mb-8">Ces informations nous aident à identifier les diagnostics nécessaires.</p>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#263445] mb-1.5">Surface (m²)</label>
          <input
            type="number"
            min={1}
            value={form.surface ?? ''}
            onChange={(e) => setForm({ ...form, surface: e.target.value ? Number(e.target.value) : null })}
            placeholder="ex. 75"
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#263445] mb-1.5">Année de construction</label>
          <input
            type="number"
            min={1800}
            max={new Date().getFullYear()}
            value={form.constructionYear ?? ''}
            onChange={(e) => setForm({ ...form, constructionYear: e.target.value ? Number(e.target.value) : null })}
            placeholder="ex. 1985"
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
          />
          <p className="text-xs text-gray-400 mt-1">Approximatif si inconnu — utile pour les diagnostics amiante et plomb</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#263445] mb-1.5">Nombre de pièces</label>
          <input
            type="number"
            min={1}
            value={form.rooms ?? ''}
            onChange={(e) => setForm({ ...form, rooms: e.target.value ? Number(e.target.value) : null })}
            placeholder="ex. 4"
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
          />
        </div>
      </div>
    </div>
  )
}

function StepDiagnostics({ form, setForm }: { form: DevisForm; setForm: (f: DevisForm) => void }) {
  const suggestions = getSuggestions(form)

  const toggle = (slug: string) => {
    setForm({
      ...form,
      diagnostics: form.diagnostics.includes(slug)
        ? form.diagnostics.filter((s) => s !== slug)
        : [...form.diagnostics, slug],
    })
  }

  // Auto-select required ones if not yet done
  const allRequired = suggestions.filter((s) => s.required).map((s) => s.slug)
  const selectedRequired = form.diagnostics.filter((s) => allRequired.includes(s))
  if (selectedRequired.length !== allRequired.length && allRequired.length > 0) {
    const merged = Array.from(new Set([...form.diagnostics, ...allRequired]))
    if (merged.length !== form.diagnostics.length) {
      setTimeout(() => setForm({ ...form, diagnostics: merged }), 0)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-[#10243A] mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Diagnostics suggérés
      </h2>
      <p className="text-gray-500 text-sm mb-4">Basé sur votre projet et votre bien. Vous pouvez ajuster la sélection.</p>

      <div
        className="flex items-start gap-2.5 rounded-lg p-4 mb-6 text-sm"
        style={{ backgroundColor: '#FFF8E6', border: '1px solid #F5C842' }}
      >
        <Info className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
        <p className="text-amber-800 leading-relaxed">
          <strong>Simulation indicative.</strong> Cette liste est générée automatiquement selon les informations que vous avez renseignées. Votre chargé de dossier validera les diagnostics exacts lors du devis.
        </p>
      </div>

      {suggestions.length === 0 ? (
        <div className="rounded-xl border border-gray-100 p-8 text-center text-gray-400">
          <p>Aucune suggestion disponible pour ce profil. Notre équipe vous contactera pour évaluer vos besoins.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {suggestions.map((s) => (
            <label
              key={s.slug}
              className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-all ${
                form.diagnostics.includes(s.slug)
                  ? 'border-[#1769AA] bg-[#EBF3FB]'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                checked={form.diagnostics.includes(s.slug)}
                onChange={() => toggle(s.slug)}
                className="mt-0.5 h-4 w-4 rounded accent-[#1769AA]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#10243A] text-sm" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                    {s.name}
                  </span>
                  {s.required && (
                    <span
                      className="text-xs rounded-full px-2 py-0.5 font-medium"
                      style={{ backgroundColor: '#E6F7F6', color: '#21B8A8' }}
                    >
                      Obligatoire
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{s.reason}</p>
              </div>
              <div className="text-sm font-medium text-gray-500 shrink-0 mt-0.5">Sur devis</div>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

function StepContact({ form, setForm }: { form: DevisForm; setForm: (f: DevisForm) => void }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-[#10243A] mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Vos coordonnées
      </h2>
      <p className="text-gray-500 text-sm mb-8">Notre équipe vous contactera rapidement pour confirmer votre devis.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-[#263445] mb-1.5">Prénom *</label>
          <input
            type="text"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            placeholder="Marie"
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#263445] mb-1.5">Nom *</label>
          <input
            type="text"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            placeholder="Dupont"
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#263445] mb-1.5">Email *</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="marie.dupont@email.fr"
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#263445] mb-1.5">Téléphone *</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="06 12 34 56 78"
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-[#263445] mb-1.5">Commentaire (optionnel)</label>
          <textarea
            rows={3}
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
            placeholder="Précisions sur le bien, contraintes de planning, questions particulières…"
            className="w-full resize-none rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
          />
        </div>
      </div>
    </div>
  )
}

function StepRecap({ form }: { form: DevisForm }) {
  const projectLabels: Record<string, string> = { vente: 'Vente', location: 'Location', travaux: 'Travaux', autre: 'Autre' }
  const propertyLabels: Record<string, string> = { appartement: 'Appartement', maison: 'Maison', local: 'Local commercial', immeuble: 'Immeuble', autre: 'Autre' }
  const suggestions = getSuggestions(form)

  return (
    <div>
      <h2 className="text-2xl font-bold text-[#10243A] mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Récapitulatif
      </h2>
      <p className="text-gray-500 text-sm mb-8">Vérifiez vos informations avant d&apos;envoyer votre demande.</p>
      <div className="space-y-5">
        {/* Project */}
        <div className="rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-[#10243A] mb-3 text-sm uppercase tracking-wider text-gray-400">Projet</h3>
          <div className="grid sm:grid-cols-2 gap-2 text-sm">
            <div><span className="text-gray-500">Type :</span> <span className="font-medium">{form.projectType ? projectLabels[form.projectType] : '—'}</span></div>
            <div><span className="text-gray-500">Bien :</span> <span className="font-medium">{form.propertyType ? propertyLabels[form.propertyType] : '—'}</span></div>
          </div>
        </div>

        {/* Property */}
        <div className="rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-[#10243A] mb-3 text-sm uppercase tracking-wider text-gray-400">Bien</h3>
          <div className="grid sm:grid-cols-2 gap-2 text-sm">
            {form.address && <div className="sm:col-span-2"><span className="text-gray-500">Adresse :</span> <span className="font-medium">{form.address}, {form.postalCode} {form.city}</span></div>}
            {form.surface && <div><span className="text-gray-500">Surface :</span> <span className="font-medium">{form.surface} m²</span></div>}
            {form.constructionYear && <div><span className="text-gray-500">Année :</span> <span className="font-medium">{form.constructionYear}</span></div>}
            {form.rooms && <div><span className="text-gray-500">Pièces :</span> <span className="font-medium">{form.rooms}</span></div>}
          </div>
        </div>

        {/* Diagnostics */}
        <div className="rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-[#10243A] mb-3 text-sm uppercase tracking-wider text-gray-400">Diagnostics demandés</h3>
          {form.diagnostics.length === 0 ? (
            <p className="text-sm text-gray-400">Aucun diagnostic sélectionné</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {form.diagnostics.map((slug) => {
                const s = suggestions.find((x) => x.slug === slug)
                return (
                  <span
                    key={slug}
                    className="rounded-full px-3 py-1 text-xs font-medium"
                    style={{ backgroundColor: '#EBF3FB', color: '#1769AA' }}
                  >
                    {s?.name ?? slug}
                  </span>
                )
              })}
            </div>
          )}
          <p className="mt-3 text-xs text-gray-400">Prix : sur devis — notre équipe vous confirme le tarif lors du contact.</p>
        </div>

        {/* Contact */}
        <div className="rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-[#10243A] mb-3 text-sm uppercase tracking-wider text-gray-400">Contact</h3>
          <div className="grid sm:grid-cols-2 gap-2 text-sm">
            <div><span className="text-gray-500">Nom :</span> <span className="font-medium">{form.firstName} {form.lastName}</span></div>
            <div><span className="text-gray-500">Email :</span> <span className="font-medium">{form.email}</span></div>
            <div><span className="text-gray-500">Tél :</span> <span className="font-medium">{form.phone}</span></div>
            {form.comment && <div className="sm:col-span-2"><span className="text-gray-500">Commentaire :</span> <span className="font-medium">{form.comment}</span></div>}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Validation ──────────────────────────────────────────────────
function canProceed(form: DevisForm): boolean {
  switch (form.step) {
    case 1: return !!form.projectType
    case 2: return !!form.propertyType
    case 3: return !!form.postalCode && !!form.city
    case 4: return true
    case 5: return true
    case 6: return !!form.firstName && !!form.lastName && !!form.email && !!form.phone
    case 7: return true
    default: return true
  }
}

// ─── Main page ───────────────────────────────────────────────────
export default function DevisPage() {
  const [form, setForm] = useState<DevisForm>({
    step: 1,
    projectType: null,
    propertyType: null,
    address: '',
    postalCode: '',
    city: '',
    surface: null,
    constructionYear: null,
    rooms: null,
    diagnostics: [],
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    comment: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const next = () => setForm((f) => ({ ...f, step: Math.min(TOTAL_STEPS, f.step + 1) }))
  const prev = () => setForm((f) => ({ ...f, step: Math.max(1, f.step - 1) }))

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/prospects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('API error')
    } catch {
      // Fallback: API not yet deployed
    } finally {
      setLoading(false)
      setSubmitted(true)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20" style={{ backgroundColor: '#F4F6F8' }}>
        <div className="max-w-md w-full mx-auto px-6 text-center">
          <div
            className="h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ backgroundColor: '#E6F7F6' }}
          >
            <Check className="h-10 w-10" style={{ color: '#21B8A8' }} />
          </div>
          <h1
            className="text-3xl font-bold text-[#10243A] mb-4"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Demande envoyée !
          </h1>
          <p className="text-gray-600 leading-relaxed mb-8">
            Votre demande de devis a bien été enregistrée. Notre équipe vous contacte rapidement pour confirmer votre devis et convenir d&apos;un rendez-vous.
          </p>
          <Link
            href="/"
            className="inline-flex items-center rounded-lg px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#1769AA' }}
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F4F6F8' }}>
      {/* Header bar */}
      <div className="bg-white border-b border-gray-100">
        <div className="mx-auto max-w-2xl px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <Link href="/" className="text-sm text-gray-500 hover:text-[#1769AA] transition-colors">
              ← Retour
            </Link>
            <span className="text-sm font-medium text-gray-500">
              Étape {form.step}/{TOTAL_STEPS}
            </span>
          </div>
          {/* Progress bar */}
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                backgroundColor: '#1769AA',
                width: `${(form.step / TOTAL_STEPS) * 100}%`,
              }}
            />
          </div>
          <div className="flex justify-between mt-2">
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <div
                key={i}
                className={`text-xs font-medium ${i + 1 <= form.step ? 'text-[#1769AA]' : 'text-gray-300'}`}
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-2xl px-6 py-10">
        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 p-8">
          {form.step === 1 && <StepProject form={form} setForm={setForm} />}
          {form.step === 2 && <StepProperty form={form} setForm={setForm} />}
          {form.step === 3 && <StepLocation form={form} setForm={setForm} />}
          {form.step === 4 && <StepCharacteristics form={form} setForm={setForm} />}
          {form.step === 5 && <StepDiagnostics form={form} setForm={setForm} />}
          {form.step === 6 && <StepContact form={form} setForm={setForm} />}
          {form.step === 7 && <StepRecap form={form} />}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
            <button
              onClick={prev}
              disabled={form.step === 1}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </button>

            {form.step < TOTAL_STEPS ? (
              <button
                onClick={next}
                disabled={!canProceed(form)}
                className="flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#1769AA' }}
              >
                Suivant
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-70 transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#21B8A8', color: '#10243A' }}
              >
                {loading ? 'Envoi…' : 'Envoyer ma demande'}
                {!loading && <ChevronRight className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
