import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MicButton } from './mic-button'
import { Waveform } from './waveform'
import { useAudioEngine } from '@/hooks/useAudioEngine'
import { audioEngine } from '@/services/audioEngine'
import { analyzePhoneme } from '@/services/speechAnalysis'
import { PHONEME_WORDS } from '@/services/mockData'
import { useTherapyStore } from '@/store/therapyStore'
import type { PhonemeScore } from '@/types'
import { Volume2, CheckCircle, XCircle, Lightbulb, ArrowRight, HelpCircle, Activity, WifiOff } from 'lucide-react'

interface PhonemeAnalyzerProps {
  assignmentId: string
  phoneme: string
  targetWord: string
  hint: string
  onComplete: () => void
}

export function PhonemeAnalyzer({ assignmentId, phoneme, targetWord: defaultWord, hint: defaultHint, onComplete }: PhonemeAnalyzerProps) {
  const { isInitialized, isRecording, analysis, initialize, startRecording, stopRecording } = useAudioEngine()
  const completeExercise = useTherapyStore((s) => s.completeExercise)
  const isOnline = useTherapyStore((s) => s.isOnline)
  
  const [result, setResult] = useState<PhonemeScore | null>(null)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  
  // Language configuration
  const [lang, setLang] = useState<'en' | 'hi'>('en')
  
  // Noise calibration
  const [isCalibrating, setIsCalibrating] = useState(false)
  const [calibratedFloor, setCalibratedFloor] = useState<number>(0.04)

  // Explanations modal / hover triggers
  const [hoveredMetric, setHoveredMetric] = useState<string | null>(null)

  // Adaptive difficulty target
  const [targetLevel, setTargetLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate')
  const [reqAccuracy, setReqAccuracy] = useState<number>(65)

  // Dynamically load language target words from dictionary
  const getWordAndHint = () => {
    const list = PHONEME_WORDS[phoneme]?.[lang]
    if (list && list.length > 0) {
      return list[0] // grab first default
    }
    return { word: defaultWord, hint: defaultHint }
  }
  const { word, hint } = getWordAndHint()

  // Auto-calibrate difficulty on load based on patient history
  useEffect(() => {
    const sessions = useTherapyStore.getState().sessions
    const patientId = useTherapyStore.getState().selectedPatientId
    if (patientId) {
      const patientSessions = sessions.filter(s => s.patientId === patientId)
      if (patientSessions.length > 0) {
        const lastSession = patientSessions[patientSessions.length - 1]
        if (lastSession.phonemeAccuracy > 0.8) {
          setTargetLevel('Advanced')
          setReqAccuracy(80)
        } else if (lastSession.phonemeAccuracy < 0.5) {
          setTargetLevel('Beginner')
          setReqAccuracy(50)
        } else {
          setTargetLevel('Intermediate')
          setReqAccuracy(65)
        }
      }
    }
  }, [phoneme])

  const handleRecord = useCallback(async () => {
    if (!isInitialized) {
      await initialize()
      return
    }
    if (!isRecording) {
      setResult(null)
      setRecordingDuration(0)
      startRecording()
      const startTime = Date.now()
      const interval = setInterval(() => {
        setRecordingDuration((Date.now() - startTime) / 1000)
      }, 100)
      ;(window as any).__recordInterval = interval
    } else {
      stopRecording()
      clearInterval((window as any).__recordInterval)
      setIsAnalyzing(true)

      setTimeout(() => {
        const score = analyzePhoneme(
          phoneme,
          analysis?.frequencyData ?? new Uint8Array(1024),
          analysis?.amplitude ?? 0,
          recordingDuration
        )
        
        // Adjust for adaptive difficulty
        const finalScore = { ...score }
        if (targetLevel === 'Beginner') {
          finalScore.accuracy = Math.min(0.98, score.accuracy * 1.15)
        } else if (targetLevel === 'Advanced') {
          finalScore.accuracy = Math.max(0.2, score.accuracy * 0.9)
        }
        
        setResult(finalScore)
        completeExercise(assignmentId, {
          score: finalScore.accuracy,
          confidence: finalScore.confidence,
          consistency: finalScore.consistency,
          stability: finalScore.stability,
          duration: finalScore.duration,
        })
        setIsAnalyzing(false)
      }, 700)
    }
  }, [isInitialized, isRecording, initialize, startRecording, stopRecording, phoneme, analysis, recordingDuration, assignmentId, completeExercise, targetLevel])

  const runCalibration = async () => {
    setIsCalibrating(true)
    if (!isInitialized) {
      await initialize()
    }
    // Wait briefly to avoid trigger noise
    await new Promise(resolve => setTimeout(resolve, 300))
    const floor = await audioEngine.calibrateNoiseFloor()
    setCalibratedFloor(floor)
    setIsCalibrating(false)
  }

  const metricExplanations: Record<string, string> = {
    'Acoustic Match': 'Measures spectral overlap with standardized articulation patterns for this phoneme.',
    'Confidence': 'The mathematical probability that the vocal sample matches speech rather than background hum.',
    'Consistency': 'How stable the vocal pattern remains during the pronunciation duration.',
    'Stability': 'Tracks low jitter/shimmer frequency variance to verify voice coordination.',
  }

  return (
    <div className="space-y-5">
      {/* Exercise Card */}
      <div className="bg-white rounded-xl border border-zinc-200/60 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          {/* Multilingual Selector */}
          <div className="flex gap-1.5 p-1 bg-zinc-100 rounded-lg">
            <button
              onClick={() => { setLang('en'); setResult(null) }}
              className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-all ${lang === 'en' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
              aria-label="Practice in English"
            >
              English
            </button>
            <button
              onClick={() => { setLang('hi'); setResult(null) }}
              className={`px-3 py-1 text-[11px] font-semibold rounded-md transition-all ${lang === 'hi' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
              aria-label="Practice in Hindi"
            >
              हिन्दी (Hindi)
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!isOnline && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                <WifiOff className="w-3 h-3" /> Offline Practice
              </span>
            )}
            <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
              Level: {targetLevel} ({reqAccuracy}% Match target)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
            <Volume2 className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-[16px] font-bold text-zinc-900">
              Say <span className="text-indigo-600 font-extrabold underline decoration-indigo-200 underline-offset-4">{word}</span>
            </p>
            <p className="text-[13px] text-zinc-400 font-medium">{hint}</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 py-8 bg-zinc-50/50 rounded-xl border border-zinc-100 mb-5">
          <MicButton
            isRecording={isRecording}
            isInitialized={isInitialized}
            onClick={handleRecord}
            size="lg"
            disabled={isAnalyzing || isCalibrating}
          />
          <div className="text-center">
            <p className="text-[13px] text-zinc-800 font-semibold">
              {!isInitialized
                ? 'Click to enable microphone'
                : isRecording
                  ? `Recording voice... ${recordingDuration.toFixed(1)}s`
                  : isAnalyzing
                    ? 'Analyzing speech quality...'
                    : 'Click microphone to record'}
            </p>
            <p className="text-[11px] text-zinc-400 mt-1">
              On-device voice diagnostics · HIPAA compliant
            </p>
          </div>
          
          <div className="flex gap-2 mt-1">
            <button
              onClick={runCalibration}
              disabled={isCalibrating}
              className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-800 border border-zinc-200 bg-white px-3 py-1 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Activity className="w-3.5 h-3.5" />
              {isCalibrating ? 'Calibrating...' : 'Calibrate Mic noise'}
            </button>
            {calibratedFloor > 0.04 && (
              <span className="text-[10px] text-zinc-400 bg-zinc-100 flex items-center px-2 py-1 rounded-lg">
                Noise: {Math.round(calibratedFloor * 100)}%
              </span>
            )}
          </div>
        </div>

        {analysis && isRecording && (
          <div className="mb-1">
            <Waveform data={analysis.waveform} width={520} height={60} isActive={isRecording} />
          </div>
        )}
      </div>

      {/* Analysis Results Display */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <div className="bg-white rounded-xl border border-zinc-200/60 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {result.accuracy * 100 >= reqAccuracy ? (
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-500" />
                  )}
                  <span className="text-[15px] font-bold text-zinc-900">
                    /{result.phoneme}/ Practice — {Math.round(result.accuracy * 100)}% Match
                  </span>
                </div>
                <span className={[
                  'text-[11px] font-bold px-2.5 py-1 rounded-full',
                  result.accuracy * 100 >= reqAccuracy ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                ].join(' ')}>
                  {result.accuracy * 100 >= reqAccuracy ? 'Target Met' : 'Practice Again'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Acoustic Match', value: `${Math.round(result.accuracy * 100)}%`, pct: result.accuracy },
                  { label: 'Confidence', value: result.confidence.toFixed(2), pct: result.confidence },
                  { label: 'Consistency', value: `${Math.round(result.consistency * 100)}%`, pct: result.consistency },
                  { label: 'Stability', value: `${Math.round(result.stability * 100)}%`, pct: result.stability },
                ].map((m) => (
                  <div 
                    key={m.label} 
                    className="bg-zinc-50 rounded-lg p-3 relative cursor-help border border-zinc-100 hover:border-zinc-200 transition-colors"
                    onMouseEnter={() => setHoveredMetric(m.label)}
                    onMouseLeave={() => setHoveredMetric(null)}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-[11px] text-zinc-400 font-semibold">{m.label}</p>
                      <HelpCircle className="w-3.5 h-3.5 text-zinc-300" />
                    </div>
                    <p className="text-[18px] font-bold text-zinc-900 tabular-nums">{m.value}</p>
                    <div className="mt-2 h-1 bg-zinc-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${m.pct * 100 >= reqAccuracy ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${Math.min(100, m.pct * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Tooltip drawer for explanations */}
              <AnimatePresence>
                {hoveredMetric && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3 bg-zinc-900 text-white rounded-lg text-[11px] leading-relaxed"
                  >
                    <strong className="text-indigo-300">{hoveredMetric}:</strong> {metricExplanations[hoveredMetric]}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-start gap-3 bg-indigo-50/50 rounded-lg p-4">
                <Lightbulb className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[13px] font-bold text-indigo-900">Clinical Recommendation</p>
                  <p className="text-[12px] text-indigo-800 leading-relaxed mt-0.5">
                    {result.accuracy > 0.8
                      ? 'Excellent clarity! Accent holds and tongue position are spot-on. We recommend proceeding to full phrases.'
                      : result.accuracy > 0.6
                        ? 'Good attempt. Focus on sustaining the sound without dropping intensity at the tail end of the word.'
                        : 'Practice the mouth shapes. Use the helper growl or hiss cue above to adjust tongue position.'}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                {!isOnline && (
                  <div className="flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 px-4 py-2.5 rounded-lg border border-amber-200/50">
                    Saved locally. Will sync when online.
                  </div>
                )}
                <button
                  onClick={onComplete}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-[13px] font-semibold rounded-lg transition-colors"
                >
                  Save & Continue <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
