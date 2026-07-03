import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTherapyStore } from '@/store/therapyStore'
import { useAuthStore } from '@/store/authStore'
import { ArrowRight, Mic, Activity, TrendingUp, Users, Star, Clock, Target, Sparkles } from 'lucide-react'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } }
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }

export function HomePage() {
  const navigate = useNavigate()
  const { patients, getPendingAssignments, getCompletedAssignments } = useTherapyStore()
  const user = useAuthStore((s) => s.user)

  const totalPending = patients.reduce((sum, p) => sum + getPendingAssignments(p.id).length, 0)
  const totalCompleted = patients.reduce((sum, p) => sum + getCompletedAssignments(p.id).length, 0)
  const avgAccuracy = patients.reduce((sum, p) => {
    const c = getCompletedAssignments(p.id)
    return sum + (c.length > 0 ? c.reduce((s, ex) => s + (ex.score ?? 0), 0) / c.length : 0)
  }, 0) / Math.max(1, patients.length)

  const stats = [
    { label: 'Active Patients', value: patients.length.toString(), icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50', sub: 'Currently enrolled' },
    { label: 'Avg Accuracy', value: `${Math.round(avgAccuracy * 100)}%`, icon: Target, color: 'text-emerald-600', bg: 'bg-emerald-50', sub: 'Across all patients' },
    { label: 'Pending Exercises', value: totalPending.toString(), icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', sub: 'Awaiting practice' },
    { label: 'Completed', value: totalCompleted.toString(), icon: Sparkles, color: 'text-violet-600', bg: 'bg-violet-50', sub: 'Exercises done' },
  ]

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={item} className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-[22px] font-bold text-zinc-900 tracking-tight">
            Welcome back{user ? `, ${user.name.split(' ')[0]}` : ''}
          </h2>
          <p className="text-[14px] text-zinc-400">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/therapy')}
          className="flex items-center gap-2 h-11 px-6 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white text-[13px] font-semibold rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all shadow-sm shadow-indigo-200"
        >
          <Mic className="w-4 h-4" /> Start Therapy Session
        </motion.button>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-zinc-200/50 p-4 card-hover">
            <div className="flex items-center gap-3.5">
              <div className={`w-11 h-11 rounded-xl ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-lg font-bold text-zinc-900 tabular-nums">{stat.value}</p>
                <p className="text-[11px] font-medium text-zinc-400">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={item} className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-zinc-200/50 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-indigo-500" />
                <h3 className="text-[14px] font-semibold text-zinc-900">Patients</h3>
              </div>
              <button onClick={() => navigate('/dashboard')} className="text-[12px] font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                View Dashboard <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-zinc-50">
              {patients.map((p, i) => {
                const pending = getPendingAssignments(p.id).length
                const completed = getCompletedAssignments(p.id)
                const avg = completed.length > 0 ? Math.round(completed.reduce((s, ex) => s + (ex.score ?? 0), 0) / completed.length * 100) : 0
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-center justify-between px-6 py-4 hover:bg-zinc-50/70 transition-colors cursor-pointer group"
                    onClick={() => { useTherapyStore.getState().setSelectedPatient(p.id); navigate('/therapy') }}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-[12px] font-bold shadow-sm">
                        {p.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-[14px] font-semibold text-zinc-900">{p.name}</p>
                        <p className="text-[12px] text-zinc-400">
                          Age {p.age} · /{p.targetPhonemes.join(', /')}/
                          {avg > 0 && <span className="ml-2 text-emerald-600 font-medium">{avg}% avg</span>}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {pending > 0 && (
                        <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {pending} pending
                        </span>
                      )}
                      {pending === 0 && completed.length > 0 && (
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                          {completed.length} done
                        </span>
                      )}
                      <ArrowRight className="w-4 h-4 text-zinc-200 group-hover:text-zinc-400 transition-colors" />
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => navigate('/game')} className="bg-white rounded-xl border border-zinc-200/50 p-5 card-hover text-left group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mb-3 shadow-sm">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-[14px] font-bold text-zinc-900 mb-0.5">Speech Game</h3>
              <p className="text-[12px] text-zinc-400 mb-3">Voice-controlled rocket adventure</p>
              <span className="text-[12px] font-medium text-indigo-600 group-hover:text-indigo-700">Launch →
              </span>
            </button>
            <button onClick={() => navigate('/therapy')} className="bg-white rounded-xl border border-zinc-200/50 p-5 card-hover text-left group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center mb-3 shadow-sm">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-[14px] font-bold text-zinc-900 mb-0.5">Phoneme Practice</h3>
              <p className="text-[12px] text-zinc-400 mb-3">Real-time analysis & feedback</p>
              <span className="text-[12px] font-medium text-emerald-600 group-hover:text-emerald-700">Practice →
              </span>
            </button>
          </div>
        </motion.div>

        <motion.div variants={item} className="space-y-5">
          <div className="bg-white rounded-xl border border-zinc-200/50 p-5">
            <h3 className="text-[14px] font-semibold text-zinc-900 mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-500" /> Quick Actions
            </h3>
            <div className="space-y-2">
              {[
                { label: 'Assign Exercises', icon: Target, path: '/therapy', desc: 'Create patient exercises' },
                { label: 'View Dashboard', icon: TrendingUp, path: '/dashboard', desc: 'Clinical analytics' },
                { label: 'Parent Reports', icon: Users, path: '/parent', desc: 'Progress summaries' },
                { label: 'Speech Game', icon: Star, path: '/game', desc: 'Voice-controlled play' },
              ].map((action) => (
                <button
                  key={action.label}
                  onClick={() => navigate(action.path)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-50 transition-colors text-left group"
                >
                  <div className="w-9 h-9 rounded-lg bg-zinc-100 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                    <action.icon className="w-4 h-4 text-zinc-500 group-hover:text-indigo-600 transition-colors" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[13px] font-medium text-zinc-900">{action.label}</p>
                    <p className="text-[11px] text-zinc-400">{action.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-xl p-5 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            <div className="relative">
              <Sparkles className="w-6 h-6 mb-3 text-indigo-200" />
              <h3 className="text-[15px] font-bold mb-1">Daily Summary</h3>
              <p className="text-[12px] text-indigo-200 mb-4">
                {totalCompleted > 0
                  ? `${totalCompleted} exercises completed today`
                  : 'No exercises completed yet today'}
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-[12px]">
                  <span className="text-indigo-200">Patients active</span>
                  <span className="font-semibold">{patients.filter(p => getCompletedAssignments(p.id).length > 0).length}/{patients.length}</span>
                </div>
                <div className="flex justify-between text-[12px]">
                  <span className="text-indigo-200">Avg accuracy</span>
                  <span className="font-semibold">{Math.round(avgAccuracy * 100)}%</span>
                </div>
                <div className="flex justify-between text-[12px]">
                  <span className="text-indigo-200">Pending</span>
                  <span className="font-semibold">{totalPending}</span>
                </div>
              </div>
              {totalPending > 0 && (
                <button
                  onClick={() => navigate('/therapy')}
                  className="w-full mt-4 py-2 bg-white/15 hover:bg-white/25 text-white text-[12px] font-semibold rounded-lg transition-colors"
                >
                  Review Assignments
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
