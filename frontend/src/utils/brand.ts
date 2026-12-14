import type { CSSProperties } from 'react'
import logo from '@/assets/mayura-logo.png'

export const BRAND = {
  name: 'Mayura Support System',
  company: 'Mayura ElecTech',
  tagline: 'Engineering Smart Solutions',
  logo,
  colors: {
    navy: '#16296b',
    navyDark: '#0b1747',
    green: '#2f9e44',
    greenDark: '#27843a',
    greenDeep: '#1e6b2e',
    greenLight: '#6fd68a',
  },
} as const

// Exposed as CSS variables on the auth layout, so the auth pages can use
// classes like bg-(--brand-green-dark) without editing index.css.
export const BRAND_CSS_VARS = {
  '--brand-navy': BRAND.colors.navy,
  '--brand-navy-dark': BRAND.colors.navyDark,
  '--brand-green': BRAND.colors.green,
  '--brand-green-dark': BRAND.colors.greenDark,
  '--brand-green-deep': BRAND.colors.greenDeep,
  '--brand-green-light': BRAND.colors.greenLight,
} as CSSProperties