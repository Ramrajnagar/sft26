import { create } from 'zustand'
import type { Patient, ExerciseAssignment, TherapySession, ClinicalNote, TherapistBooking, StickerReward } from '@/types'
import { generateSeededSessions } from '@/services/mockData'

interface TherapyState {
  patients: Patient[]
  assignments: ExerciseAssignment[]
  sessions: TherapySession[]
  clinicalNotes: ClinicalNote[]
  bookings: TherapistBooking[]
  stickers: StickerReward[]
  selectedPatientId: string | null
  isOnline: boolean
  offlineQueue: { sessions: TherapySession[]; assignments: ExerciseAssignment[] }

  setSelectedPatient: (id: string | null) => void
  setOnlineStatus: (status: boolean) => void

  assignExercise: (patientId: string, phoneme: string, word: string, hint: string) => void
  assignExercises: (patientId: string, exercises: Array<{ phoneme: string; word: string; hint: string }>) => void
  addCustomWord: (patientId: string, word: string) => void

  completeExercise: (
    assignmentId: string,
    result: { score: number; confidence: number; consistency: number; stability: number; duration: number }
  ) => void

  addClinicalNote: (patientId: string, author: string, content: string, type: 'clinical' | 'general' | 'incident') => void
  addBooking: (patientId: string, dateTime: Date, notes?: string) => void
  unlockSticker: (title: string, iconName: string) => void
  syncOfflineQueue: () => void

  getAssignmentsForPatient: (patientId: string) => ExerciseAssignment[]
  getPendingAssignments: (patientId: string) => ExerciseAssignment[]
  getCompletedAssignments: (patientId: string) => ExerciseAssignment[]
  getSessionsForPatient: (patientId: string) => TherapySession[]
  getPatientById: (id: string) => Patient | undefined
}

let nextId = 1
const genId = () => `ex-${nextId++}`

const DEFAULT_PATIENTS: Patient[] = [
  { id: 'p1', name: 'Aarav Sharma', age: 7, avatar: '', riskLevel: 'medium', targetPhonemes: ['r', 's', 'sh'], therapistId: 't1', parentId: 'par1', parentName: 'Neha Sharma', enrolledDate: new Date('2025-09-15'), notes: 'Shows good progress with /r/ in initial position. Needs work on /s/ clusters.', customWords: ['रस्सी', 'सूरज', 'rabbit', 'sun'] },
  { id: 'p2', name: 'Priya Patel', age: 6, avatar: '', riskLevel: 'low', targetPhonemes: ['th', 'r'], therapistId: 't1', parentId: 'par2', parentName: 'Raj Patel', enrolledDate: new Date('2025-10-01'), notes: 'Mild articulation delay. Responds well to visual cues.', customWords: ['थाली', 'thumb'] },
  { id: 'p3', name: 'Rohan Singh', age: 8, avatar: '', riskLevel: 'high', targetPhonemes: ['s', 'sh', 'ch', 'j'], therapistId: 't1', parentId: 'par3', parentName: 'Priya Singh', enrolledDate: new Date('2025-08-20'), notes: 'Moderate phonological disorder. Multiple sound errors requiring intensive intervention.', customWords: ['शेर', 'star', 'shoe'] },
  { id: 'p4', name: 'Ananya Gupta', age: 5, avatar: '', riskLevel: 'low', targetPhonemes: ['p', 'b', 'm'], therapistId: 't1', parentId: 'par4', parentName: 'Deepa Gupta', enrolledDate: new Date('2025-11-10'), notes: 'Early intervention. Bilabial sounds emerging.', customWords: ['पतंग', 'ball', 'moon'] },
  { id: 'p5', name: 'Vihaan Kumar', age: 7, avatar: '', riskLevel: 'medium', targetPhonemes: ['l', 'r', 's'], therapistId: 't1', parentId: 'par5', parentName: 'Anita Kumar', enrolledDate: new Date('2025-09-28'), notes: 'Liquid simplification. Making progress with /l/ in medial position.', customWords: ['लाल', 'leaf', 'lock'] },
]

// Generate 50 sessions of historical data
const SEEDED_SESSIONS = generateSeededSessions(DEFAULT_PATIENTS)
const SEEDED_ASSIGNMENTS = SEEDED_SESSIONS.flatMap((s) => s.exercises)

// Generate initial pending assignments
const INITIAL_PENDING_ASSIGNMENTS: ExerciseAssignment[] = DEFAULT_PATIENTS.flatMap((p) => {
  return p.targetPhonemes.map((ph, index) => ({
    id: `ex-init-pending-${p.id}-${ph}-${index}`,
    patientId: p.id,
    phoneme: ph,
    word: ph === 'r' ? 'rabbit' : ph === 's' ? 'sun' : ph === 'sh' ? 'ship' : ph === 'th' ? 'thumb' : ph === 'p' ? 'pen' : 'ball',
    hint: `Practice the /${ph}/ sound clearly.`,
    assignedDate: new Date(),
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    completedDate: null,
    score: null,
    confidence: null,
    consistency: null,
    stability: null,
    duration: null,
    status: 'assigned' as const,
  }))
})

const DEFAULT_CLINICAL_NOTES: ClinicalNote[] = [
  { id: 'n1', patientId: 'p1', author: 'Dr. Sarah Chen', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), content: 'Aarav is showing good /r/ sound stability. We should push for full word practice next week.', type: 'clinical' },
  { id: 'n2', patientId: 'p1', author: 'Dr. Sarah Chen', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), content: 'Aarav stuttered slightly when pronouncing /s/ clusters. Reminded parent to practice slowly.', type: 'clinical' },
  { id: 'n3', patientId: 'p2', author: 'Dr. Sarah Chen', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), content: 'Priya makes excellent tongue adjustments for /th/. Advised to practice conversational words.', type: 'clinical' },
  { id: 'n4', patientId: 'p3', author: 'Dr. Sarah Chen', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), content: 'Rohan showed a temporary regression in /sh/ sounds during today\'s call. Will schedule a longer session.', type: 'incident' },
  { id: 'n5', patientId: 'p4', author: 'Dr. Sarah Chen', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), content: 'Ananya is very young but responds well to the Rocket game. Keeping targets simple: /p/, /b/, /m/.', type: 'general' },
  { id: 'n6', patientId: 'p5', author: 'Dr. Sarah Chen', date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), content: 'Vihaan has mastered /l/ in isolation. Medal rewarded. Proceed to medial /l/ exercises.', type: 'clinical' }
]

const DEFAULT_BOOKINGS: TherapistBooking[] = [
  { id: 'b1', patientId: 'p1', dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), status: 'confirmed', notes: 'Monthly speech check-up and exercise mapping.' }
]

const DEFAULT_STICKERS: StickerReward[] = [
  { id: 'st1', title: 'First Flight', unlockedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), iconName: 'rocket' },
  { id: 'st2', title: 'Phoneme Starter', unlockedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), iconName: 'star' }
]

export const useTherapyStore = create<TherapyState>((set, get) => ({
  patients: DEFAULT_PATIENTS,
  assignments: [...SEEDED_ASSIGNMENTS, ...INITIAL_PENDING_ASSIGNMENTS],
  sessions: SEEDED_SESSIONS,
  clinicalNotes: DEFAULT_CLINICAL_NOTES,
  bookings: DEFAULT_BOOKINGS,
  stickers: DEFAULT_STICKERS,
  selectedPatientId: 'p1',
  isOnline: true,
  offlineQueue: { sessions: [], assignments: [] },

  setSelectedPatient: (id) => set({ selectedPatientId: id }),
  
  setOnlineStatus: (status) => {
    set({ isOnline: status })
    if (status) {
      get().syncOfflineQueue()
    }
  },

  assignExercise: (patientId, phoneme, word, hint) =>
    set((state) => ({
      assignments: [
        ...state.assignments,
        {
          id: genId(),
          patientId,
          phoneme,
          word,
          hint,
          assignedDate: new Date(),
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          completedDate: null,
          score: null,
          confidence: null,
          consistency: null,
          stability: null,
          duration: null,
          status: 'assigned',
        },
      ],
    })),

  assignExercises: (patientId, exercises) =>
    set((state) => ({
      assignments: [
        ...state.assignments,
        ...exercises.map((ex) => ({
          id: genId(),
          patientId,
          phoneme: ex.phoneme,
          word: ex.word,
          hint: ex.hint,
          assignedDate: new Date(),
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          completedDate: null,
          score: null,
          confidence: null,
          consistency: null,
          stability: null,
          duration: null,
          status: 'assigned' as const,
        })),
      ],
    })),

  addCustomWord: (patientId, word) =>
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId ? { ...p, customWords: [...(p.customWords ?? []), word] } : p
      ),
    })),

  completeExercise: (assignmentId, result) => {
    const { isOnline } = get()
    
    set((state) => {
      // Find the assignment to modify
      const updatedAssignments = state.assignments.map((a) =>
        a.id === assignmentId
          ? {
              ...a,
              status: 'completed' as const,
              completedDate: new Date(),
              score: result.score,
              confidence: result.confidence,
              consistency: result.consistency,
              stability: result.stability,
              duration: result.duration,
            }
          : a
      )

      const completed = updatedAssignments.find((a) => a.id === assignmentId)
      if (!completed || completed.status !== 'completed') return { assignments: updatedAssignments }

      const patientId = completed.patientId

      // Build simulated session
      const newSession: TherapySession = {
        id: `sess-${patientId}-${Date.now()}`,
        patientId,
        date: new Date(),
        duration: result.duration,
        phonemeAccuracy: result.score,
        voiceStability: result.stability,
        consistency: result.consistency,
        exerciseCount: 1,
        exercises: [completed],
        isSynced: isOnline,
      }

      if (!isOnline) {
        // Queue it for later sync
        return {
          assignments: updatedAssignments,
          offlineQueue: {
            sessions: [...state.offlineQueue.sessions, newSession],
            assignments: [...state.offlineQueue.assignments, completed],
          },
        }
      }

      // Check if session exists for this patient today
      const todaySessions = state.sessions.filter(
        (s) => s.patientId === patientId && s.date.toDateString() === new Date().toDateString()
      )

      if (todaySessions.length > 0) {
        const existing = todaySessions[0]
        const relevant = updatedAssignments.filter(
          (a) => a.patientId === patientId && a.completedDate?.toDateString() === new Date().toDateString()
        )
        const avgScore = relevant.reduce((sum, a) => sum + (a.score ?? 0), 0) / Math.max(1, relevant.length)
        const avgConsistency = relevant.reduce((sum, a) => sum + (a.consistency ?? 0), 0) / Math.max(1, relevant.length)
        const avgStability = relevant.reduce((sum, a) => sum + (a.stability ?? 0), 0) / Math.max(1, relevant.length)

        return {
          assignments: updatedAssignments,
          sessions: state.sessions.map((s) =>
            s.id === existing.id
              ? {
                  ...s,
                  phonemeAccuracy: Math.round(avgScore * 100) / 100,
                  consistency: Math.round(avgConsistency * 100) / 100,
                  voiceStability: Math.round(avgStability * 100) / 100,
                  exerciseCount: relevant.length,
                  exercises: relevant,
                }
              : s
          ),
        }
      }

      return {
        assignments: updatedAssignments,
        sessions: [...state.sessions, newSession],
      }
    })
  },

  addClinicalNote: (patientId, author, content, type) =>
    set((state) => ({
      clinicalNotes: [
        ...state.clinicalNotes,
        {
          id: `note-${Date.now()}`,
          patientId,
          author,
          date: new Date(),
          content,
          type,
        },
      ],
    })),

  addBooking: (patientId, dateTime, notes) =>
    set((state) => ({
      bookings: [
        ...state.bookings,
        {
          id: `book-${Date.now()}`,
          patientId,
          dateTime,
          status: 'pending',
          notes,
        },
      ],
    })),

  unlockSticker: (title, iconName) =>
    set((state) => {
      if (state.stickers.some((s) => s.title === title)) return {}
      return {
        stickers: [
          ...state.stickers,
          {
            id: `st-${Date.now()}`,
            title,
            unlockedAt: new Date(),
            iconName,
          },
        ],
      }
    }),

  syncOfflineQueue: () => {
    const { offlineQueue, isOnline } = get()
    if (!isOnline || offlineQueue.sessions.length === 0) return

    set((state) => {
      // Sync the sessions
      const syncedSessions = offlineQueue.sessions.map(s => ({ ...s, isSynced: true }))
      
      // Merge sessions with existing ones
      let updatedSessions = [...state.sessions]
      
      syncedSessions.forEach((newSess) => {
        const existingToday = updatedSessions.find(
          (s) => s.patientId === newSess.patientId && s.date.toDateString() === newSess.date.toDateString()
        )
        
        if (existingToday) {
          // Merge
          const allEx = [...existingToday.exercises, ...newSess.exercises]
          const avgScore = allEx.reduce((sum, a) => sum + (a.score ?? 0), 0) / Math.max(1, allEx.length)
          const avgConsistency = allEx.reduce((sum, a) => sum + (a.consistency ?? 0), 0) / Math.max(1, allEx.length)
          const avgStability = allEx.reduce((sum, a) => sum + (a.stability ?? 0), 0) / Math.max(1, allEx.length)
          
          updatedSessions = updatedSessions.map((s) =>
            s.id === existingToday.id
              ? {
                  ...s,
                  phonemeAccuracy: Math.round(avgScore * 100) / 100,
                  consistency: Math.round(avgConsistency * 100) / 100,
                  voiceStability: Math.round(avgStability * 100) / 100,
                  exerciseCount: allEx.length,
                  exercises: allEx,
                }
              : s
          )
        } else {
          updatedSessions.push(newSess)
        }
      })

      return {
        sessions: updatedSessions,
        offlineQueue: { sessions: [], assignments: [] }
      }
    })
  },

  getAssignmentsForPatient: (patientId) =>
    get().assignments.filter((a) => a.patientId === patientId),

  getPendingAssignments: (patientId) =>
    get().assignments.filter((a) => a.patientId === patientId && a.status !== 'completed'),

  getCompletedAssignments: (patientId) =>
    get().assignments.filter((a) => a.patientId === patientId && a.status === 'completed'),

  getSessionsForPatient: (patientId) =>
    get().sessions.filter((s) => s.patientId === patientId),

  getPatientById: (id) => get().patients.find((p) => p.id === id),
}))
