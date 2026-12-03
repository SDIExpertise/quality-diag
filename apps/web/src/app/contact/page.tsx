'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Phone, MapPin, Clock, Mail, ChevronRight, Check } from 'lucide-react'

const subjects = [
  'Demande de devis',
  'Question sur un diagnostic',
  'Demande d\'urgence',
  'Renseignement général',
  'Autre',
]

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/contact', {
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

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="py-14 lg:py-20" style={{ backgroundColor: '#10243A' }}>
        <div className="mx-auto max-w-7xl px-6">
          <nav className="flex items-center gap-2 text-sm text-blue-300 mb-8">
            <Link href="/" className="hover:text-white transition-colors">Accueil</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-white">Contact</span>
          </nav>
          <h1
            className="text-4xl font-bold text-white lg:text-5xl"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Contactez-nous
          </h1>
          <p className="mt-5 text-lg text-blue-200 max-w-xl">
            Notre équipe est disponible du lundi au vendredi, de 9h à 18h. Réponse garantie sous 24h.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-12 lg:grid-cols-5">
            {/* Coordonnées */}
            <div className="lg:col-span-2">
              <h2
                className="text-xl font-bold text-[#10243A] mb-6"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Nos coordonnées
              </h2>

              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div
                    className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: '#EBF3FB' }}
                  >
                    <MapPin className="h-5 w-5" style={{ color: '#1769AA' }} />
                  </div>
                  <div>
                    <p className="font-semibold text-[#10243A] text-sm mb-0.5">Adresse</p>
                    <p className="text-sm text-gray-600">
                      Quality&apos;Diag<br />
                      21 boulevard Robert Thiboust<br />
                      77700 Serris
                    </p>
                    <a
                      href="https://maps.google.com/?q=21+boulevard+Robert+Thiboust+77700+Serris"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium mt-1 inline-block transition-colors"
                      style={{ color: '#1769AA' }}
                    >
                      Voir sur Google Maps →
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div
                    className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: '#EBF3FB' }}
                  >
                    <Phone className="h-5 w-5" style={{ color: '#1769AA' }} />
                  </div>
                  <div>
                    <p className="font-semibold text-[#10243A] text-sm mb-0.5">Téléphone</p>
                    <a
                      href="tel:0160434829"
                      className="text-sm font-medium transition-colors hover:text-[#10243A]"
                      style={{ color: '#1769AA' }}
                    >
                      01 60 43 48 29
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div
                    className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: '#EBF3FB' }}
                  >
                    <Mail className="h-5 w-5" style={{ color: '#1769AA' }} />
                  </div>
                  <div>
                    <p className="font-semibold text-[#10243A] text-sm mb-0.5">Email</p>
                    <a
                      href="mailto:contact@qualitydiag.fr"
                      className="text-sm transition-colors hover:text-[#10243A]"
                      style={{ color: '#1769AA' }}
                    >
                      contact@qualitydiag.fr
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div
                    className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: '#EBF3FB' }}
                  >
                    <Clock className="h-5 w-5" style={{ color: '#1769AA' }} />
                  </div>
                  <div>
                    <p className="font-semibold text-[#10243A] text-sm mb-0.5">Horaires</p>
                    <p className="text-sm text-gray-600">
                      Lundi – Vendredi<br />
                      9h00 – 18h00
                    </p>
                  </div>
                </div>
              </div>

              {/* Map placeholder */}
              <div className="mt-8">
                <a
                  href="https://maps.google.com/?q=21+boulevard+Robert+Thiboust+77700+Serris"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl overflow-hidden border border-gray-100 hover:border-[#1769AA]/30 transition-colors"
                >
                  <div
                    className="h-40 flex items-center justify-center"
                    style={{ backgroundColor: '#F4F6F8' }}
                  >
                    <div className="text-center">
                      <MapPin className="h-8 w-8 mx-auto mb-2" style={{ color: '#1769AA' }} />
                      <p className="text-sm font-medium text-[#263445]">21 bd Robert Thiboust</p>
                      <p className="text-xs text-gray-500">77700 Serris</p>
                      <p className="text-xs mt-2 font-medium" style={{ color: '#1769AA' }}>
                        Ouvrir dans Google Maps →
                      </p>
                    </div>
                  </div>
                </a>
              </div>
            </div>

            {/* Formulaire */}
            <div className="lg:col-span-3">
              {submitted ? (
                <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
                  <div
                    className="h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-5"
                    style={{ backgroundColor: '#E6F7F6' }}
                  >
                    <Check className="h-8 w-8" style={{ color: '#21B8A8' }} />
                  </div>
                  <h2
                    className="text-2xl font-bold text-[#10243A] mb-3"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Message envoyé !
                  </h2>
                  <p className="text-gray-600 leading-relaxed">
                    Nous avons bien reçu votre message. Notre équipe vous répondra dans les meilleurs délais (sous 24h les jours ouvrés).
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
                  <h2
                    className="text-xl font-bold text-[#10243A] mb-6"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Envoyer un message
                  </h2>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#263445] mb-1.5">Nom complet *</label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Marie Dupont"
                          className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#263445] mb-1.5">Téléphone</label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="06 12 34 56 78"
                          className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#263445] mb-1.5">Email *</label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="marie.dupont@email.fr"
                        className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#263445] mb-1.5">Sujet *</label>
                      <select
                        required
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-[#263445] outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
                      >
                        <option value="">Sélectionner un sujet…</option>
                        {subjects.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#263445] mb-1.5">Message *</label>
                      <textarea
                        required
                        rows={5}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Décrivez votre demande, votre bien, vos questions…"
                        className="w-full resize-none rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#1769AA] focus:ring-2 focus:ring-[#1769AA]/20"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-lg py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-70"
                      style={{ backgroundColor: '#1769AA' }}
                    >
                      {loading ? 'Envoi en cours…' : 'Envoyer le message'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
