import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import { useTherapyStore } from '@/store/therapyStore'
import { Mic, ArrowRight, Sparkles, Shield, Activity, Loader2 } from 'lucide-react'

const demoUsers = [
  { id: 't1', name: 'Dr. Sarah Chen', email: 'sarah@voicebridge.com', role: 'therapist' as const, label: 'Therapist', tag: 'Clinical Dashboard' },
  { id: 'par1', name: 'Neha Sharma', email: 'neha@voicebridge.com', role: 'parent' as const, label: 'Parent', tag: 'Parent Portal' },
  { id: 'c1', name: 'Aarav Sharma', email: 'aarav@voicebridge.com', role: 'child' as const, label: 'Child', tag: 'Speech Game' },
]

const PHONEME_EXAMPLES: Record<string, { word: string; hint: string }> = {
  r: { word: 'rabbit', hint: 'Growl like a tiger: rrrrrabbit' },
  s: { word: 'sun', hint: 'Hiss like a snake: sssssun' },
  sh: { word: 'ship', hint: 'Quiet like a whisper: shhhhip' },
  th: { word: 'thumb', hint: 'Stick your tongue out: thhhhumb' },
  p: { word: 'pen', hint: 'Pop like a bubble: p-p-p-pen' },
  b: { word: 'ball', hint: 'Buzz like a bee: b-b-b-ball' },
  m: { word: 'moon', hint: 'Hum like a song: mmmmmoon' },
  l: { word: 'lion', hint: 'Lift your tongue: lllllion' },
  k: { word: 'cat', hint: 'Click your throat: k-k-cat' },
  g: { word: 'goat', hint: 'Gurgle like water: g-g-goat' },
  ch: { word: 'chair', hint: 'Choo-choo train: ch-ch-chair' },
  j: { word: 'jump', hint: 'Bounce like a ball: j-j-jump' },
}

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const assignExercises = useTherapyStore((s) => s.assignExercises)
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleLogin = (userId: string) => {
    setLoadingId(userId)
    const user = demoUsers.find((u) => u.id === userId)
    if (!user) return

    if (user.role === 'therapist') {
      const patients = useTherapyStore.getState().patients
      patients.forEach((p) => {
        const exercises = p.targetPhonemes.slice(0, 3).map((ph) => {
          const ex = PHONEME_EXAMPLES[ph]
          return { phoneme: ph, word: ex?.word ?? `${ph}...`, hint: ex?.hint ?? `Practice the /${ph}/ sound` }
        })
        assignExercises(p.id, exercises)
      })
    }

    setTimeout(() => {
      login({ id: user.id, name: user.name, email: user.email, role: user.role })
      navigate('/', { replace: true })
    }, 300)
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex">
      <div className="hidden lg:flex w-[480px] bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-10 flex-col relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="relative z-10 flex flex-col h-full">
          <div className="flex items-center gap-2.5 mb-12">
            <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">Voice<span className="font-light opacity-70">Bridge</span></span>
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <h1 className="text-white text-[32px] font-bold leading-tight tracking-tight mb-4">
              Clinical speech therapy<br />
              <span className="text-indigo-200">beyond the clinic.</span>
            </h1>
            <p className="text-indigo-200/80 text-[15px] leading-relaxed mb-10 max-w-sm">
              AI-powered platform for continuous home rehabilitation. Real-time voice analysis, progress tracking, and therapist oversight.
            </p>
            <div className="space-y-4">
              {[
                { icon: Activity, text: 'Real-time voice analysis with Web Audio API' },
                { icon: Shield, text: 'On-device processing — privacy first' },
                { icon: Sparkles, text: 'Adaptive exercises with instant feedback' },
              ].map((f, i) => (
                <motion.div
                  key={f.text}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center backdrop-blur-sm">
                    <f.icon className="w-4 h-4 text-indigo-200" />
                  </div>
                  <span className="text-white/80 text-[13px]">{f.text}</span>
                </motion.div>
              ))}
            </div>
          </div>
          <p className="text-indigo-300/50 text-[11px] text-center">HIPAA-compliant · On-device processing · 2026</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-sm">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <span className="text-zinc-900 font-bold text-lg tracking-tight">Voice<span className="font-light text-zinc-400">Bridge</span></span>
          </div>

          <div className="mb-8">
            <h2 className="text-[22px] font-bold text-zinc-900 tracking-tight mb-1">Welcome</h2>
            <p className="text-[14px] text-zinc-400">Select your role to enter the platform</p>
          </div>

          <div className="space-y-3">
            {demoUsers.map((user, i) => (
              <motion.button
                key={user.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                onClick={() => handleLogin(user.id)}
                disabled={loadingId === user.id}
                className="w-full group"
              >
                <div className="flex items-center gap-4 p-4 rounded-xl border border-zinc-200/60 bg-white hover:border-zinc-300 hover:shadow-sm transition-all duration-200">
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center text-sm font-bold text-zinc-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                    {loadingId === user.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      user.name.split(' ').map(n => n[0]).join('')
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-[14px] font-semibold text-zinc-900">{user.name}</p>
                    <p className="text-[12px] text-zinc-400">{user.label} · {user.tag}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-500 transition-colors" />
                </div>
              </motion.button>
            ))}
          </div>

          <p className="text-[11px] text-zinc-300 text-center mt-8">Demo mode · No authentication required</p>
        </motion.div>
      </div>
    </div>
  )
}
