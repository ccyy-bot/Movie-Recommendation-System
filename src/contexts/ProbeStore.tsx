import { create } from 'zustand'
import type { Recommendation } from '@/types'
import { useAuthStore } from '@/contexts/AuthProvider'

function storageKey(): string {
  const user = useAuthStore.getState().user
  return user ? `probe_results_${user.email}` : 'probe_results_anonymous'
}

function preferenceKey(): string {
  const user = useAuthStore.getState().user
  return user ? `probe_prefs_${user.email}` : 'probe_prefs_anonymous'
}

export interface PreferenceData {
  likedGenres: string[]
  likedIds: string[]
  dislikedIds: string[]
  likedRatings: number[]
}

interface ProbeState {
  probeResults: Recommendation[]
  preferences: PreferenceData
  showResults: boolean

  setResults: (results: Recommendation[]) => void
  clear: () => void
  setShowResults: (v: boolean) => void
  loadSaved: () => boolean
  trackLike: (movieId: string, genres: string[], rating: number) => void
  trackDislike: (movieId: string) => void
  resetPreferences: () => void
}

export const useProbeStore = create<ProbeState>((set, get) => {
  const savedPreferences = (): PreferenceData => {
    try {
      const raw = localStorage.getItem(preferenceKey())
      if (raw) return JSON.parse(raw)
    } catch { /* ignore */ }
    return { likedGenres: [], likedIds: [], dislikedIds: [], likedRatings: [] }
  }

  return {
    probeResults: [],
    preferences: savedPreferences(),
    showResults: false,

    setResults: (results) => {
      localStorage.setItem(storageKey(), JSON.stringify(results))
      set({ probeResults: results, showResults: true })
    },

    clear: () => {
      const user = useAuthStore.getState().user
      if (user) {
        localStorage.removeItem(`probe_results_${user.email}`)
        localStorage.removeItem(`probe_prefs_${user.email}`)
      }
      set({ probeResults: [], showResults: false })
    },

    setShowResults: (v) => set({ showResults: v }),

    loadSaved: () => {
      try {
        const raw = localStorage.getItem(storageKey())
        if (!raw) return false
        const results = JSON.parse(raw) as Recommendation[]
        if (!Array.isArray(results) || results.length === 0) return false
        set({ probeResults: results, showResults: true })
        return true
      } catch {
        return false
      }
    },

    trackLike: (movieId, genres, rating) => {
      const prefs = get().preferences
      const updated: PreferenceData = {
        likedGenres: [...new Set([...prefs.likedGenres, ...genres])],
        likedIds: [...prefs.likedIds, movieId],
        dislikedIds: [...prefs.dislikedIds],
        likedRatings: [...prefs.likedRatings, rating],
      }
      localStorage.setItem(preferenceKey(), JSON.stringify(updated))
      set({ preferences: updated })
    },

    trackDislike: (movieId) => {
      const prefs = get().preferences
      const updated: PreferenceData = {
        ...prefs,
        dislikedIds: [...prefs.dislikedIds, movieId],
      }
      localStorage.setItem(preferenceKey(), JSON.stringify(updated))
      set({ preferences: updated })
    },

    resetPreferences: () => {
      const empty: PreferenceData = { likedGenres: [], likedIds: [], dislikedIds: [], likedRatings: [] }
      localStorage.setItem(preferenceKey(), JSON.stringify(empty))
      set({ preferences: empty })
    },
  }
})
