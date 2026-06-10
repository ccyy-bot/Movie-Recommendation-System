import { create } from 'zustand'
import type { UserMovieMark, WatchStatus } from '@/types'
import { getMarks, setMark, removeMark, getMark } from '@/services/userDataService'

interface MarkState {
  marks: UserMovieMark[]
  getMark: (movieId: string) => UserMovieMark | undefined
  setMark: (movieId: string, status: WatchStatus) => void
  removeMark: (movieId: string) => void
  refresh: () => void
}

export const useMarkStore = create<MarkState>((set, get) => ({
  marks: getMarks(),

  getMark: (movieId) => getMark(movieId),

  setMark: async (movieId, status) => {
    const marks = await setMark(movieId, status)
    set({ marks })
  },

  removeMark: async (movieId) => {
    const marks = await removeMark(movieId)
    set({ marks })
  },

  refresh: () => {
    set({ marks: getMarks() })
  },
}))