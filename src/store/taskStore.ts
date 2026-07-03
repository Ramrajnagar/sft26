import { create } from 'zustand'

interface Task {
  id: string
  title: string
  description: string
  assignedDate: Date
  completed: boolean
  phoneme: string
}

interface TaskState {
  tasks: Task[]
  addTask: (task: Omit<Task, 'id' | 'completed'>) => void
  completeTask: (id: string) => void
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [
    { id: 't1', title: 'Practice /r/ words', description: 'Rabbit, Rain, Red, Run', assignedDate: new Date(), completed: false, phoneme: 'r' },
    { id: 't2', title: 'Practice /s/ words', description: 'Sun, Star, Snake, Sand', assignedDate: new Date(), completed: false, phoneme: 's' },
    { id: 't3', title: 'Practice /sh/ words', description: 'Ship, Shell, Shoe, Fish', assignedDate: new Date(), completed: true, phoneme: 'sh' },
  ],
  addTask: (task) => set((s) => ({
    tasks: [...s.tasks, { ...task, id: `t${Date.now()}`, completed: false }],
  })),
  completeTask: (id) => set((s) => ({
    tasks: s.tasks.map((t) => t.id === id ? { ...t, completed: true } : t),
  })),
}))
