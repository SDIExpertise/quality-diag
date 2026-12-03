export const colors = {
  nightBlue: '#10243A',
  professionalBlue: '#1769AA',
  turquoise: '#21B8A8',
  white: '#FFFFFF',
  lightGray: '#F4F6F8',
  darkGray: '#263445',
} as const

export const fonts = {
  sans: "'Inter', system-ui, -apple-system, sans-serif",
  display: "'Plus Jakarta Sans', system-ui, sans-serif",
} as const

export const typography = {
  h1: 'font-display text-4xl font-bold tracking-tight lg:text-5xl',
  h2: 'font-display text-3xl font-semibold tracking-tight',
  h3: 'font-display text-2xl font-semibold',
  h4: 'font-display text-xl font-semibold',
  body: 'text-base leading-relaxed',
  small: 'text-sm leading-relaxed',
  muted: 'text-sm text-muted-foreground',
} as const

export type ColorToken = keyof typeof colors
export type TypographyToken = keyof typeof typography
