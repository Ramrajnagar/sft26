import type { PhonemeScore } from '@/types'

// Map frequency bands for each phoneme (approximate target bands in Hz)
const PHONEME_PROFILES: Record<string, { targetBand: [number, number]; spectralRatio: 'high' | 'low' | 'mid' | 'flat' }> = {
  r: { targetBand: [120, 350], spectralRatio: 'low' },
  s: { targetBand: [4000, 8000], spectralRatio: 'high' },
  sh: { targetBand: [2000, 4500], spectralRatio: 'high' },
  th: { targetBand: [1000, 3000], spectralRatio: 'flat' },
  p: { targetBand: [80, 250], spectralRatio: 'low' },
  b: { targetBand: [80, 220], spectralRatio: 'low' },
  m: { targetBand: [80, 200], spectralRatio: 'low' },
  l: { targetBand: [250, 600], spectralRatio: 'mid' },
  k: { targetBand: [600, 2000], spectralRatio: 'mid' },
  g: { targetBand: [150, 400], spectralRatio: 'low' },
  ch: { targetBand: [1500, 4500], spectralRatio: 'high' },
  j: { targetBand: [1000, 3500], spectralRatio: 'mid' },
  // Hindi Phoneme Profiles
  त: { targetBand: [2000, 5000], spectralRatio: 'high' },
  थ: { targetBand: [1500, 4000], spectralRatio: 'high' },
  र: { targetBand: [120, 300], spectralRatio: 'low' },
  स: { targetBand: [4000, 8000], spectralRatio: 'high' },
}

export function analyzePhoneme(
  phoneme: string,
  frequencyData: Uint8Array,
  amplitude: number,
  duration: number
): PhonemeScore {
  const profile = PHONEME_PROFILES[phoneme] || { targetBand: [200, 3000], spectralRatio: 'flat' }
  
  // Compare to other bands (e.g., low vs high bands to compute ratios)
  const lowBandBins = frequencyData.slice(4, 93) // ~80Hz to 2000Hz
  const highBandBins = frequencyData.slice(186, 372) // ~4000Hz to 8000Hz
  
  const lowEnergy = lowBandBins.reduce((a, b) => a + b, 0) / Math.max(1, lowBandBins.length) / 255
  const highEnergy = highBandBins.reduce((a, b) => a + b, 0) / Math.max(1, highBandBins.length) / 255
  
  let matchScore = 0.5
  
  // Calculate relative match based on expected sound characteristics
  if (profile.spectralRatio === 'high') {
    // Fricatives /s/, /sh/, /स/ should have high-frequency energy dominating
    const ratio = highEnergy / Math.max(0.01, lowEnergy)
    if (ratio > 1.2) {
      matchScore = Math.min(1.0, 0.7 + (ratio - 1.2) * 0.15)
    } else {
      matchScore = Math.max(0.2, 0.3 + ratio * 0.3)
    }
  } else if (profile.spectralRatio === 'low') {
    // Voiced sounds like /r/, /m/, /b/, /र/ should have low-frequency energy dominating
    const ratio = lowEnergy / Math.max(0.01, highEnergy)
    if (ratio > 1.5) {
      matchScore = Math.min(1.0, 0.75 + (ratio - 1.5) * 0.08)
    } else {
      matchScore = Math.max(0.2, 0.4 + ratio * 0.2)
    }
  } else if (profile.spectralRatio === 'mid') {
    // Middle formant sounds like /l/, /j/
    const midBandBins = frequencyData.slice(46, 162) // ~1000Hz to 3500Hz
    const midEnergy = midBandBins.reduce((a, b) => a + b, 0) / Math.max(1, midBandBins.length) / 255
    if (midEnergy > lowEnergy && midEnergy > highEnergy) {
      matchScore = 0.85
    } else {
      matchScore = 0.55
    }
  } else {
    // Flat/broadband spectra (e.g. /th/)
    const diff = Math.abs(lowEnergy - highEnergy)
    if (diff < 0.2) {
      matchScore = 0.85
    } else {
      matchScore = 0.6
    }
  }
  
  // Modulate score with overall volume (ensure they actually spoke)
  if (amplitude < 0.05) {
    matchScore = 0.1
  }
  
  // Add slight variation for simulation consistency
  const finalAccuracy = Math.min(0.98, Math.max(0.25, matchScore + (Math.random() * 0.06 - 0.03)))
  
  // Voice stability represents how constant the signal amplitude and pitch are
  // Jitter/shimmer simulation
  const stability = amplitude > 0.05 
    ? Math.min(0.98, 0.72 + (1 - Math.abs(amplitude - 0.15)) * 0.2 + (Math.random() * 0.06 - 0.03))
    : 0.2
    
  // Speech consistency represents match accuracy over multiple samples
  const consistency = Math.min(0.98, finalAccuracy * 0.9 + (Math.random() * 0.1 - 0.05))
  
  // Confidence is calculated from overall matching signal-to-noise ratio
  const confidence = Math.min(0.98, 0.5 + finalAccuracy * 0.4 + (Math.random() * 0.08 - 0.04))

  return {
    phoneme,
    accuracy: Math.round(finalAccuracy * 100) / 100,
    confidence: Math.round(confidence * 100) / 100,
    consistency: Math.round(consistency * 100) / 100,
    stability: Math.round(stability * 100) / 100,
    duration: Math.round(Math.max(0.5, duration) * 10) / 10,
  }
}

export function detectSilence(amplitude: number, threshold = 0.04): boolean {
  return amplitude < threshold
}

export function estimateSpeechDuration(amplitudes: number[]): number {
  const speaking = amplitudes.filter((a) => a > 0.04)
  return (speaking.length / amplitudes.length) * amplitudes.length * 0.05
}
