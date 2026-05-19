/**
 * DCX Design System — programmatic tokens & class maps
 * Use in Astro components alongside CSS tokens in src/styles/
 */

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1440px',
} as const;

export const containerWidths = {
  narrow: 'max-w-[42rem]',
  content: 'max-w-3xl',
  default: 'max-w-6xl',
  wide: 'max-w-7xl',
  full: 'max-w-[90rem]',
} as const;

export const sectionSpacing = {
  sm: 'py-16 md:py-20',
  md: 'py-20 md:py-28',
  lg: 'py-24 md:py-32',
  xl: 'py-28 md:py-36',
} as const;

export const buttonBase =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-full focus-ring transition-luxury hover-scale disabled:opacity-50 disabled:pointer-events-none';

export const buttonVariants = {
  primary:
    'bg-violet text-white shadow-md shadow-violet/20 hover:bg-violet-dk hover:shadow-glow',
  secondary:
    'bg-white/[0.04] text-text-1 border border-border-2 hover:bg-white/[0.08] hover:border-border-accent',
  outline:
    'bg-transparent text-text-1 border border-border-2 hover:bg-white/[0.04] hover:border-border-accent',
  ghost:
    'bg-transparent text-violet-lt hover:text-text-1 hover:bg-white/[0.05]',
  subtle:
    'bg-violet-muted text-violet-lt border border-violet/20 hover:bg-violet/20 hover:border-violet/40',
} as const;

export const buttonSizes = {
  xs: 'px-3 py-1.5 text-xs',
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-2.5 text-[0.9375rem]',
  lg: 'px-8 py-3.5 text-lg',
} as const;

export const cardVariants = {
  default: 'rounded-card border border-border bg-card shadow-card',
  elevated: 'rounded-card border border-border-2 bg-card-2 shadow-md',
  glass:
    'rounded-card border border-border bg-card/80 backdrop-blur-xl shadow-card',
  outline: 'rounded-card border border-border-2 bg-transparent',
} as const;

export const cardPadding = {
  sm: 'p-5',
  md: 'p-6 md:p-8',
  lg: 'p-8 md:p-10',
} as const;

export const cardInteractive = 'hover-lift hover-border-glow hover:bg-card-hover';

/** Animation guidelines (reference) */
export const motion = {
  duration: { instant: 100, fast: 150, base: 250, slow: 400, slower: 600 },
  easing: {
    default: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
    out: 'cubic-bezier(0.16, 1, 0.3, 1)',
    inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  },
  principles: [
    'Prefer CSS transitions over JS — zero hydration cost',
    'Use transform and opacity for 60fps animations',
    'Keep durations under 400ms for UI feedback',
    'Always respect prefers-reduced-motion',
    'Subtle lift (2px) and border glow on cards — never bouncy unless celebratory',
  ],
} as const;

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;
export type CardVariant = keyof typeof cardVariants;
export type ContainerSize = keyof typeof containerWidths;
export type SectionSpacing = keyof typeof sectionSpacing;
