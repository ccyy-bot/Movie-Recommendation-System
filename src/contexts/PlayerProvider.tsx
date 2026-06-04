import { create } from 'zustand'
import type { Soundtrack } from '@/types'

interface PlayerState {
  currentTrack: Soundtrack | null
  isPlaying: boolean
  play: (track: Soundtrack) => void
  pause: () => void
  resume: () => void
  togglePlay: () => void
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  isPlaying: false,
  play: (track) => set({ currentTrack: track, isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  resume: () => set({ isPlaying: true }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
}))
