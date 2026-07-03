import type { WeeklyTrend, DailyProgress, TherapySession, ExerciseAssignment } from '@/types'

export const PHONEME_WORDS: Record<string, { en: Array<{ word: string; hint: string }>; hi: Array<{ word: string; hint: string }> }> = {
  r: {
    en: [
      { word: 'rabbit', hint: 'Growl like a tiger: rrrr-abbit' },
      { word: 'ring', hint: 'Vibrate your tongue: rrrr-ing' },
      { word: 'rain', hint: 'Sustain the start: rrrr-ain' }
    ],
    hi: [
      { word: 'रस्सी', hint: 'जीभ को ऊपर तालू से छुएं: ररर-स्सी' },
      { word: 'रात', hint: 'हवा को जीभ के ऊपर से निकालें: ररर-ात' }
    ]
  },
  s: {
    en: [
      { word: 'sun', hint: 'Hiss like a snake: ssss-un' },
      { word: 'star', hint: 'Keep teeth together: ssss-tar' },
      { word: 'soap', hint: 'Blow steady cold air: ssss-oap' }
    ],
    hi: [
      { word: 'सूरज', hint: 'दांतों को बंद करके फुफकारें: ससस-ूरज' },
      { word: 'सेब', hint: 'ठंडी हवा बाहर निकालें: ससस-ेब' }
    ]
  },
  sh: {
    en: [
      { word: 'ship', hint: 'Quiet like a whisper: shhh-ip' },
      { word: 'shoe', hint: 'Round your lips: shhh-oe' },
      { word: 'shell', hint: 'Keep tongue back: shhh-ell' }
    ],
    hi: [
      { word: 'शेर', hint: 'होठों को गोल करें और बोलें: शशश-ेर' },
      { word: 'शहद', hint: 'फुसफुसाने वाली आवाज निकालें: शशश-हद' }
    ]
  },
  th: {
    en: [
      { word: 'thumb', hint: 'Stick tongue between teeth: thhh-umb' },
      { word: 'think', hint: 'Blow soft air through teeth: thhh-ink' }
    ],
    hi: [
      { word: 'थाली', hint: 'जीभ को दांतों के पीछे लगाएं: थथथ-ाली' },
      { word: 'थैला', hint: 'हल्का सा थ का उच्चारण करें: थथथ-ैला' }
    ]
  },
  p: {
    en: [
      { word: 'pen', hint: 'Pop lips apart with air: p-p-pen' },
      { word: 'paper', hint: 'Release pressure from lips: p-p-paper' }
    ],
    hi: [
      { word: 'पतंग', hint: 'दोनों होठों को मिला कर खोलें: प-पतंग' },
      { word: 'पानी', hint: 'हल्का फुफकार के साथ बोलें: प-पानी' }
    ]
  },
  b: {
    en: [
      { word: 'ball', hint: 'Vocalize as you open lips: b-b-ball' },
      { word: 'baby', hint: 'Pop lips with voice: b-b-baby' }
    ],
    hi: [
      { word: 'बकरी', hint: 'होठों को बंद करके आवाज करें: ब-बकरी' },
      { word: 'बंदर', hint: 'गले से आवाज निकालते हुए होठ खोलें: ब-बंदर' }
    ]
  },
  m: {
    en: [
      { word: 'moon', hint: 'Hum through your nose: mmm-oon' },
      { word: 'milk', hint: 'Keep lips sealed: mmm-ilk' }
    ],
    hi: [
      { word: 'मछली', hint: 'मुंह बंद करके गुनगुनाएं: मम्म-छली' },
      { word: 'मटका', hint: 'नाक से आवाज निकालें: मम्म-टका' }
    ]
  },
  l: {
    en: [
      { word: 'lion', hint: 'Place tongue tip behind front teeth: lll-ion' },
      { word: 'leaf', hint: 'Let voice spill around sides of tongue: lll-eaf' }
    ],
    hi: [
      { word: 'लड़की', hint: 'जीभ की नोक को ऊपर दांतों के पास छुएं: ललल-ड़की' },
      { word: 'लाल', hint: 'जीभ को उठा कर हवा छोड़ें: ललल-ाल' }
    ]
  },
  k: {
    en: [
      { word: 'cat', hint: 'Click at back of throat: k-cat' },
      { word: 'key', hint: 'Quick puff of air from throat: k-key' }
    ],
    hi: [
      { word: 'चाबी', hint: 'गले से आवाज निकालें: च-चाबी' },
      { word: 'चम्मच', hint: 'हवा को रोक कर झटका दें: च-चम्मच' }
    ]
  },
  g: {
    en: [
      { word: 'goat', hint: 'Make voice sound deep in throat: g-goat' }
    ],
    hi: [
      { word: 'गमला', hint: 'गले के पिछले हिस्से से आवाज निकालें: ग-गमला' }
    ]
  },
  ch: {
    en: [
      { word: 'chair', hint: 'Sneeze-like sound: ch-chair' }
    ],
    hi: [
      { word: 'चम्मच', hint: 'जीभ को ऊपर तालू पर दबाएं: च-चम्मच' }
    ]
  },
  j: {
    en: [
      { word: 'jump', hint: 'Pop sound with voice: j-jump' }
    ],
    hi: [
      { word: 'जहाज', hint: 'जीभ को तालू से सटाकर झटका दें: ज-जहाज' }
    ]
  }
}

export function generateWeeklyTrends(): WeeklyTrend[] {
  const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8']
  return weeks.map((week, i) => ({
    week,
    accuracy: Math.min(1, 0.45 + i * 0.05 + Math.random() * 0.06),
    consistency: Math.min(1, 0.4 + i * 0.05 + Math.random() * 0.06),
    sessions: 3 + Math.floor(Math.random() * 3),
  }))
}

export function generateDailyProgress(days = 30): DailyProgress[] {
  const progress: DailyProgress[] = []
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    progress.push({
      date,
      completed: Math.random() > 0.15,
      duration: 180 + Math.random() * 480,
      score: 0.55 + Math.random() * 0.35,
    })
  }
  return progress
}

export function generateSeededSessions(patients: Array<{ id: string; targetPhonemes: string[] }>): TherapySession[] {
  const sessions: TherapySession[] = []
  const totalSessionsNeeded = 50
  
  // Seed sessions spread across patients
  const sessionsPerPatient = Math.ceil(totalSessionsNeeded / patients.length)
  
  patients.forEach((patient) => {
    for (let i = sessionsPerPatient; i > 0; i--) {
      const date = new Date()
      // Generate sessions dating back up to 40 days
      date.setDate(date.getDate() - (i * 3 + Math.floor(Math.random() * 2)))
      
      const sessionDuration = 240 + Math.floor(Math.random() * 300) // 4 to 9 minutes
      const exercisesCount = 1 + Math.floor(Math.random() * 3) // 1 to 3 exercises per session
      
      // Improvement curve based on how recent the session is
      // Earlier sessions (large i) have lower accuracy; later sessions (small i) have higher accuracy
      const baselineFactor = (sessionsPerPatient - i) / sessionsPerPatient
      const baseAccuracy = 0.5 + baselineFactor * 0.35
      const baseStability = 0.55 + baselineFactor * 0.3
      const baseConsistency = 0.48 + baselineFactor * 0.35
      
      const exercises: ExerciseAssignment[] = []
      for (let j = 0; j < exercisesCount; j++) {
        const phoneme = patient.targetPhonemes[j % patient.targetPhonemes.length]
        const lang: 'en' | 'hi' = Math.random() > 0.3 ? 'en' : 'hi'
        const list = PHONEME_WORDS[phoneme]?.[lang] || PHONEME_WORDS['r'][lang]
        const wordInfo = list[Math.floor(Math.random() * list.length)]
        
        const accuracyVal = Math.min(1, baseAccuracy + (Math.random() * 0.12 - 0.06))
        const stabilityVal = Math.min(1, baseStability + (Math.random() * 0.1 - 0.05))
        const consistencyVal = Math.min(1, baseConsistency + (Math.random() * 0.12 - 0.06))
        
        exercises.push({
          id: `seeded-ex-${patient.id}-${i}-${j}`,
          patientId: patient.id,
          phoneme,
          word: wordInfo.word,
          hint: wordInfo.hint,
          assignedDate: new Date(date.getTime() - 24 * 60 * 60 * 1000),
          dueDate: new Date(date.getTime() + 5 * 24 * 60 * 60 * 1000),
          completedDate: date,
          score: Math.round(accuracyVal * 100) / 100,
          confidence: Math.round((0.7 + accuracyVal * 0.25) * 100) / 100,
          consistency: Math.round(consistencyVal * 100) / 100,
          stability: Math.round(stabilityVal * 100) / 100,
          duration: Math.round((2.0 + Math.random() * 1.5) * 10) / 10,
          status: 'completed',
          language: lang,
        })
      }
      
      const avgAccuracy = exercises.reduce((sum, ex) => sum + (ex.score ?? 0), 0) / exercises.length
      const avgStability = exercises.reduce((sum, ex) => sum + (ex.stability ?? 0), 0) / exercises.length
      const avgConsistency = exercises.reduce((sum, ex) => sum + (ex.consistency ?? 0), 0) / exercises.length
      
      sessions.push({
        id: `seeded-sess-${patient.id}-${i}`,
        patientId: patient.id,
        date,
        duration: sessionDuration,
        phonemeAccuracy: Math.round(avgAccuracy * 100) / 100,
        voiceStability: Math.round(avgStability * 100) / 100,
        consistency: Math.round(avgConsistency * 100) / 100,
        exerciseCount: exercises.length,
        exercises,
        isSynced: true,
      })
    }
  })
  
  // Sort sessions chronologically (oldest first)
  return sessions.sort((a, b) => a.date.getTime() - b.date.getTime())
}
