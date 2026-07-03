import { create } from 'zustand'
import type { GameState, Mission } from '@/types'

function generateMissions(): Mission[] {
  return [
    { id: 'm1', title: 'Practice for 10 minutes', description: 'Complete a 10-minute therapy session', reward: 100, completed: false },
    { id: 'm2', title: 'Perfect /r/ sound', description: 'Score 90% or higher on /r/ exercises', reward: 200, completed: false },
    { id: 'm3', title: '5-day streak', description: 'Practice every day for 5 days', reward: 300, completed: true },
    { id: 'm4', title: 'Collect 50 coins', description: 'Collect 50 coins in the voice game', reward: 150, completed: false },
    { id: 'm5', title: 'Complete all exercises', description: 'Finish all assigned exercises for today', reward: 250, completed: false },
  ]
}

interface GameStore extends GameState {
  missions: Mission[]
  highScore: number
  startGame: () => void
  endGame: () => void
  addScore: (points: number) => void
  addCoin: () => void
  loseLife: () => void
  levelUp: () => void
  completeMission: (id: string) => void
  reset: () => void
}

export const useGameStore = create<GameStore>((set) => ({
  score: 0,
  level: 1,
  lives: 3,
  coins: 0,
  isPlaying: false,
  isGameOver: false,
  missions: generateMissions(),
  highScore: 0,

  startGame: () => set({ isPlaying: true, isGameOver: false, score: 0, lives: 3, coins: 0, level: 1 }),
  endGame: () => set((s) => ({ isPlaying: false, isGameOver: true, highScore: Math.max(s.highScore, s.score) })),
  addScore: (points) => set((s) => ({ score: s.score + points })),
  addCoin: () => set((s) => ({ coins: s.coins + 1, score: s.score + 10 })),
  loseLife: () => set((s) => {
    const lives = s.lives - 1
    return lives <= 0 ? { lives: 0, isPlaying: false, isGameOver: true, highScore: Math.max(s.highScore, s.score) } : { lives }
  }),
  levelUp: () => set((s) => ({ level: s.level + 1 })),
  completeMission: (id) => set((s) => ({
    missions: s.missions.map((m) => m.id === id ? { ...m, completed: true } : m),
    score: s.score + (s.missions.find((m) => m.id === id)?.reward ?? 0),
  })),
  reset: () => set({ score: 0, level: 1, lives: 3, coins: 0, isPlaying: false, isGameOver: false }),
}))
