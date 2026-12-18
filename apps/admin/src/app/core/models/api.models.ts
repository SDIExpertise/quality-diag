export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

export type Role =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'COMMERCIAL'
  | 'SECRETAIRE'
  | 'DIAGNOSTIQUEUR'
  | 'COMPTA'

export interface UserDto {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  role: Role
  isActive: boolean
  lastLoginAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface SettingDto {
  id: string
  key: string
  value: string
  description?: string
  isPublic: boolean
}

export interface ProspectDto {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  source: string
  status: string
  assignedTo?: UserDto
  createdAt: string
}

export interface CustomerDto {
  id: string
  type: string
  firstName: string
  lastName: string
  company?: string
  email: string
  phone: string
  city: string
  postalCode: string
  createdAt: string
}

export interface PropertyDto {
  id: string
  customerId: string
  type: string
  addressLine1: string
  city: string
  postalCode: string
  surface?: number
  constructionYear?: number
  createdAt: string
}

export interface DiagnosticTypeDto {
  id: string
  slug: string
  name: string
  category: string
  description?: string
  legalBasis?: string
  durationMinutes?: number
  isActive: boolean
  sortOrder: number
  basePrice?: number
  createdAt?: string
  updatedAt?: string
}

export interface QuoteLineDto {
  id: string
  diagnosticTypeId?: string
  description: string
  quantity: number
  unitPrice: number
  vatRate: number
  total: number
  sortOrder: number
}

export interface QuoteDto {
  id: string
  number: string
  customerId: string
  customerName?: string
  customerEmail?: string
  propertyId?: string
  status: string
  subtotal?: number
  discountPercent?: number
  discountAmount?: number
  vatAmount?: number
  total: number
  notes?: string
  validUntil?: string
  sentAt?: string
  acceptedAt?: string
  version?: number
  lines?: QuoteLineDto[]
  createdAt: string
  updatedAt?: string
}

export interface AppointmentDto {
  id: string
  customer: CustomerDto
  diagnostician?: UserDto
  status: string
  scheduledAt: string
  durationMinutes: number
  city: string
  createdAt: string
}

export interface InterventionDto {
  id: string
  customer: CustomerDto
  diagnostician?: UserDto
  status: string
  scheduledAt?: string
  city: string
  createdAt: string
}

export interface InvoiceLineDto {
  id: string
  description: string
  quantity: number
  unitPrice: number
  vatRate: number
  total: number
}

export interface InvoicePaymentDto {
  id: string
  amount: number
  method: string
  reference?: string
  paidAt: string
}

export interface InvoiceDto {
  id: string
  number: string
  customerId?: string
  customerName?: string
  customerEmail?: string
  interventionId?: string
  quoteId?: string
  status: string
  subtotal?: number
  vatAmount?: number
  total: number
  paidAmount: number
  dueDate?: string
  sentAt?: string
  paidAt?: string
  notes?: string
  lines?: InvoiceLineDto[]
  payments?: InvoicePaymentDto[]
  createdAt: string
  updatedAt?: string
}

export interface NotificationDto {
  id: string
  type: string
  title: string
  body: string
  isRead: boolean
  createdAt: string
}

export interface DashboardStatsDto {
  newProspectsCount: number
  pendingQuotesCount: number
  acceptedQuotesCount: number
  upcomingAppointmentsCount: number
  completedInterventionsCount: number
  pendingReportsCount: number
  unpaidInvoicesCount: number
  unpaidInvoicesTotal: number
  confirmedBookingsCount?: number
  todayBookingsCount?: number
  pendingLeadsCount?: number
}

export type PageStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'

export interface CmsPageDto {
  id?: string
  slug: string
  title: string
  content?: string
  excerpt?: string
  status: PageStatus
  pageType?: string
  diagnosticTypeId?: string
  cityId?: string
  publishedAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface ArticleDto {
  id?: string
  slug: string
  title: string
  content?: string
  excerpt?: string
  coverImageUrl?: string
  status: PageStatus
  publishedAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface FaqDto {
  id?: string
  question: string
  answer: string
  category?: string
  diagnosticTypeId?: string
  isPublished: boolean
  sortOrder: number
}

export interface TestimonialDto {
  id?: string
  authorName: string
  authorRole?: string
  content: string
  rating?: number
  source?: string
  isPublished: boolean
  sortOrder: number
}

export interface CityDto {
  id?: string
  slug: string
  name: string
  postalCode?: string
  department?: string
  lat?: number
  lng?: number
  isActive: boolean
  sortOrder: number
}

export interface BookingAdminDto {
  bookingId: string
  reference: string
  status: string
  slotDate: string
  slotStart: string
  slotEnd: string
  customerName: string
  customerEmail: string
  customerPhone: string
  diagnostics: string[]
  totalEurCents: number
  confirmedAt: string
  internalNotes?: string
  assignedDiagnosticianId?: string
  assignedDiagnosticianName?: string
}

export interface DiagnosticianDto {
  id: string
  fullName: string
  email: string
  phone: string
  certifications: string[]
  isActive: boolean
}

export interface AvailabilityRuleDto {
  id: string
  dayOfWeek: number
  startTime: string
  endTime: string
  slotDurationMinutes: number
}

export interface BlockedSlotDto {
  id: string
  date: string
  startTime?: string
  endTime?: string
  reason?: string
  isFullDay: boolean
}

export interface LeadDto {
  id: string
  contactName: string
  companyName?: string
  email: string
  phone?: string
  message?: string
  status: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface QuoteSessionAdminDto {
  id: string
  publicToken: string
  projectType: string
  communeId?: string
  status: string
  currentStep?: string
  propertyDetails?: Record<string, unknown>
  selectedDiagSlugs?: string[]
  estimateSnapshot?: Record<string, unknown>
  contactDetails?: Record<string, unknown>
  expiresAt?: string
  createdAt: string
}

export interface PropertyCategoryDto {
  id: string
  alias: string
  name: string
  sortOrder: number
}

export interface AreaDto {
  id: string
  code: string
  label: string
  propertyCategoryId: string
  propertyCategoryAlias: string
  propertyCategoryName: string
  sortOrder: number
}

export interface PackDto {
  id?: string
  slug: string
  name: string
  sortOrder: number
  isActive: boolean
  diagnosticTypeIds: string[]
  createdAt?: string
}

export interface DiagnosticAreaPriceDto {
  id: string
  diagnosticTypeId: string
  areaId: string
  priceCents: number
  isActive: boolean
}

export interface DpeStandalonePriceDto {
  id: string
  minAreaSqm: number
  maxAreaSqm?: number
  priceCents: number
  label: string
  isActive: boolean
}

export interface AssainissementStandalonePriceDto {
  id: string
  propertyAlias: string
  minAreaSqm: number
  maxAreaSqm?: number
  priceCents: number
  label: string
  isActive: boolean
}
