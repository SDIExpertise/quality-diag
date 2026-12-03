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
  role: Role
  isActive: boolean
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
  description: string
  isActive: boolean
  basePrice?: number
}

export interface QuoteDto {
  id: string
  number: string
  customer: CustomerDto
  property?: PropertyDto
  status: string
  total: number
  validUntil?: string
  createdAt: string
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

export interface InvoiceDto {
  id: string
  number: string
  customer: CustomerDto
  status: string
  total: number
  paidAmount: number
  dueDate?: string
  createdAt: string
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
}
