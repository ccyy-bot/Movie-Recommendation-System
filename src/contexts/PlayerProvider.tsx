import { create } from 'zustand'
import type { Soundtrack } from '@/types'

interface PlayerState {
  currentTrack: Soundtrack | null
  playlist: Soundtrack[]
  isPlaying: boolean
  currentTime: number
  duration: number
  audioRef: HTMLAudioElement | null

  play: (track: Soundtrack) => void
  playPlaylist: (tracks: Soundtrack[], startIndex?: number) => void
  pause: () => void
  resume: () => void
  togglePlay: () => void
  next: () => void
  prev: () => void
  seek: (time: number) => void
  setAudioRef: (ref: HTMLAudioElement) => void
  updateTime: (currentTime: number, duration: number) => void
  onEnded: () => void
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  playlist: [],
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  audioRef: null,

  play: (track) => {
    const { audioRef } = get()
    if (audioRef) {
      if (track.previewUrl) {
        audioRef.src = track.previewUrl
      }
      audioRef.currentTime = 0
      audioRef.play().catch(() => {})
      set({ currentTrack: track, isPlaying: true, currentTime: 0, duration: 0 })
    } else {
      set({ currentTrack: track, isPlaying: true })
    }
  },

  playPlaylist: (tracks, startIndex = 0) => {
    const track = tracks[startIndex]
    if (!track) return
    const { audioRef } = get()
    set({ playlist: tracks })
    if (audioRef) {
      if (track.previewUrl) {
        audioRef.src = track.previewUrl
      }
      audioRef.currentTime = 0
      audioRef.play().catch(() => {})
      set({ currentTrack: track, isPlaying: true, currentTime: 0, duration: 0 })
    } else {
      set({ currentTrack: track, isPlaying: true })
    }
  },

  pause: () => {
    const { audioRef } = get()
    if (audioRef) audioRef.pause()
    set({ isPlaying: false })
  },

  resume: () => {
    const { audioRef } = get()
    if (audioRef) audioRef.play().catch(() => {})
    set({ isPlaying: true })
  },

  togglePlay: () => {
    const { isPlaying, audioRef } = get()
    if (isPlaying) {
      if (audioRef) audioRef.pause()
      set({ isPlaying: false })
    } else {
      if (audioRef) audioRef.play().catch(() => {})
      set({ isPlaying: true })
    }
  },

  next: () => {
    const { playlist, currentTrack } = get()
    if (playlist.length === 0 || !currentTrack) return
    const currentIndex = playlist.findIndex(t => t.id === currentTrack.id)
    const nextIndex = currentIndex + 1 >= playlist.length ? 0 : currentIndex + 1
    const nextTrack = playlist[nextIndex]
    if (!nextTrack) return
    const { audioRef } = get()
    if (audioRef) {
      if (nextTrack.previewUrl) audioRef.src = nextTrack.previewUrl
      audioRef.currentTime = 0
      audioRef.play().catch(() => {})
    }
    set({ currentTrack: nextTrack, isPlaying: true, currentTime: 0, duration: 0 })
  },

  prev: () => {
    const { playlist, currentTrack } = get()
    if (playlist.length === 0 || !currentTrack) return
    const currentIndex = playlist.findIndex(t => t.id === currentTrack.id)
    const prevIndex = currentIndex - 1 < 0 ? playlist.length - 1 : currentIndex - 1
    const prevTrack = playlist[prevIndex]
    if (!prevTrack) return
    const { audioRef } = get()
    if (audioRef) {
      if (prevTrack.previewUrl) audioRef.src = prevTrack.previewUrl
      audioRef.currentTime = 0
      audioRef.play().catch(() => {})
    }
    set({ currentTrack: prevTrack, isPlaying: true, currentTime: 0, duration: 0 })
  },

  seek: (time) => {
    const { audioRef } = get()
    if (audioRef) {
      audioRef.currentTime = time
    }
    set({ currentTime: time })
  },

  setAudioRef: (ref) => {
    set({ audioRef: ref })
  },

  updateTime: (currentTime, duration) => {
    set({ currentTime, duration })
  },

  onEnded: () => {
    const { playlist, currentTrack } = get()
    if (playlist.length > 0 && currentTrack) {
      const currentIndex = playlist.findIndex(t => t.id === currentTrack.id)
      if (currentIndex + 1 < playlist.length) {
        get().next()
        return
      }
    }
    set({ isPlaying: false, currentTime: 0 })
  },
}))
