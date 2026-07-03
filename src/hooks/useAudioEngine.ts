import { useState, useEffect, useCallback, useRef } from 'react'
import { audioEngine } from '@/services/audioEngine'
import type { AudioAnalysis } from '@/types'

export function useAudioEngine() {
  const [isInitialized, setIsInitialized] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<AudioAnalysis | null>(null)
  const analysisRef = useRef<AudioAnalysis | null>(null)

  useEffect(() => {
    analysisRef.current = analysis
  }, [analysis])

  const initialize = useCallback(async () => {
    setError(null)
    const success = await audioEngine.initialize()
    if (success) {
      setIsInitialized(true)
      audioEngine.onAnalysis((data) => setAnalysis(data))
    } else {
      setError('Microphone access denied. Please allow microphone access in your browser settings.')
    }
  }, [])

  const startRecording = useCallback(() => {
    if (!isInitialized) return
    audioEngine.start()
    setIsRecording(true)
  }, [isInitialized])

  const stopRecording = useCallback(() => {
    audioEngine.stop()
    setIsRecording(false)
  }, [])

  useEffect(() => {
    return () => { audioEngine.destroy() }
  }, [])

  return {
    isInitialized,
    isRecording,
    error,
    analysis,
    initialize,
    startRecording,
    stopRecording,
  }
}
