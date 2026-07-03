export interface Patient {
  id: string
  name: string
  age: number
  avatar: string
  riskLevel: 'low' | 'medium' | 'high'
  targetPhonemes: string[]
  therapistId: string
  parentId: string
  parentName: string
  enrolledDate: Date
  notes: string
  customWords?: string[]
}

export interface ExerciseAssignment {
  id: string
  patientId: string
  phoneme: string
  word: string
  hint: string
  assignedDate: Date
  dueDate: Date
  completedDate: Date | null
  score: number | null
  confidence: number | null
  consistency: number | null
  stability: number | null
  duration: number | null
  status: 'assigned' | 'in_progress' | 'completed'
  language?: 'en' | 'hi'
}

export interface TherapySession {
  id: string
  patientId: string
  date: Date
  duration: number
  phonemeAccuracy: number
  voiceStability: number
  consistency: number
  exerciseCount: number
  exercises: ExerciseAssignment[]
  isSynced?: boolean
}

export interface WeeklyTrend {
  week: string
  accuracy: number
  consistency: number
  sessions: number
}

export interface DailyProgress {
  date: Date
  completed: boolean
  duration: number
  score: number
}

export interface AudioAnalysis {
  amplitude: number
  pitch: number
  energy: number
  isSpeaking: boolean
  frequencyData: Uint8Array
  waveform: Float32Array
  timestamp: number
}

export interface GameState {
  score: number
  level: number
  lives: number
  coins: number
  isPlaying: boolean
  isGameOver: boolean
}

export interface PhonemeScore {
  phoneme: string
  accuracy: number
  confidence: number
  consistency: number
  stability: number
  duration: number
}

export interface Mission {
  id: string
  title: string
  description: string
  reward: number
  completed: boolean
}

export type UserRole = 'therapist' | 'parent' | 'child'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
}

export interface ClinicalNote {
  id: string
  patientId: string
  author: string
  date: Date
  content: string
  type: 'clinical' | 'general' | 'incident'
}

export interface TherapistBooking {
  id: string
  patientId: string
  dateTime: Date
  status: 'pending' | 'confirmed' | 'cancelled'
  notes?: string
}

export interface StickerReward {
  id: string
  title: string
  unlockedAt: Date
  iconName: string
}

export interface AccessibilityConfig {
  highContrast: boolean
  fontSize: 'sm' | 'md' | 'lg'
}

