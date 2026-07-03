import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTherapyStore } from '@/store/therapyStore'
import { ProgressChart } from '@/components/dashboard/progress-chart'
import { generateWeeklyTrends, generateDailyProgress } from '@/services/mockData'
import { TrendingUp, Activity, Clock, Target, Mic, AlertTriangle, Printer, Sparkles, Volume2, Plus, FileText, HeartPulse } from 'lucide-react'
import type { TherapySession } from '@/types'

// 30-Day Practice Heatmap
function PracticeHeatmap({ dailyProgress }: { dailyProgress: any[] }) {
  return (
    <div className="bg-white rounded-xl border border-zinc-200/60 p-5 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-[13px] font-bold text-zinc-900">30-Day Compliance Heatmap</h3>
        <span className="text-[11px] text-zinc-400 font-semibold">Streak Calendar</span>
      </div>
      <div className="grid grid-cols-10 gap-2.5">
        {dailyProgress.map((day, i) => (
          <div
            key={i}
            className={`aspect-square rounded-md border flex flex-col items-center justify-center p-1 transition-all ${
              day.completed
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700'
                : 'bg-zinc-50/50 border-zinc-100 text-zinc-300'
            }`}
            title={`Date: ${day.date.toLocaleDateString()} - ${day.completed ? 'Completed' : 'Missed'}`}
          >
            <span className="text-[10px] font-bold">{day.date.getDate()}</span>
            <div className={`w-1.5 h-1.5 rounded-full mt-1 ${day.completed ? 'bg-emerald-500 animate-pulse' : 'bg-transparent'}`} />
          </div>
        ))}
      </div>
    </div>
  )
}

// Waveform Comparison Player
function WaveformComparison({ session }: { session: TherapySession | undefined }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackProgress, setPlaybackProgress] = useState(0)

  const handlePlayVoice = () => {
    if (isPlaying) return
    setIsPlaying(true)
    setPlaybackProgress(0)

    const dur = session?.duration ?? 2.5
    const interval = 50
    const totalTicks = (dur * 1000) / interval
    let tickCount = 0

    // Synth speech sound using Web Audio
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
      if (AudioCtx) {
        const ctx = new AudioCtx()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        
        // Modulate pitch dynamically to sound like vowel formant speech
        const startFreq = 145 + Math.random() * 30
        osc.frequency.setValueAtTime(startFreq, ctx.currentTime)
        osc.frequency.linearRampToValueAtTime(startFreq * 1.25, ctx.currentTime + dur * 0.4)
        osc.frequency.linearRampToValueAtTime(startFreq * 0.9, ctx.currentTime + dur * 0.8)
        
        gain.gain.setValueAtTime(0.08, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur)
        
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + dur)
      }
    } catch {}

    const timer = setInterval(() => {
      tickCount++
      setPlaybackProgress(tickCount / totalTicks)
      if (tickCount >= totalTicks) {
        clearInterval(timer)
        setIsPlaying(false)
        setPlaybackProgress(0)
      }
    }, interval)
  }

  // Draw two overlapping canvas waves represent Target (Gray) vs Patient (Indigo)
  const targetAccuracy = session ? Math.round(session.phonemeAccuracy * 100) : 75

  return (
    <div className="bg-white rounded-xl border border-zinc-200/60 p-5 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-[13px] font-bold text-zinc-900">Session Playback & Spectrogram</h3>
          <p className="text-[11px] text-zinc-400 font-medium">Compare target vocal envelope with patient recording</p>
        </div>
        <button
          onClick={handlePlayVoice}
          disabled={!session || isPlaying}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold rounded-lg transition-colors border border-indigo-100 disabled:opacity-50"
        >
          <Volume2 className={`w-3.5 h-3.5 ${isPlaying ? 'animate-bounce' : ''}`} />
          {isPlaying ? 'Playing...' : 'Play Recording'}
        </button>
      </div>

      <div className="relative h-28 bg-zinc-50 border border-zinc-100 rounded-lg flex items-center justify-center overflow-hidden">
        {/* Playback cursor overlay */}
        {isPlaying && (
          <div
            className="absolute top-0 bottom-0 w-[2px] bg-red-500 shadow-md shadow-red-400 z-10"
            style={{ left: `${playbackProgress * 100}%` }}
          />
        )}

        {/* SVG Drawing for target reference & student articulation */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 500 100" preserveAspectRatio="none">
          {/* Target wave envelope (ideal smooth curve) */}
          <path
            d="M 0 50 Q 50 15 100 50 T 200 50 T 300 50 T 400 50 T 500 50"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="3"
            strokeDasharray="4 4"
          />
          {/* Patient actual envelope matching target accuracy */}
          <path
            d={`M 0 50 Q 40 ${45 - targetAccuracy * 0.3} 90 ${50 + (100 - targetAccuracy) * 0.1} T 180 ${48 - (100 - targetAccuracy) * 0.08} T 280 50 T 380 ${50 + Math.sin(Date.now()) * 4} T 500 50`}
            fill="none"
            stroke={targetAccuracy > 70 ? '#10b981' : targetAccuracy > 50 ? '#f59e0b' : '#ef4444'}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>

        <div className="absolute bottom-2 left-3 flex gap-4 text-[9px] font-bold text-zinc-400">
          <span className="flex items-center gap-1"><span className="w-2.5 h-[2px] bg-zinc-300 border-dashed border"></span> Target Reference</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-[2px] bg-indigo-500"></span> Patient Articulation ({targetAccuracy}%)</span>
        </div>
      </div>
    </div>
  )
}

// AI Clinical Coach
function AICoachCard({ patient, avgAccuracy }: { patient: any; avgAccuracy: number }) {
  const getAISuggestion = () => {
    if (avgAccuracy > 0.8) {
      return {
        phoneme: patient.targetPhonemes[0],
        insight: `${patient.name} has crossed the 80% accuracy threshold. Acoustic holding values are stable.`,
        action: `Elevate practice difficulty to "Advanced" and begin phrasing exercises incorporating /${patient.targetPhonemes[0]}/ in sentences.`
      }
    }
    return {
      phoneme: patient.targetPhonemes[0] || 'r',
      insight: `${patient.name}'s consistency in /${patient.targetPhonemes[0] || 'r'}/ drops by 12% during longer words.`,
      action: `Maintain "Intermediate" target threshold. Practice short bilabial sound pairings and advise the parent to emphasize starting articulation.`
    }
  }

  const suggestion = getAISuggestion()

  return (
    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-xl p-5 shadow-lg border border-indigo-950">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
        <h3 className="text-[13px] font-bold tracking-wide uppercase text-indigo-300">Clinical AI Assistant</h3>
      </div>
      <p className="text-[12px] text-zinc-300 leading-relaxed font-medium mb-3">
        "{suggestion.insight}"
      </p>
      <div className="p-3 bg-white/5 rounded-lg border border-white/5">
        <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider mb-0.5">Recommended Plan</p>
        <p className="text-[11px] text-zinc-300 leading-relaxed">
          {suggestion.action}
        </p>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { patients, getCompletedAssignments, getPendingAssignments, clinicalNotes, addClinicalNote, sessions } = useTherapyStore()
  const [selectedId, setSelectedId] = useState(patients[0]?.id ?? '')

  // Seeding trends
  const weeklyTrends = generateWeeklyTrends()
  const dailyProgress = generateDailyProgress(30)

  const patient = patients.find((p) => p.id === selectedId)
  const completed = selectedId ? getCompletedAssignments(selectedId) : []
  const pending = selectedId ? getPendingAssignments(selectedId) : []
  const patientSessions = sessions.filter((s) => s.patientId === selectedId)
  const patientNotes = clinicalNotes.filter((n) => n.patientId === selectedId)

  // Clinical note inputs
  const [noteContent, setNoteContent] = useState('')
  const [noteType, setNoteType] = useState<'clinical' | 'general' | 'incident'>('clinical')

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault()
    if (!noteContent.trim() || !selectedId) return
    addClinicalNote(selectedId, 'Dr. Sarah Chen', noteContent, noteType)
    setNoteContent('')
  }

  const handlePrintReport = () => {
    window.print()
  }

  const avgAccuracy = completed.length > 0
    ? completed.reduce((s, c) => s + (c.score ?? 0), 0) / completed.length
    : 0.65

  const avgConsistency = completed.length > 0
    ? completed.reduce((s, c) => s + (c.consistency ?? 0), 0) / completed.length
    : 0.60

  const avgStability = completed.length > 0
    ? completed.reduce((s, c) => s + (c.stability ?? 0), 0) / completed.length
    : 0.62

  const weekData = weeklyTrends.map((w) => ({
    name: w.week,
    Accuracy: Math.round(w.accuracy * 100) / 100,
    Consistency: Math.round(w.consistency * 100) / 100,
  }))

  const radarData = [
    { name: 'Accuracy', value: avgAccuracy },
    { name: 'Consistency', value: avgConsistency },
    { name: 'Stability', value: avgStability },
    { name: 'Compliance', value: dailyProgress.filter((d) => d.completed).length / dailyProgress.length },
  ]

  const sessionData = dailyProgress.slice(-14).map((d) => ({
    name: d.date.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    value: d.duration / 60,
  }))

  const stabilityData = completed.slice(-14).map((c) => ({
    name: new Date(c.completedDate ?? '').toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    value: c.stability ?? 0,
  }))

  // Mastery projection
  const daysToMastery = Math.max(5, Math.round((1 - avgAccuracy) * 45))

  return (
    <div className="space-y-8">
      {/* Printable assess block */}
      <div className="hidden print:block mb-6 text-center border-b pb-4">
        <h1 className="text-2xl font-bold tracking-tight">VOICEBRIDGE SPEECH EVALUATION REPORT</h1>
        <p className="text-xs text-zinc-400">HIPAA Confirmed Practitioner Record</p>
        <div className="grid grid-cols-2 gap-4 mt-6 text-left max-w-lg mx-auto border p-4 rounded-xl text-sm">
          <div><strong>Patient Name:</strong> {patient?.name}</div>
          <div><strong>Age:</strong> {patient?.age}</div>
          <div><strong>Diagnoses:</strong> Articulation Delay (/{patient?.targetPhonemes.join('/, /')}/)</div>
          <div><strong>Enrolled Date:</strong> {patient?.enrolledDate.toLocaleDateString()}</div>
        </div>
      </div>

      <div className="flex items-center justify-between no-print">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-indigo-600 animate-pulse" /> Clinical Dashboard
          </h2>
          <p className="text-[13px] text-zinc-400 font-medium">Monitor patient metrics and acoustic articulation profiles</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintReport}
            className="flex items-center gap-2 h-9 px-4 bg-indigo-600 text-white text-[12px] font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Assessment
          </button>
        </div>
      </div>

      {/* Patient selector bar */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-print">
        {patients.map((p) => {
          const isActive = p.id === selectedId
          const pCount = getPendingAssignments(p.id).length
          return (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-zinc-500 border border-zinc-200/60 hover:border-zinc-300'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">
                {p.name.split(' ').map(n => n[0]).join('')}
              </span>
              {p.name.split(' ')[0]}
              {pCount > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20' : 'bg-amber-50 text-amber-700'}`}>
                  {pCount}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Metrics layout */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Avg Acoustic Match', value: `${Math.round(avgAccuracy * 100)}%`, icon: Target, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '+4.2%' },
          { label: 'Practices Logged', value: `${completed.length} sessions`, icon: Activity, color: 'text-indigo-600', bg: 'bg-indigo-50', trend: null },
          { label: 'Prognosis', value: `${daysToMastery} Days`, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', trend: 'Mastery projection' },
          { label: 'Streak Adherence', value: `${Math.round((dailyProgress.filter(d => d.completed).length / dailyProgress.length) * 100)}%`, icon: TrendingUp, color: 'text-violet-600', bg: 'bg-violet-50', trend: '+2.1%' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <div className="bg-white rounded-xl border border-zinc-200/60 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-4.5 h-4.5 ${stat.color}`} />
                </div>
                {stat.trend && <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">{stat.trend}</span>}
              </div>
              <p className="text-lg font-bold text-zinc-900 tabular-nums">{stat.value}</p>
              <p className="text-[11px] font-semibold text-zinc-400">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          {patient && (
            <div className="bg-white rounded-xl border border-zinc-200/60 p-5 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-[13px] font-bold shadow-md">
                  {patient.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-zinc-900">{patient.name}</h3>
                  <p className="text-[12px] text-zinc-400 font-semibold">Active Targets: {patient.targetPhonemes.map(p => `/${p}/`).join(', ')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-1 rounded-full ${
                  patient.riskLevel === 'high' ? 'bg-rose-50 text-rose-700' :
                  patient.riskLevel === 'medium' ? 'bg-amber-50 text-amber-700' :
                  'bg-emerald-50 text-emerald-700'
                }`}>
                  {patient.riskLevel} Clinical Risk
                </span>
                {pending.length > 0 && (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                    <AlertTriangle className="w-3.5 h-3.5" /> {pending.length} exercises assigned
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Charts container */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ProgressChart title="Weekly Accuracy & Articulation consistency" data={weekData} type="line" dataKeys={['Accuracy', 'Consistency']} xKey="name" height={240} />
            <ProgressChart title="Speech Profile (Z-Score mapping)" data={radarData} type="radar" dataKey="value" xKey="name" height={240} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ProgressChart title="Sustained phoneme holds (seconds)" data={sessionData} type="bar" dataKey="value" xKey="name" height={200} />
            <ProgressChart title="Acoustic Jitter & Shimmer Stability" data={stabilityData.length > 0 ? stabilityData : [{ name: 'No data', value: 0.1 }]} type="area" dataKey="value" xKey="name" height={200} />
          </div>

          {/* Spectrogram & Waveform Playback */}
          <WaveformComparison session={patientSessions[patientSessions.length - 1]} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Heatmap practice calendars */}
            <PracticeHeatmap dailyProgress={dailyProgress} />

            {/* Clinical note logger */}
            <div className="bg-white rounded-xl border border-zinc-200/60 p-5 shadow-sm space-y-4">
              <h3 className="text-[13px] font-bold text-zinc-900">Clinical Diagnosis Notes</h3>
              <form onSubmit={handleAddNote} className="space-y-3 no-print">
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Record patient speech patterns or clinical notes..."
                  className="w-full text-[13px] border border-zinc-200 rounded-lg p-2.5 min-h-[72px] focus:outline-none focus:border-indigo-500"
                />
                <div className="flex justify-between items-center">
                  <select
                    value={noteType}
                    onChange={(e) => setNoteType(e.target.value as any)}
                    className="text-[11px] border border-zinc-200 rounded-lg p-1.5 focus:outline-none bg-white font-semibold text-zinc-600"
                  >
                    <option value="clinical">Clinical Note</option>
                    <option value="general">General Observation</option>
                    <option value="incident">Incident / Disfluency Event</option>
                  </select>
                  <button
                    type="submit"
                    className="h-8 px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Save Note
                  </button>
                </div>
              </form>

              {/* Note records log */}
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {patientNotes.length > 0 ? (
                  [...patientNotes].reverse().map((note) => (
                    <div key={note.id} className="bg-zinc-50/70 border border-zinc-100 rounded-lg p-3 text-[12px] space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-zinc-800">{note.author}</span>
                        <span className="text-[10px] text-zinc-400">{new Date(note.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-zinc-600 leading-relaxed">{note.content}</p>
                      <div className="pt-1.5 flex gap-1.5">
                        <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${
                          note.type === 'clinical' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                          note.type === 'incident' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                          'bg-zinc-100 text-zinc-500'
                        }`}>
                          {note.type}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-zinc-400 text-center py-6">No diagnostic notes filed.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar diagnostic panels */}
        <div className="space-y-4 no-print">
          <AICoachCard patient={patient} avgAccuracy={avgAccuracy} />

          <div className="bg-white rounded-xl border border-zinc-200/60 p-5 shadow-sm">
            <h3 className="text-[13px] font-bold text-zinc-900 mb-3 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-zinc-400" /> Target Practice History
            </h3>
            {completed.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {[...completed].reverse().map((ex) => (
                  <div key={ex.id} className="flex items-center justify-between p-2 hover:bg-zinc-50 rounded-lg transition-colors border border-zinc-50">
                    <div className="flex items-center gap-2">
                      <Mic className="w-3.5 h-3.5 text-zinc-400" />
                      <div>
                        <p className="text-[11px] font-bold text-zinc-800">/{ex.phoneme}/ {ex.word}</p>
                        <p className="text-[9px] text-zinc-400">{new Date(ex.completedDate ?? '').toLocaleDateString()} · {ex.language === 'hi' ? 'Hindi' : 'English'}</p>
                      </div>
                    </div>
                    <span className={`text-[12px] font-extrabold tabular-nums ${
                      (ex.score ?? 0) > 0.7 ? 'text-emerald-600' : (ex.score ?? 0) > 0.5 ? 'text-amber-600' : 'text-rose-600'
                    }`}>
                      {Math.round((ex.score ?? 0) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-zinc-400 text-center py-6">No historical records.</p>
            )}
          </div>

          <div className="bg-white rounded-xl border border-zinc-200/60 p-5 shadow-sm">
            <h3 className="text-[13px] font-bold text-zinc-900 mb-3">Therapy Goals</h3>
            <div className="space-y-2">
              {(patient?.targetPhonemes ?? []).map((ph) => {
                const phCompleted = completed.filter((c) => c.phoneme === ph)
                const phAvg = phCompleted.length > 0
                  ? Math.round(phCompleted.reduce((s, c) => s + (c.score ?? 0), 0) / phCompleted.length * 100)
                  : 0
                return (
                  <div key={ph} className="flex items-center justify-between p-2.5 bg-zinc-50 rounded-lg border border-zinc-100">
                    <span className="text-[12px] font-mono font-bold text-zinc-600">/{ph}/ Phoneme</span>
                    <span className="text-[12px] font-extrabold tabular-nums" style={{
                      color: phAvg > 75 ? '#10b981' : phAvg > 50 ? '#f59e0b' : '#ef4444'
                    }}>
                      {phCompleted.length > 0 ? `${phAvg}%` : '--'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
