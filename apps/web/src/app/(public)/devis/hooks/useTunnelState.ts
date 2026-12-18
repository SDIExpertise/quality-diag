'use client'

import { useEffect, useReducer } from 'react'
import type { EligibleDiagnostic, EstimateItem, PackRecommendationDto } from '@/lib/api/quoteSession'
import type { HoldResult, BookingResult } from '@/lib/api/booking'

const STORAGE_KEY = 'qd_tunnel_v3'

/* ──────────────────────── State shape ──────────────────────── */

export interface Step01State {
  projectType: 'SALE' | 'RENT' | 'RENOVATION' | 'OTHER' | ''
  fullAddress: string
  banFeatureId: string | null
  communeInseeCode: string | null
  communeId: string | null
  communeName: string
  postalCode: string
  coverageStatus: 'unchecked' | 'checking' | 'covered' | 'uncovered'
  propertyType: 'MAISON' | 'APPARTEMENT' | 'LOCAL' | 'AUTRE' | ''
  surface: string
  buildYear: string
  notes: string
}

export interface Step02State {
  eligibleDiagnostics: EligibleDiagnostic[]
  selectedSlugs: string[]
  packRecommendations: PackRecommendationDto[]
  selectedPackSlug: string | null
  estimateItems: EstimateItem[]
  subtotalCents: number
  totalCents: number
  isFirm: boolean
  caveats: string[]
  estimateLoading: boolean
}

export interface Step03State {
  paymentMode: 'MANUAL' | 'ONLINE'
  firstName: string
  lastName: string
  email: string
  phone: string
  consent: boolean
  holdResult: HoldResult | null
  bookingResult: BookingResult | null
}

export interface TunnelState {
  step: 1 | 2 | 3
  sessionCreated: boolean
  sessionExpired: boolean
  step01: Step01State
  step02: Step02State
  step03: Step03State
}

/* ──────────────────────── Actions ──────────────────────── */

export type TunnelAction =
  | { type: 'SET_STEP'; payload: 1 | 2 | 3 }
  | { type: 'UPDATE_STEP01'; payload: Partial<Step01State> }
  | { type: 'UPDATE_STEP02'; payload: Partial<Step02State> }
  | { type: 'UPDATE_STEP03'; payload: Partial<Step03State> }
  | { type: 'SESSION_CREATED' }
  | { type: 'SESSION_EXPIRED' }
  | { type: 'RESET' }

/* ──────────────────────── Defaults ──────────────────────── */

const defaultStep01: Step01State = {
  projectType: '',
  fullAddress: '',
  banFeatureId: null,
  communeInseeCode: null,
  communeId: null,
  communeName: '',
  postalCode: '',
  coverageStatus: 'unchecked',
  propertyType: '',
  surface: '',
  buildYear: '',
  notes: '',
}

const defaultStep02: Step02State = {
  eligibleDiagnostics: [],
  selectedSlugs: [],
  packRecommendations: [],
  selectedPackSlug: null,
  estimateItems: [],
  subtotalCents: 0,
  totalCents: 0,
  isFirm: true,
  caveats: [],
  estimateLoading: false,
}

const defaultStep03: Step03State = {
  paymentMode: 'MANUAL',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  consent: false,
  holdResult: null,
  bookingResult: null,
}

const initialState: TunnelState = {
  step: 1,
  sessionCreated: false,
  sessionExpired: false,
  step01: defaultStep01,
  step02: defaultStep02,
  step03: defaultStep03,
}

/* ──────────────────────── Reducer ──────────────────────── */

function reducer(state: TunnelState, action: TunnelAction): TunnelState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, step: action.payload }
    case 'UPDATE_STEP01':
      return { ...state, step01: { ...state.step01, ...action.payload } }
    case 'UPDATE_STEP02':
      return { ...state, step02: { ...state.step02, ...action.payload } }
    case 'UPDATE_STEP03':
      return { ...state, step03: { ...state.step03, ...action.payload } }
    case 'SESSION_CREATED':
      return { ...state, sessionCreated: true, sessionExpired: false }
    case 'SESSION_EXPIRED':
      return {
        ...initialState,
        sessionExpired: true,
      }
    case 'RESET':
      return initialState
    default:
      return state
  }
}

/* ──────────────────────── Persistence helpers ──────────────────────── */

type PersistedState = {
  step: 1 | 2 | 3
  sessionCreated: boolean
  step01: Step01State
  step02: Pick<Step02State, 'selectedSlugs' | 'selectedPackSlug' | 'totalCents' | 'subtotalCents'>
  step03: Pick<Step03State, 'paymentMode' | 'firstName' | 'lastName' | 'email' | 'phone' | 'consent'>
}

function persist(state: TunnelState): void {
  try {
    const payload: PersistedState = {
      step: state.step,
      sessionCreated: state.sessionCreated,
      step01: state.step01,
      // Don't persist large arrays (eligibleDiagnostics, packRecommendations, estimateItems)
      step02: {
        selectedSlugs: state.step02.selectedSlugs,
        selectedPackSlug: state.step02.selectedPackSlug,
        totalCents: state.step02.totalCents,
        subtotalCents: state.step02.subtotalCents,
      },
      step03: {
        paymentMode: state.step03.paymentMode,
        firstName: state.step03.firstName,
        lastName: state.step03.lastName,
        email: state.step03.email,
        phone: state.step03.phone,
        consent: state.step03.consent,
      },
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // noop
  }
}

function restore(): Partial<TunnelState> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const saved = JSON.parse(raw) as Partial<PersistedState>
    return {
      step: saved.sessionCreated ? (saved.step ?? 1) : 1,
      sessionCreated: saved.sessionCreated ?? false,
      step01: { ...defaultStep01, ...(saved.step01 ?? {}) },
      step02: { ...defaultStep02, ...(saved.step02 ?? {}) },
      step03: { ...defaultStep03, ...(saved.step03 ?? {}) },
    }
  } catch {
    return null
  }
}

/* ──────────────────────── Hook ──────────────────────── */

export function useTunnelState() {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => {
    if (typeof window === 'undefined') return init
    const saved = restore()
    return saved ? { ...init, ...saved } : init
  })

  // Persist on every state change
  useEffect(() => {
    persist(state)
  }, [state])

  return { state, dispatch }
}
