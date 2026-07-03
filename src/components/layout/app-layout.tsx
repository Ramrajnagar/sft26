import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import type { Variants } from 'framer-motion'
import { Sidebar } from './sidebar'
import { Header } from './header'
import { cn } from '@/utils/cn'

const pageVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.2 } },
}

export function AppLayout() {
  const [collapsed] = useState(false)
  const location = useLocation()

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <Sidebar collapsed={collapsed} />
      <div className={cn('transition-all duration-250 ease-out', collapsed ? 'ml-18' : 'ml-60')}>
        <Header />
        <main className="p-6 lg:p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
