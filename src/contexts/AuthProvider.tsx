import { create } from 'zustand'

interface User {
  username: string
  email: string
  avatar: string
}

interface AuthState {
  user: User | null
  isLoggedIn: boolean
  login: (email: string, password: string) => boolean
  register: (username: string, email: string, password: string) => boolean
  logout: () => void
}

const STORAGE_KEY = 'movie_recommender_user'

function loadUser(): { user: User | null; isLoggedIn: boolean } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const user = JSON.parse(stored) as User
      return { user, isLoggedIn: true }
    }
  } catch { /* ignore */ }
  return { user: null, isLoggedIn: false }
}

function saveUser(user: User) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export const useAuthStore = create<AuthState>((set, get) => {
  const saved = loadUser()

  return {
    ...saved,

    login: (email: string, password: string) => {
      const stored = localStorage.getItem(`user_${email}`)
      if (!stored) return false
      const data = JSON.parse(stored)
      if (data.password !== password) return false
      const user: User = { username: data.username, email, avatar: email.charAt(0).toUpperCase() }
      saveUser(user)
      set({ user, isLoggedIn: true })
      return true
    },

    register: (username: string, email: string, password: string) => {
      if (localStorage.getItem(`user_${email}`)) return false
      localStorage.setItem(`user_${email}`, JSON.stringify({ username, email, password }))
      const user: User = { username, email, avatar: email.charAt(0).toUpperCase() }
      saveUser(user)
      set({ user, isLoggedIn: true })
      return true
    },

    logout: () => {
      localStorage.removeItem(STORAGE_KEY)
      set({ user: null, isLoggedIn: false })
    },
  }
})
