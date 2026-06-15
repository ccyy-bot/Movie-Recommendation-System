import { create } from 'zustand'
import type { User } from '@/types'
import { apiRegister, apiLogin } from '@/services/apiClient'

// 内置唯一管理员账号
const ADMIN_EMAIL = 'admin@qq.com'
const ADMIN_PASSWORD = 'admin'

function isAdminAccount(email: string, password: string): boolean {
  return email === ADMIN_EMAIL && password === ADMIN_PASSWORD
}

interface AuthState {
  user: User | null
  isLoggedIn: boolean
  justLoggedIn: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  clearJustLoggedIn: () => void
}

const STORAGE_KEY = 'movie_recommender_user'

function saveUser(user: User) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

function loadUser(): { user: User | null; isLoggedIn: boolean } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      const user: User = {
        username: parsed.username,
        email: parsed.email,
        avatar: parsed.avatar || parsed.email?.charAt(0).toUpperCase(),
        role: parsed.role || (parsed.email?.includes('admin') ? 'admin' : 'user'),
      }
      return { user, isLoggedIn: true }
    }
  } catch { /* ignore */ }
  return { user: null, isLoggedIn: false }
}

// 本地注册（回退用）
function localRegister(username: string, email: string, password: string): boolean {
  if (localStorage.getItem(`user_${email}`)) return false
  localStorage.setItem(`user_${email}`, JSON.stringify({ username, email, password }))
  return true
}

// 本地登录（回退用）
function localLogin(email: string, password: string): boolean {
  const stored = localStorage.getItem(`user_${email}`)
  if (!stored) return false
  const data = JSON.parse(stored)
  return data.password === password
}

const initial = loadUser()

export const useAuthStore = create<AuthState>((set, get) => ({
  ...initial,
  justLoggedIn: false,

  login: async (email, password) => {
    // 内置管理员账号：最高优先级，不走后端API，不需要注册
    if (isAdminAccount(email, password)) {
      const adminUser: User = {
        username: '管理员',
        email: ADMIN_EMAIL,
        avatar: 'A',
        role: 'admin',
      }
      saveUser(adminUser)
      // 同时注册管理员到localStorage用户表，确保后台管理可以正常读取数据
      if (!localStorage.getItem(`user_${ADMIN_EMAIL}`)) {
        localStorage.setItem(`user_${ADMIN_EMAIL}`, JSON.stringify({ username: '管理员', email: ADMIN_EMAIL, password: ADMIN_PASSWORD }))
      }
      set({ user: adminUser, isLoggedIn: true, justLoggedIn: true })
      return { success: true }
    }

    // 优先使用后端 API
    try {
      const res = await apiLogin(email, password)
      const user: User = {
        username: res.user.username,
        email: res.user.email,
        avatar: res.user.avatar,
        role: res.user.role as 'user' | 'admin',
      }
      saveUser(user)
      set({ user, isLoggedIn: true, justLoggedIn: true })
      return { success: true }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '登录失败'
      // 后端不可用时，回退到 localStorage 登录
      if (localLogin(email, password)) {
        const user: User = { username: email.split('@')[0], email, avatar: email.charAt(0).toUpperCase(), role: email.includes('admin') ? 'admin' : 'user' }
        saveUser(user)
        set({ user, isLoggedIn: true, justLoggedIn: true })
        return { success: true }
      }
      return { success: false, error: msg }
    }
  },

  register: async (username, email, password) => {
    // 禁止注册管理员账号
    if (email === ADMIN_EMAIL) {
      return { success: false, error: '该邮箱为系统保留账号，不可注册' }
    }

    // 优先使用后端 API
    try {
      const res = await apiRegister(username, email, password)
      const user: User = {
        username: res.user.username,
        email: res.user.email,
        avatar: res.user.avatar,
        role: res.user.role as 'user' | 'admin',
      }
      saveUser(user)
      // 同时写入 localStorage，确保管理后台能读取到新用户
      localRegister(username, email, password)
      set({ user, isLoggedIn: true, justLoggedIn: true })
      return { success: true }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '注册失败'
      // 后端不可用时，回退到 localStorage 注册
      if (localRegister(username, email, password)) {
        const user: User = { username, email, avatar: email.charAt(0).toUpperCase(), role: email.includes('admin') ? 'admin' : 'user' }
        saveUser(user)
        set({ user, isLoggedIn: true, justLoggedIn: true })
        return { success: true }
      }
      return { success: false, error: msg }
    }
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY)
    set({ user: null, isLoggedIn: false, justLoggedIn: false })
  },

  clearJustLoggedIn: () => set({ justLoggedIn: false }),
}))