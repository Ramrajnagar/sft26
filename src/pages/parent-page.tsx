import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTherapyStore } from '@/store/therapyStore'
import { generateDailyProgress } from '@/services/mockData'
import { ProgressChart } from '@/components/dashboard/progress-chart'
import { Star, Trophy, Download, Bell, CheckCircle2, Clock, Target, Mic, Sparkles, Calendar, Plus, MapPin, Heart } from 'lucide-react'

function PhonemeBadge({ phoneme }: { phoneme: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-mono font-semibold border border-indigo-100">
      /{phoneme}/
    </span>
  )
}

// Reward stickers definition
const ALL_AVAILABLE_STICKERS = [
  { id: 'st1', title: 'First Flight', description: 'Started the voice rocket game', icon: '🚀', category: 'Game' },
  { id: 'st2', title: 'Phoneme Starter', description: 'Completed first /r/ exercise', icon: '⭐', category: 'Therapy' },
  { id: 'st3', title: 'Practice Pioneer', description: '5-day practice streak', icon: '🏆', category: 'Streak' },
  { id: 'st4', title: 'Golden Throat', description: 'Got a 95%+ acoustic score', icon: '👑', category: 'Accuracy' },
  { id: 'st5', title: 'Word Wizard', description: 'Mastered 10 target words', icon: '🧙‍♂️', category: 'Practice' },
  { id: 'st6', title: 'Language Scholar', description: 'Completed Hindi & English targets', icon: '📚', category: 'Multilingual' },
]

export function ParentPage() {
  const { patients, getCompletedAssignments, getPendingAssignments, bookings, addBooking, stickers, unlockSticker } = useTherapyStore()
  const progress = generateDailyProgress(30)

  const childId = patients[0]?.id ?? ''
  const child = patients.find((p) => p.id === childId)
  const completed = getCompletedAssignments(childId)
  const pending = getPendingAssignments(childId)

  // Booking forms
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [bookingDate, setBookingDate] = useState('')
  const [bookingTime, setBookingTime] = useState('10:00')
  const [bookingNotes, setBookingNotes] = useState('')

  // Reminders config
  const [reminderTime, setReminderTime] = useState('17:30')
  const [reminderDays, setReminderDays] = useState<string[]>(['Mon', 'Wed', 'Fri'])
  const [showReminderAlert, setShowReminderAlert] = useState(false)

  const handleBookSession = (e: React.FormEvent) => {
    e.preventDefault()
    if (!bookingDate || !childId) return
    const dateTime = new Date(`${bookingDate}T${bookingTime}`)
    addBooking(childId, dateTime, bookingNotes)
    setBookingNotes('')
    setShowBookingModal(false)
  }

  const handleSaveReminder = () => {
    setShowReminderAlert(true)
    setTimeout(() => setShowReminderAlert(false), 3000)
    
    // Unlock sticker for setting up reminders!
    unlockSticker('Practice Pioneer', 'trophy')
  }

  const toggleDay = (day: string) => {
    setReminderDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    )
  }

  const weekData = Array.from({ length: 8 }, (_, i) => ({
    name: `Week ${i + 1}`,
    accuracy: Math.min(1, 0.45 + i * 0.045 + (completed.length > i ? 0.08 : 0)),
    duration: Math.round(180 + i * 18 + Math.random() * 60),
  }))

  const avgScore = completed.length > 0
    ? completed.reduce((s, c) => s + (c.score ?? 0), 0) / completed.length
    : 0.65

  const latestExercises = [...completed].reverse().slice(0, 5)

  const phonemeBreakdown = completed.reduce<Record<string, { total: number; sum: number }>>((acc, ex) => {
    if (!acc[ex.phoneme]) acc[ex.phoneme] = { total: 0, sum: 0 }
    acc[ex.phoneme].total++
    acc[ex.phoneme].sum += ex.score ?? 0
    return acc
  }, {})

  return (
    <div className="space-y-8">
      {/* Printable template */}
      <div className="hidden print:block mb-8 text-center border-b pb-4">
        <h1 className="text-2xl font-bold">VOICEBRIDGE PARENT REPORT SUMMARY</h1>
        <p className="text-xs text-zinc-400">Encourage and monitor your child's home rehabilitation progress</p>
        <div className="mt-4 p-4 border rounded-xl bg-zinc-50/50 text-sm max-w-md mx-auto text-left">
          <div><strong>Child Name:</strong> {child?.name}</div>
          <div><strong>Age:</strong> {child?.age}</div>
          <div><strong>Daily Practice Compliance:</strong> {progress.filter(d => d.completed).length}/30 Days</div>
          <div><strong>Overall Accuracy Match:</strong> {Math.round(avgScore * 100)}%</div>
        </div>
      </div>

      <div className="flex items-center justify-between no-print">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight flex items-center gap-2">
            <Heart className="w-5 h-5 text-indigo-600 fill-indigo-100" /> Parent Portal
          </h2>
          <p className="text-[13px] text-zinc-400 font-medium font-sans">Engage in continuous home support and check progress reports</p>
        </div>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 h-9 px-4 border border-zinc-200 text-zinc-600 text-[12px] font-semibold rounded-xl hover:bg-zinc-50 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export Report
        </button>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200/60 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 border-b border-zinc-100 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-base font-bold shadow-md">
              {child?.name?.split(' ').map(n => n[0]).join('') || 'A'}
            </div>
            <div>
              <h3 className="text-[17px] font-bold text-zinc-900">{child?.name || 'Aarav'}</h3>
              <p className="text-[12px] text-zinc-400 font-semibold">
                Age {child?.age || 7} &middot; Target Sound Path: {child?.targetPhonemes.map(p => `/${p}/`).join(', ')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:ml-auto">
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-700 text-[12px] font-bold rounded-full border border-amber-100 shadow-sm">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {progress.filter(d => d.completed).length}-day practice streak
            </span>
          </div>
        </div>

        {/* Metrics breakdown */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Completed', value: `${completed.length} exercises`, icon: Mic, color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { label: 'Acoustic Match', value: `${Math.round(avgScore * 100)}%`, icon: Target, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Pending Tasks', value: `${pending.length} assigned`, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: 'Sound Consistency', value: completed.length > 0 ? `${Math.round(completed.reduce((s, c) => s + (c.consistency ?? 0), 0) / completed.length * 100)}%` : '62%', icon: Sparkles, color: 'text-violet-600', bg: 'bg-violet-50' },
          ].map((stat) => (
            <div key={stat.label} className="bg-zinc-50/70 border border-zinc-100 rounded-xl p-3.5 shadow-sm">
              <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center mb-2`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <p className="text-lg font-bold text-zinc-900 tabular-nums">{stat.value}</p>
              <p className="text-[11px] text-zinc-400 font-semibold">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ProgressChart
            title="Weekly Articulation Accuracy Trend"
            data={weekData}
            type="area"
            dataKey="accuracy"
            xKey="name"
            height={220}
          />

          {/* Sticker Rewards cabinet */}
          <div className="bg-white rounded-xl border border-zinc-200/60 p-5 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[13px] font-bold text-zinc-900 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" /> Virtual Sticker Cabinet
              </h3>
              <span className="text-[11px] text-zinc-400 font-bold">Unlocking Rewards</span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {ALL_AVAILABLE_STICKERS.map((sticker) => {
                // Check if unlocked
                const isUnlocked = stickers.some(s => s.title === sticker.title)
                return (
                  <div
                    key={sticker.id}
                    className={`border rounded-xl p-3.5 flex flex-col items-center text-center transition-all ${
                      isUnlocked
                        ? 'bg-zinc-50 border-zinc-200/80 shadow-sm'
                        : 'bg-zinc-50/30 border-dashed border-zinc-200 opacity-60'
                    }`}
                  >
                    <span className="text-2xl mb-1.5 block">{isUnlocked ? sticker.icon : '🔒'}</span>
                    <h4 className="text-[12px] font-bold text-zinc-900 leading-tight">{sticker.title}</h4>
                    <p className="text-[10px] text-zinc-400 mt-1 leading-normal">{sticker.description}</p>
                    <span className={`text-[8px] font-extrabold uppercase mt-2.5 px-1.5 py-0.5 rounded-full ${
                      isUnlocked ? 'bg-indigo-50 text-indigo-700' : 'bg-zinc-200 text-zinc-500'
                    }`}>
                      {sticker.category}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-zinc-200/60 overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-zinc-900">Historical Exercises Completed</h3>
              <span className="text-[11px] text-zinc-400 font-semibold">{latestExercises.length} sessions</span>
            </div>
            {latestExercises.length > 0 ? (
              <div className="divide-y divide-zinc-50">
                {latestExercises.map((ex, i) => (
                  <motion.div
                    key={ex.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-center justify-between px-5 py-3 hover:bg-zinc-50/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-[12px] font-bold text-zinc-800">
                          <PhonemeBadge phoneme={ex.phoneme} /> {ex.word}
                        </p>
                        <p className="text-[10px] text-zinc-400 font-medium">
                          Completed: {new Date(ex.completedDate ?? '').toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                          {ex.duration ? ` · duration: ${ex.duration.toFixed(1)}s` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-bold text-emerald-600 tabular-nums">
                        {Math.round((ex.score ?? 0) * 100)}% Match
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-[12px] text-zinc-400 text-center py-8">No practice history recorded yet.</p>
            )}
          </div>
        </div>

        {/* Side panels */}
        <div className="space-y-4 no-print">
          {/* Scheduling Reminders */}
          <div className="bg-white rounded-xl border border-zinc-200/60 p-5 shadow-sm space-y-4">
            <h3 className="text-[13px] font-bold text-zinc-900 flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-indigo-600" /> Daily Reminders Scheduler
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-zinc-400 block mb-1 uppercase tracking-wide">Reminder Time</label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full text-sm border border-zinc-200 rounded-lg p-2 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-400 block mb-1 uppercase tracking-wide">Practice Days</label>
                <div className="flex justify-between gap-1">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                    const isSelected = reminderDays.includes(day)
                    return (
                      <button
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={`text-[10px] font-bold py-1.5 flex-1 rounded-lg border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-500 hover:bg-zinc-100'
                        }`}
                      >
                        {day[0]}
                      </button>
                    )
                  })}
                </div>
              </div>

              <button
                onClick={handleSaveReminder}
                className="w-full h-9 bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                Save Schedule
              </button>

              <AnimatePresence>
                {showReminderAlert && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="p-2.5 bg-emerald-50 text-emerald-800 text-[11px] rounded-lg border border-emerald-100 text-center font-bold flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Reminders scheduled for {reminderTime}!
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Book Therapist calendar slot list */}
          <div className="bg-white rounded-xl border border-zinc-200/60 p-5 shadow-sm space-y-4">
            <h3 className="text-[13px] font-bold text-zinc-900 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-indigo-600" /> Teletherapy Booking
            </h3>

            {/* List current appointments */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-zinc-400 block uppercase tracking-wide">Appointments</label>
              {bookings.length > 0 ? (
                bookings.map(b => (
                  <div key={b.id} className="border border-zinc-100 rounded-lg p-2.5 bg-zinc-50/50 text-[12px] space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-zinc-700">Dr. Sarah Chen</span>
                      <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${
                        b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {b.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 font-semibold">
                      {new Date(b.dateTime).toLocaleDateString()} at {new Date(b.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {b.notes && <p className="text-[11px] text-zinc-400 italic">"{b.notes}"</p>}
                  </div>
                ))
              ) : (
                <p className="text-[11px] text-zinc-400 italic">No appointments scheduled.</p>
              )}
            </div>

            <button
              onClick={() => setShowBookingModal(true)}
              className="w-full h-9 border border-dashed border-zinc-200 hover:border-zinc-300 text-zinc-500 hover:text-zinc-700 text-[12px] font-semibold rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Book Session
            </button>
          </div>

          <div className="bg-white rounded-xl border border-zinc-200/60 p-5 shadow-sm">
            <h3 className="text-[13px] font-bold text-zinc-900 mb-3">Target Phoneme Distribution</h3>
            {Object.keys(phonemeBreakdown).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(phonemeBreakdown).map(([ph, data]) => {
                  const pct = Math.round((data.sum / data.total) * 100)
                  return (
                    <div key={ph}>
                      <div className="flex items-center justify-between mb-1">
                        <PhonemeBadge phoneme={ph} />
                        <span className="text-[11px] font-bold text-zinc-700 tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[9px] text-zinc-400 mt-0.5 font-semibold">{data.total} attempts logged</p>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-[11px] text-zinc-400 text-center py-4">No analysis metrics recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Booking Form Dialog Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in no-print">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl max-w-sm w-full p-6 border border-zinc-200 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-[14px] font-bold text-zinc-950">Book Teletherapy Appointment</h3>
              <button 
                onClick={() => setShowBookingModal(false)}
                className="text-[11px] text-zinc-400 hover:text-zinc-600 font-bold cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleBookSession} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full text-xs border border-zinc-200 rounded-lg p-2 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Time</label>
                <input
                  type="time"
                  required
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full text-xs border border-zinc-200 rounded-lg p-2 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Clinic Notes / Focus</label>
                <textarea
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder="E.g. Focus on /r/ ending sounds..."
                  className="w-full text-xs border border-zinc-200 rounded-lg p-2 focus:outline-none focus:border-indigo-500 min-h-[50px]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2 text-[10px] text-zinc-400 font-semibold">
                <MapPin className="w-3.5 h-3.5 text-zinc-300" />
                <span>Remote Video Call (Zoom/Bridge Meet)</span>
              </div>

              <button
                type="submit"
                className="w-full h-9 bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold rounded-lg transition-colors flex items-center justify-center cursor-pointer shadow-sm"
              >
                Confirm Appointment Request
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
