import { z } from 'zod'

const nonEmpty = (field: string) => z.string().min(2, `${field} requis`)
const frenchPhone = z
  .string()
  .regex(/^(?:\+33|0)[1-9](?:[\s.-]?\d{2}){4}$/, 'Téléphone invalide')
const postalCode = z.string().regex(/^\d{5}$/, 'Code postal invalide')

export const quoteSchema = z.object({
  projet: z.enum(['vente', 'location', 'travaux', 'professionnel']),
  bien: z.enum(['maison', 'appartement', 'local', 'autre']),
  surface: z.coerce.number().positive('Surface invalide'),
  anneeConstruction: z.coerce
    .number()
    .int()
    .gte(1700)
    .lte(new Date().getFullYear())
    .optional()
    .or(z.literal(undefined)),
  precisions: z.string().max(2000).optional(),
  adresse: nonEmpty('Adresse'),
  codePostal: postalCode,
  ville: nonEmpty('Ville'),
  infos: z.string().max(2000).optional(),
  prenom: nonEmpty('Prénom'),
  nom: nonEmpty('Nom'),
  email: z.string().email(),
  telephone: frenchPhone,
  message: z.string().max(4000).optional(),
  consentement: z.literal(true, { message: 'Consentement requis' }),
})

export const contactSchema = z.object({
  nom: nonEmpty('Nom'),
  email: z.string().email(),
  telephone: frenchPhone.optional().or(z.literal('')),
  sujet: nonEmpty('Sujet'),
  adresseBien: z.string().max(500).optional(),
  message: nonEmpty('Message').max(4000),
  consentement: z.literal(true, { message: 'Consentement requis' }),
})

export const appointmentSchema = z.object({
  agence: nonEmpty('Agence'),
  prestation: nonEmpty('Prestation'),
  dateSouhaitee: z.string(),
  creneau: z.string(),
  prenom: nonEmpty('Prénom'),
  nom: nonEmpty('Nom'),
  email: z.string().email(),
  telephone: frenchPhone,
  consentement: z.literal(true),
})

export type QuotePayload = z.infer<typeof quoteSchema>
export type ContactPayload = z.infer<typeof contactSchema>
export type AppointmentPayload = z.infer<typeof appointmentSchema>
