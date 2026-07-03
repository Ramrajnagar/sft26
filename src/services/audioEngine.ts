import type { AudioAnalysis } from '@/types'

export class AudioEngine {
  private context: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private source: MediaStreamAudioSourceNode | null = null
  private stream: MediaStream | null = null
  private isInitialized = false
  private animationId: number | null = null
  private listeners: Set<(analysis: AudioAnalysis) => void> = new Set()
  private noiseFloor = 0.04

  async initialize(): Promise<boolean> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      this.context = new AudioContext()
      this.analyser = this.context.createAnalyser()
      this.analyser.fftSize = 2048
      this.source = this.context.createMediaStreamSource(this.stream)
      this.source.connect(this.analyser)
      this.isInitialized = true
      return true
    } catch {
      return false
    }
  }

  async calibrateNoiseFloor(): Promise<number> {
    if (!this.isInitialized || !this.analyser) return 0.04
    
    // Perform noise calibration over 1.5 seconds
    const duration = 1500
    const interval = 100
    const steps = duration / interval
    let sum = 0
    let count = 0
    
    const bufferLength = this.analyser.frequencyBinCount
    const frequencyData = new Uint8Array(bufferLength)
    
    for (let i = 0; i < steps; i++) {
      this.analyser.getByteFrequencyData(frequencyData)
      const avg = Array.from(frequencyData).reduce((a, b) => a + b, 0) / bufferLength
      const amplitude = avg / 256
      sum += amplitude
      count++
      await new Promise(resolve => setTimeout(resolve, interval))
    }
    
    this.noiseFloor = Math.max(0.02, sum / count)
    return this.noiseFloor
  }

  start(): void {
    if (!this.isInitialized || !this.analyser) return
    const bufferLength = this.analyser.frequencyBinCount
    const frequencyData = new Uint8Array(bufferLength)
    const waveform = new Float32Array(bufferLength)
    let smoothAmplitude = 0

    const analyze = () => {
      if (!this.analyser) return
      this.analyser.getByteFrequencyData(frequencyData)
      this.analyser.getFloatTimeDomainData(waveform)

      const avg = Array.from(frequencyData).reduce((a, b) => a + b, 0) / bufferLength
      const amplitude = avg / 256
      
      // Apply noise floor rejection
      const netAmplitude = Math.max(0, amplitude - this.noiseFloor)
      smoothAmplitude = smoothAmplitude * 0.7 + netAmplitude * 0.3

      const peak = Math.max(...Array.from(frequencyData))
      const energy = peak / 256
      
      // Voice activity detection based on calibrated noise floor
      const isSpeaking = smoothAmplitude > 0.05
      const pitch = isSpeaking ? this.estimatePitch(waveform) : 0

      const analysis: AudioAnalysis = {
        amplitude: smoothAmplitude,
        pitch,
        energy,
        isSpeaking,
        frequencyData: new Uint8Array(frequencyData),
        waveform: new Float32Array(waveform),
        timestamp: Date.now(),
      }

      this.listeners.forEach((fn) => fn(analysis))
      this.animationId = requestAnimationFrame(analyze)
    }

    analyze()
  }

  stop(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
  }

  destroy(): void {
    this.stop()
    this.stream?.getTracks().forEach((t) => t.stop())
    this.context?.close()
    this.isInitialized = false
    this.listeners.clear()
  }

  onAnalysis(fn: (analysis: AudioAnalysis) => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  /**
   * Autocorrelation-based pitch estimator for higher vocal stability
   */
  private estimatePitch(waveform: Float32Array): number {
    const sampleRate = this.context?.sampleRate ?? 44100
    const bufferSize = waveform.length
    
    // Autocorrelation buffer
    const r = new Float32Array(bufferSize)
    for (let lag = 0; lag < bufferSize; lag++) {
      let sum = 0
      for (let i = 0; i < bufferSize - lag; i++) {
        sum += waveform[i] * waveform[i + lag]
      }
      r[lag] = sum
    }
    
    // Find the peak after the initial decay
    let i = 0
    while (i < bufferSize - 1 && r[i] > r[i + 1]) {
      i++
    }
    
    // Now search for peak
    let maxVal = -1
    let maxLag = -1
    for (; i < bufferSize; i++) {
      if (r[i] > maxVal && r[i] > r[Math.max(0, i - 1)] && r[i] > r[Math.min(bufferSize - 1, i + 1)]) {
        maxVal = r[i]
        maxLag = i
      }
    }
    
    const threshold = 0.15
    if (maxLag > -1 && maxVal > threshold * r[0]) {
      const frequency = sampleRate / maxLag
      return Math.min(Math.max(frequency, 75), 850)
    }
    
    return 0 // Undefined or noise
  }

  get isInitializedFn(): boolean {
    return this.isInitialized
  }

  get calibratedNoiseFloor(): number {
    return this.noiseFloor
  }
}

export const audioEngine = new AudioEngine()
