import { Bot, Ticket, Users } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { BRAND } from '@/utils/brand'

const FEATURES = [
  {
    icon: Ticket,
    text: 'Track every request from first report to resolution',
  },
  { icon: Bot, text: 'AI assistant for quick troubleshooting' },
  {
    icon: Users,
    text: 'Dedicated workspaces for customers, employees and admins',
  },
]

interface FloatingBlobProps {
  className: string
  color: string
  duration: number
}

function FloatingBlob({ className, color, duration }: FloatingBlobProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      aria-hidden="true"
      className={className}
      style={{ background: color }}
      animate={reduceMotion ? undefined : { y: [0, -18, 0] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

// Desktop brand side of the split-screen layout.
export function BrandPanel() {
  const { colors } = BRAND

  return (
    <aside
      className="relative hidden overflow-hidden text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:p-12"
      style={{
        background: `linear-gradient(150deg, ${colors.navyDark} 0%, ${colors.navy} 58%, #1d3a7a 100%)`,
      }}
    >
      {/* Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <FloatingBlob
        className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full opacity-25 blur-3xl"
        color={colors.green}
        duration={9}
      />
      <FloatingBlob
        className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full opacity-20 blur-3xl"
        color={colors.greenLight}
        duration={11}
      />

      {/* Logo */}
      <div className="relative">
        <div className="inline-flex rounded-2xl bg-white p-3 shadow-2xl shadow-black/30">
          <img
            src={BRAND.logo}
            alt={`${BRAND.company} logo`}
            className="h-auto w-44"
          />
        </div>
      </div>

      {/* Message */}
      <div className="relative max-w-md space-y-8">
        <div className="space-y-3">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            {BRAND.name}
          </h2>
          <p
            className="text-lg font-medium"
            style={{ color: colors.greenLight }}
          >
            {BRAND.tagline}
          </p>
        </div>

        <ul className="space-y-4">
          {FEATURES.map((feature) => (
            <li key={feature.text} className="flex items-start gap-3">
              <span
                className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg"
                style={{ background: 'rgba(255,255,255,0.12)' }}
              >
                <feature.icon
                  className="size-4"
                  style={{ color: colors.greenLight }}
                />
              </span>
              <span className="text-sm leading-relaxed text-white/80">
                {feature.text}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-white/50">{BRAND.company}</p>
    </aside>
  )
}

// Compact brand header shown above the form on tablet and mobile.
export function MobileBrandHeader() {
  return (
    <div className="flex items-center gap-3">
      <img
        src={BRAND.logo}
        alt={`${BRAND.company} logo`}
        className="size-12 shrink-0 rounded-xl border bg-white object-contain p-0.5 shadow-sm"
      />
      <div className="min-w-0">
        <p className="truncate text-base font-semibold">{BRAND.name}</p>
        <p
          className="truncate text-xs font-medium"
          style={{ color: BRAND.colors.greenDark }}
        >
          {BRAND.tagline}
        </p>
      </div>
    </div>
  )
}