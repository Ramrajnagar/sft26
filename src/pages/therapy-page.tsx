import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTherapyStore } from '@/store/therapyStore'
import { PhonemeAnalyzer } from '@/components/audio/phoneme-analyzer'
import { Mic, CheckCircle2, Clock, ArrowRight, Circle } from 'lucide-react'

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
  f: { word: 'fish', hint: 'Bite your lip: f-f-fish' },
  v: { word: 'van', hint: 'Buzz your lip: v-v-van' },
}

export function TherapyPage() {
  const {
    patients, selectedPatientId, setSelectedPatient,
    getPendingAssignments, assignExercises,
  } = useTherapyStore()

  const [activeAssignment, setActiveAssignment] = useState<string | null>(null)
  const [showAssignPanel, setShowAssignPanel] = useState(false)

  const patient = patients.find((p) => p.id === selectedPatientId) ?? patients[0]
  const pending = patient ? getPendingAssignments(patient.id) : []
  const currentEx = activeAssignment ? pending.find((a) => a.id === activeAssignment) : null

  useEffect(() => {
    if (!selectedPatientId && patients.length > 0) {
      setSelectedPatient(patients[0].id)
    }
  }, [selectedPatientId, patients, setSelectedPatient])

  const handleAssignExercises = () => {
    if (!patient) return
    const targetPhonemes = patient.targetPhonemes
    const exercises = targetPhonemes.slice(0, 3).map((ph) => {
      const ex = PHONEME_EXAMPLES[ph]
      return {
        phoneme: ph,
        word: ex?.word ?? `${ph}...`,
        hint: ex?.hint ?? `Practice the /${ph}/ sound`,
      }
    })
    assignExercises(patient.id, exercises)
    setShowAssignPanel(false)
  }

  const handleComplete = () => {
    if (!activeAssignment) return

    const currentIdx = pending.findIndex((a) => a.id === activeAssignment)
    if (currentIdx < pending.length - 1) {
      setActiveAssignment(pending[currentIdx + 1].id)
    } else {
      setActiveAssignment(null)
    }
  }

  const completedExercises = patient
    ? useTherapyStore.getState().getCompletedAssignments(patient.id)
    : []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Speech Therapy</h2>
          <p className="text-[14px] text-zinc-400 font-medium">Practice assigned phonemes with real-time analysis</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {patients.map((p) => {
          const isActive = p.id === (selectedPatientId ?? patients[0]?.id)
          const pCount = useTherapyStore.getState().getPendingAssignments(p.id).length
          return (
            <button
              key={p.id}
              onClick={() => setSelectedPatient(p.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-medium transition-all whitespace-nowrap ${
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <AnimatePresence mode="wait">
            {activeAssignment && currentEx ? (
              <motion.div
                key={currentEx.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <PhonemeAnalyzer
                  assignmentId={currentEx.id}
                  phoneme={currentEx.phoneme}
                  targetWord={currentEx.word}
                  hint={currentEx.hint}
                  onComplete={handleComplete}
                />
              </motion.div>
            ) : pending.length > 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-xl border border-zinc-200/60 p-8 text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-4">
                  <Mic className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-[16px] font-bold text-zinc-900 mb-1">Ready to Practice</h3>
                <p className="text-[13px] text-zinc-400 mb-5">
                  {pending.length} exercise{pending.length > 1 ? 's' : ''} waiting for you
                </p>
                <div className="space-y-2 max-w-sm mx-auto mb-6">
                  {pending.map((a) => (
                    <div key={a.id} className="flex items-center gap-3 p-3 bg-zinc-50 rounded-lg">
                      <Circle className="w-3 h-3 text-indigo-400" />
                      <span className="text-[13px] font-medium text-zinc-700">/{a.phoneme}/ — {a.word}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setActiveAssignment(pending[0].id)}
                  className="inline-flex items-center gap-2 h-10 px-6 bg-indigo-600 text-white text-[13px] font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
                >
                  Start First Exercise <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-xl border border-zinc-200/60 p-8 text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                </div>
                <h3 className="text-[16px] font-bold text-zinc-900 mb-1">All Caught Up</h3>
                <p className="text-[13px] text-zinc-400 mb-5">
                  No pending exercises for {patient?.name.split(' ')[0] || 'this patient'}.
                </p>
                <button
                  onClick={() => setShowAssignPanel(true)}
                  className="inline-flex items-center gap-2 h-10 px-6 bg-indigo-600 text-white text-[13px] font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
                >
                  Assign New Exercises
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-4">
          {showAssignPanel && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-zinc-200/60 p-5 space-y-4"
            >
              <h3 className="text-[14px] font-semibold text-zinc-900">Assign Exercises</h3>
              <p className="text-[12px] text-zinc-400">
                Assign exercises for {patient?.name.split(' ')[0]} targeting their phonemes:
              </p>
              <div className="flex flex-wrap gap-2">
                {(patient?.targetPhonemes ?? []).map((ph) => (
                  <span key={ph} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-[12px] font-mono font-semibold rounded-lg">
                    /{ph}/
                  </span>
                ))}
              </div>
              <button
                onClick={handleAssignExercises}
                className="w-full py-2.5 bg-indigo-600 text-white text-[13px] font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
              >
                Assign 3 Exercises
              </button>
            </motion.div>
          )}

          <div className="bg-white rounded-xl border border-zinc-200/60 p-5">
            <h3 className="text-[14px] font-semibold text-zinc-900 mb-3">Completed</h3>
            {completedExercises.length > 0 ? (
              <div className="space-y-2">
                {completedExercises.slice(-5).reverse().map((ex) => (
                  <div key={ex.id} className="flex items-center gap-2.5 p-2.5 bg-zinc-50 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div>
                      <p className="text-[12px] font-medium text-zinc-700">/{ex.phoneme}/</p>
                      <p className="text-[11px] text-zinc-400">
                        {ex.score ? `${Math.round(ex.score * 100)}%` : 'Done'} &middot; {ex.duration?.toFixed(1)}s
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[12px] text-zinc-400 text-center py-4">No completed exercises yet</p>
            )}
          </div>

          <div className="bg-white rounded-xl border border-zinc-200/60 p-5">
            <h3 className="text-[14px] font-semibold text-zinc-900 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-zinc-400" /> Practice Tips
            </h3>
            <div className="space-y-2.5">
              {[
                'Speak clearly and hold each sound',
                'Watch the waveform to see your voice',
                'Practice each exercise 3-5 times',
                'Use the hints for tongue placement',
              ].map((tip, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                  <p className="text-[12px] text-zinc-500">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
