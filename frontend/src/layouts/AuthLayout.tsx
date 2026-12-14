import { motion, useReducedMotion } from 'motion/react'
import { Outlet, useLocation } from 'react-router-dom'
import { BrandPanel, MobileBrandHeader } from '@/components/auth/BrandPanel'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { BRAND_CSS_VARS } from '@/utils/brand'

export default function AuthLayout() {
  const { pathname } = useLocation()
  const reduceMotion = useReducedMotion()

  return (
    <div
      style={BRAND_CSS_VARS}
      className="min-h-screen bg-background lg:grid lg:grid-cols-[5fr_6fr]"
    >
      <BrandPanel />

      <div className="flex min-h-screen flex-col bg-muted/40">
        <div className="flex items-center justify-between gap-4 p-4 sm:p-6">
          <div className="min-w-0 lg:hidden">
            <MobileBrandHeader />
          </div>
          <div className="ml-auto shrink-0">
            <ThemeToggle />
          </div>
        </div>

        <main className="flex flex-1 items-center justify-center px-4 pb-10 sm:px-6">
          <motion.div
            key={pathname}
            className="w-full max-w-md"
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}