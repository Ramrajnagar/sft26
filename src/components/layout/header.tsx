import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import { useTherapyStore } from '@/store/therapyStore'
import { Wifi, WifiOff, RefreshCw, Eye, Type } from 'lucide-react'

export function Header() {
  const user = useAuthStore((s) => s.user)
  const { isOnline, setOnlineStatus, offlineQueue } = useTherapyStore()
  
  const [showAccessMenu, setShowAccessMenu] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md')
  const [showSyncSuccess, setShowSyncSuccess] = useState(false)

  // Apply Accessibility Classes on Document Element
  useEffect(() => {
    const root = document.documentElement
    if (highContrast) {
      root.classList.add('high-contrast')
    } else {
      root.classList.remove('high-contrast')
    }
  }, [highContrast])

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-size', fontSize)
  }, [fontSize])

  const handleToggleSync = () => {
    const nextStatus = !isOnline
    setOnlineStatus(nextStatus)
    if (nextStatus && offlineQueue.sessions.length > 0) {
      setShowSyncSuccess(true)
      setTimeout(() => setShowSyncSuccess(false), 3500)
    }
  }

  return (
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-zinc-200/50 flex items-center justify-between px-6 sticky top-0 z-30 no-print">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-[14px] font-bold text-zinc-900 tracking-tight">
            {user?.name ? `${user.name.split(' ')[0]}'s Workspace` : 'VoiceBridge Hub'}
          </h1>
          <p className="text-[11px] text-zinc-400 font-semibold leading-none mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Sync alert banner */}
        {showSyncSuccess && (
          <div className="hidden md:flex items-center gap-1.5 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl animate-fade-in">
            <RefreshCw className="w-3 h-3 animate-spin" /> Batch data synced to server!
          </div>
        )}

        {/* Online / Offline Sync Controller */}
        <button
          onClick={handleToggleSync}
          className={`flex items-center gap-1.5 h-8 px-3 rounded-lg text-[11px] font-bold transition-all border shadow-sm cursor-pointer ${
            isOnline
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
              : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
          }`}
          title={isOnline ? 'Online - click to simulate offline' : 'Offline - click to sync'}
          aria-label={isOnline ? 'Switch to offline mode' : 'Switch to online mode'}
        >
          {isOnline ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span className="hidden sm:inline">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-amber-600 animate-bounce" />
              <span className="hidden sm:inline">Offline {offlineQueue.sessions.length > 0 ? `(${offlineQueue.sessions.length} queue)` : ''}</span>
            </>
          )}
        </button>

        {/* Accessibility control button */}
        <div className="relative">
          <button
            onClick={() => setShowAccessMenu(!showAccessMenu)}
            className="w-8 h-8 rounded-lg flex items-center justify-center border border-zinc-200 hover:bg-zinc-50 transition-colors shadow-sm cursor-pointer"
            title="Accessibility settings"
            aria-label="Open accessibility menu"
          >
            <Eye className="w-4 h-4 text-zinc-500" strokeWidth={2} />
          </button>
          
          <AnimatePresence>
            {showAccessMenu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowAccessMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-48 bg-white border border-zinc-200 rounded-xl shadow-lg p-4 z-40 space-y-4 text-zinc-700 text-xs font-semibold"
                >
                  <h4 className="border-b pb-1.5 text-zinc-950 font-bold">Accessibility Tools</h4>
                  
                  {/* High contrast toggle */}
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> High Contrast</span>
                    <input
                      type="checkbox"
                      checked={highContrast}
                      onChange={(e) => setHighContrast(e.target.checked)}
                      className="w-4 h-4 accent-indigo-600 cursor-pointer"
                    />
                  </div>

                  {/* Font scale selector */}
                  <div className="space-y-1.5">
                    <span className="flex items-center gap-1.5"><Type className="w-3.5 h-3.5" /> Text Size</span>
                    <div className="flex bg-zinc-100 p-0.5 rounded-lg text-[10px]">
                      {(['sm', 'md', 'lg'] as const).map(size => (
                        <button
                          key={size}
                          onClick={() => setFontSize(size)}
                          className={`flex-1 py-1 rounded-md capitalize font-bold cursor-pointer ${fontSize === size ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
                        >
                          {size === 'md' ? 'Normal' : size}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <div className="h-6 w-px bg-zinc-200" />
        
        {/* User Card */}
        <div className="flex items-center gap-2 px-1 py-0.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-[11px] font-bold shadow-sm">
            {user?.name?.split(' ').map((n) => n[0]).join('').slice(0, 2) || 'U'}
          </div>
          <div className="hidden sm:block text-left leading-none">
            <p className="text-[12px] font-bold text-zinc-900 leading-tight">{user?.name || 'User'}</p>
            <p className="text-[10px] text-zinc-400 capitalize leading-none mt-0.5">{user?.role || 'user'}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
