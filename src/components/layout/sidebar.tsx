import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Gamepad2, LayoutDashboard, Users, Activity, Settings, Mic } from 'lucide-react'
import { cn } from '@/utils/cn'

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/game', icon: Gamepad2, label: 'Speech Game' },
  { to: '/therapy', icon: Activity, label: 'Therapy' },
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/parent', icon: Users, label: 'Parent Portal' },
]

const NavItems = ({ collapsed }: { collapsed: boolean }) => {
  const location = useLocation()

  return (
    <>
      {navItems.map((item) => {
        const isActive = location.pathname === item.to
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className="relative block px-3 py-1"
          >
            {isActive && (
              <motion.div
                layoutId="sidebar-active"
                className="absolute inset-0 bg-gradient-to-r from-indigo-50 to-transparent rounded-xl border border-indigo-100"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <div className="relative flex items-center gap-3 py-2">
              <div
                className={cn(
                  'w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200',
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                    : 'text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100'
                )}
              >
                <item.icon className="w-4.5 h-4.5" strokeWidth={1.5} />
              </div>
              {!collapsed && (
                <span
                  className={cn(
                    'text-sm font-medium transition-colors duration-200',
                    isActive ? 'text-indigo-700' : 'text-zinc-500'
                  )}
                >
                  {item.label}
                </span>
              )}
            </div>
          </NavLink>
        )
      })}
    </>
  )
}

interface SidebarProps {
  collapsed: boolean
}

export function Sidebar({ collapsed }: SidebarProps) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
      className="h-screen bg-white border-r border-zinc-200/70 flex flex-col fixed left-0 top-0 z-40 overflow-hidden"
    >
      <div className="flex items-center gap-3 h-16 px-4 border-b border-zinc-100 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shrink-0 shadow-sm">
          <Mic className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-baseline gap-0.5"
          >
            <span className="font-bold text-zinc-900 text-base tracking-tight">Voice</span>
            <span className="font-light text-zinc-400 text-base tracking-tight">Bridge</span>
          </motion.div>
        )}
      </div>

      <nav className="flex-1 py-4 space-y-0.5 overflow-y-auto">
        <NavItems collapsed={collapsed} />
      </nav>

      <div className="p-3 border-t border-zinc-100">
        <NavLink
          to="/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50 transition-all duration-200"
        >
          <div className="w-9 h-9 rounded-lg flex items-center justify-center">
            <Settings className="w-4.5 h-4.5" strokeWidth={1.5} />
          </div>
          {!collapsed && <span className="text-sm font-medium">Settings</span>}
        </NavLink>
      </div>
    </motion.aside>
  )
}
