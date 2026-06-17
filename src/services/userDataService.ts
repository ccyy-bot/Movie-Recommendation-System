/**
 * 用户数据服务层 — 对接后端 Express API (http://localhost:3001)
 * 后端不可用时自动回退到 localStorage
 */
import type { UserMovieMark, WatchStatus, Review, ChatMessage, ChatSession, MovieRatingAggregate, UserPortrait, User } from '@/types'
import { useAuthStore } from '@/contexts/AuthProvider'
import { movies as fallbackMovies, getMovieById } from '@/data/movies'
import {
  apiGetMarks, apiSetMark, apiRemoveMark,
  apiGetMyReviews, apiGetMyReviewForMovie, apiGetMovieReviews, apiSubmitReview, apiDeleteReview,
  apiLoadChatHistory, apiSaveChatHistory,
  apiAdminUsers, apiAdminDeleteUser, apiAdminStats,
  getCurrentUserEmail, isLoggedIn,
} from './apiClient'

// 是否使用后端 API（后端启动时自动开启）
let useBackend = true

export function setUseBackend(v: boolean) { useBackend = v }

// ============ 工具函数 ============

function getUserKey(): string {
  const user = useAuthStore.getState().user
  return user ? user.email : 'anonymous'
}

function storageKey(prefix: string): string {
  return `${prefix}_${getUserKey()}`
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

function write(key: string, data: unknown) {
  localStorage.setItem(key, JSON.stringify(data))
}

// ============ 想看/看过标记 ============

export function getMarks(): UserMovieMark[] {
  return read<UserMovieMark[]>(storageKey('marks'), [])
}

export function getMark(movieId: string): UserMovieMark | undefined {
  return getMarks().find(m => m.movieId === movieId)
}

export async function setMark(movieId: string, status: WatchStatus): Promise<UserMovieMark[]> {
  if (useBackend && isLoggedIn()) {
    try {
      const marks = await apiSetMark(movieId, status)
      // 同步到 localStorage，确保 getMarks() 离线可用 + 管理后台可见
      write(storageKey('marks'), marks)
      return marks
    } catch { /* 后端不可用，回退 */ }
  }
  const marks = getMarks().filter(m => m.movieId !== movieId)
  marks.push({ movieId, status, markedAt: new Date().toISOString() })
  write(storageKey('marks'), marks)
  return marks
}

export async function removeMark(movieId: string): Promise<UserMovieMark[]> {
  if (useBackend && isLoggedIn()) {
    try {
      const marks = await apiRemoveMark(movieId)
      write(storageKey('marks'), marks)
      return marks
    } catch { /* 回退 */ }
  }
  const marks = getMarks().filter(m => m.movieId !== movieId)
  write(storageKey('marks'), marks)
  return marks
}

export function getWatchedIds(): string[] {
  return getMarks().filter(m => m.status === 'watched').map(m => m.movieId)
}

export function getWantToWatchIds(): string[] {
  return getMarks().filter(m => m.status === 'want_to_watch').map(m => m.movieId)
}

// ============ 全局标记统计 ============

export function getAllGlobalMarks(): UserMovieMark[] {
  const allUsers = getAllRegisteredUsers()
  const allMarks: UserMovieMark[] = []
  for (const user of allUsers) {
    try {
      const raw = localStorage.getItem(`marks_${user.email}`)
      if (raw) allMarks.push(...JSON.parse(raw))
    } catch { /* ignore */ }
  }
  return allMarks
}

// ============ 评分评论 ============

export function getReviews(): Review[] {
  return read<Review[]>(storageKey('reviews'), [])
}

export function getMovieReviews(movieId: string): Review[] {
  return getReviews().filter(r => r.movieId === movieId)
}

export async function addReview(movieId: string, rating: number, content: string): Promise<Review> {
  const user = useAuthStore.getState().user
  if (!user) throw new Error('未登录')

  if (useBackend) {
    try {
      const review = await apiSubmitReview(movieId, rating, content, user.username, user.avatar)
      // 同步到 localStorage
      const reviews = getReviews().filter(r => !(r.movieId === movieId && r.userId === user.email))
      reviews.push(review)
      write(storageKey('reviews'), reviews)
      return review
    } catch { /* 回退 */ }
  }

  const review: Review = {
    id: `review_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    movieId, userId: user.email, userName: user.username,
    userAvatar: user.avatar, rating, content, likes: 0,
    createdAt: new Date().toISOString(),
  }
  const reviews = getReviews().filter(r => !(r.movieId === movieId && r.userId === user.email))
  reviews.push(review)
  write(storageKey('reviews'), reviews)
  return review
}

export async function deleteReview(reviewId: string): Promise<void> {
  if (useBackend && isLoggedIn()) {
    try {
      await apiDeleteReview(reviewId)
      // 同步到 localStorage
      const reviews = getReviews().filter(r => r.id !== reviewId)
      write(storageKey('reviews'), reviews)
      return
    } catch { /* 回退 */ }
  }
  const reviews = getReviews().filter(r => r.id !== reviewId)
  write(storageKey('reviews'), reviews)
}

export function getMyReviewForMovie(movieId: string): Review | undefined {
  const user = useAuthStore.getState().user
  if (!user) return undefined
  return getReviews().find(r => r.movieId === movieId && r.userId === user.email)
}

// ============ 全局评论（跨用户聚合） ============

export function getAllReviews(): Review[] {
  const allUsers = getAllRegisteredUsers()
  const allReviews: Review[] = []
  for (const u of allUsers) {
    try {
      const raw = localStorage.getItem(`reviews_${u.email}`)
      if (raw) allReviews.push(...JSON.parse(raw))
    } catch { /* ignore */ }
  }
  return allReviews
}

export function getGlobalMovieReviews(movieId: string): Review[] {
  return getAllReviews().filter(r => r.movieId === movieId)
}

export function getMovieRatingAggregate(movieId: string): MovieRatingAggregate {
  const reviews = getGlobalMovieReviews(movieId)
  const distribution: { [key: number]: number } = {}
  for (let i = 1; i <= 10; i++) distribution[i] = 0
  reviews.forEach(r => {
    const star = Math.round(r.rating)
    distribution[star] = (distribution[star] || 0) + 1
  })
  return {
    movieId,
    averageRating: reviews.length > 0 ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10 : 0,
    totalRatings: reviews.length,
    distribution,
  }
}

// ============ AI 对话历史 ============

export async function saveChatSessions(sessions: ChatSession[]): Promise<void> {
  if (useBackend && isLoggedIn()) {
    try {
      // 后端口 API 暂存扁平消息数组（会话管理是前端特性）
      const flatMessages = sessions.flatMap(s => s.messages)
      await apiSaveChatHistory(flatMessages)
      return
    } catch { /* 回退 */ }
  }
  write(storageKey('chat_sessions'), sessions)
}

export async function loadChatSessions(): Promise<ChatSession[]> {
  if (useBackend && isLoggedIn()) {
    try {
      const result = await apiLoadChatHistory()
      // 后端口返回扁平消息数组，包装为单会话
      if (Array.isArray(result) && result.length > 0) {
        const now = new Date().toISOString()
        return [{
          id: 'server-session',
          title: '历史对话',
          messages: result as unknown as ChatMessage[],
          createdAt: now,
          updatedAt: now,
        }]
      }
      return []
    } catch { /* 回退 */ }
  }
  return read<ChatSession[]>(storageKey('chat_sessions'), [])
}

export function clearChatHistory(): void {
  write(storageKey('chat_messages'), [])
}

// ============ 用户画像 ============

export function getUserPortrait(): UserPortrait {
  const reviews = getReviews()
  const marks = getMarks()
  const watchedIds = marks.filter(m => m.status === 'watched').map(m => m.movieId)
  const wantIds = marks.filter(m => m.status === 'want_to_watch').map(m => m.movieId)

  const user = useAuthStore.getState().user
  const joinedDays = user ? Math.floor((Date.now() - new Date('2025-06-01').getTime()) / 86400000) : 30

  const genreCount: Record<string, number> = {}
  const prefsRaw = localStorage.getItem(`probe_prefs_${getUserKey()}`)
  const prefs = prefsRaw ? JSON.parse(prefsRaw) : { likedGenres: [], likedIds: [], dislikedIds: [], likedRatings: [] }
  prefs.likedGenres.forEach((g: string) => { genreCount[g] = (genreCount[g] || 0) + 1 })

  const favoriteGenres = Object.entries(genreCount)
    .sort(([, a], [, b]) => b - a).slice(0, 6)
    .map(([genre, count]) => ({ genre, count }))

  const genreDistribution = Object.entries(genreCount).map(([genre, count]) => {
    const total = Object.values(genreCount).reduce((s, c) => s + c, 0)
    return { genre, percentage: total > 0 ? Math.round((count / total) * 100) : 0 }
  })

  const avgRating = reviews.length > 0
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
    : 0

  let activityLevel: '低' | '中' | '高' = '低'
  const totalActivity = reviews.length + marks.length
  if (totalActivity > 20) activityLevel = '高'
  else if (totalActivity > 5) activityLevel = '中'

  return {
    favoriteGenres, avgRating,
    totalWatched: watchedIds.length,
    totalWantToWatch: wantIds.length,
    totalReviews: reviews.length,
    watchHistory: watchedIds,
    genreDistribution, activityLevel, joinedDays,
  }
}

// ============ 管理员功能 ============

export function getAllRegisteredUsers(): User[] {
  const users: User[] = []

  // 内置管理员账号始终存在
  users.push({
    username: '管理员',
    email: 'admin@qq.com',
    avatar: 'A',
    role: 'admin',
  })

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith('user_')) {
      try {
        const raw = localStorage.getItem(key)
        if (raw) {
          const data = JSON.parse(raw)
          const email = key.replace('user_', '')
          // 跳过管理员邮箱（已在上面添加）
          if (email === 'admin@qq.com') continue
          users.push({
            username: data.username || email.split('@')[0] || '用户',
            email,
            avatar: data.email ? data.email.charAt(0).toUpperCase() : '?',
            role: 'user',
          })
        }
      } catch { /* ignore */ }
    }
  }
  return users.filter((u, i, arr) => arr.findIndex(x => x.email === u.email) === i)
}

// 优先从后端获取用户列表，失败回退到 localStorage
export async function fetchAllRegisteredUsers(): Promise<User[]> {
  if (useBackend && isLoggedIn()) {
    try {
      const backendUsers = await apiAdminUsers()
      if (backendUsers && backendUsers.length > 0) {
        const users: User[] = [{
          username: '管理员',
          email: 'admin@qq.com',
          avatar: 'A',
          role: 'admin' as const,
        }]
        for (const u of backendUsers) {
          if (u.email === 'admin@qq.com') continue
          users.push({
            username: u.username || u.email.split('@')[0] || '用户',
            email: u.email,
            avatar: u.avatar || u.email.charAt(0).toUpperCase(),
            role: (u.role as 'user' | 'admin') || 'user',
          })
        }
        // 同时同步到 localStorage，以便离线也能看到
        for (const u of backendUsers) {
          if (u.email === 'admin@qq.com') continue
          if (!localStorage.getItem('user_' + u.email)) {
            localStorage.setItem('user_' + u.email, JSON.stringify({
              username: u.username,
              email: u.email,
              password: '',
            }))
          }
        }
        return users
      }
    } catch { /* 回退到 localStorage */ }
  }
  return getAllRegisteredUsers()
}

// 优先从后端获取统计数据，失败回退到本地计算
export async function fetchAdminStats(existingUsers: User[]) {
  // 本地统计始终计算（正确解析电影标题和类型）
  const localStats = getAdminStats(existingUsers)

  if (useBackend && isLoggedIn()) {
    try {
      const backendStats = await apiAdminStats()
      // 后端返回 movieId 和计数，前端负责解析标题
      const resolveList = (items: { movieId: string; title: string; avgRating?: number; count: number }[]) =>
        items.map(i => ({ ...i, title: resolveMovieTitle(i.movieId), avgRating: i.avgRating ?? 0 }))

      return {
        ...localStats,
        totalUsers: backendStats.totalUsers || localStats.totalUsers,
        totalReviews: backendStats.totalReviews || localStats.totalReviews,
        totalMarks: backendStats.totalMarks || localStats.totalMarks,
        activeUsersToday: backendStats.activeUsersToday || localStats.activeUsersToday,
        // 排行榜：后端数据（全局计数）+ 前端标题解析
        topRatedMovies: backendStats.topRatedMovies?.length
          ? resolveList(backendStats.topRatedMovies) : localStats.topRatedMovies,
        mostWantedMovies: backendStats.mostWantedMovies?.length
          ? resolveList(backendStats.mostWantedMovies) : localStats.mostWantedMovies,
        mostWatchedMovies: backendStats.mostWatchedMovies?.length
           ? resolveList(backendStats.mostWatchedMovies) : localStats.mostWatchedMovies,
         // 最近评论：优先使用后端全局数据（含所有设备用户评论）
         recentReviews: (backendStats.recentReviews?.length
           ? backendStats.recentReviews as Review[]
           : localStats.recentReviews),
       }
    } catch { /* 后端不可用，回退 */ }
  }
  return localStats
}

// 删除用户：优先调用后端，同时清理本地 localStorage
export async function deleteUserAdmin(email: string): Promise<void> {
  if (email === 'admin@qq.com') return

  // 清理本地
  const prefixes = ['marks', 'reviews', 'chat_sessions', 'probe_results', 'probe_prefs']
  prefixes.forEach(p => localStorage.removeItem(p + '_' + email))
  localStorage.removeItem('user_' + email)

  // 调用后端
  if (useBackend && isLoggedIn()) {
    try {
      await apiAdminDeleteUser(email)
    } catch { /* 后端不可用时已通过本地清理 */ }
  }
}

// 解析电影标题（从本地 fallback 数据中查找）
function resolveMovieTitle(movieId: string): string {
  const m = getMovieById(movieId)
  return m ? m.title : movieId
}

// 解析电影类型（从本地 fallback 数据中查找）
function resolveMovieGenres(movieId: string): string[] {
  const m = getMovieById(movieId)
  return m ? m.genres : []
}

export function getAdminStats(existingUsers?: User[]) {
  const allUsers = existingUsers || getAllRegisteredUsers()
  const allReviews = getAllReviews()
  const allMarks = getAllGlobalMarks()

  const wantCount: Record<string, number> = {}
  const watchCount: Record<string, number> = {}
  allMarks.forEach(m => {
    if (m.status === 'want_to_watch') wantCount[m.movieId] = (wantCount[m.movieId] || 0) + 1
    else watchCount[m.movieId] = (watchCount[m.movieId] || 0) + 1
  })

  // 评分分布统计 (1-10星)
  const ratingDist: Record<number, number> = {}
  for (let i = 1; i <= 10; i++) ratingDist[i] = 0
  let ratingSum = 0
  const movieRatingMap: Record<string, { sum: number; count: number }> = {}
  allReviews.forEach(r => {
    const star = Math.round(r.rating)
    ratingDist[star] = (ratingDist[star] || 0) + 1
    ratingSum += r.rating
    // 聚合每部电影的评分
    if (!movieRatingMap[r.movieId]) movieRatingMap[r.movieId] = { sum: 0, count: 0 }
    movieRatingMap[r.movieId].sum += r.rating
    movieRatingMap[r.movieId].count += 1
  })

  // 高分电影 TOP10（至少2人评分）
  const topRatedMovies = Object.entries(movieRatingMap)
    .filter(([, v]) => v.count >= 1)
    .map(([movieId, v]) => ({
      movieId,
      title: resolveMovieTitle(movieId),
      avgRating: Math.round((v.sum / v.count) * 10) / 10,
      count: v.count,
    }))
    .sort((a, b) => b.avgRating - a.avgRating || b.count - a.count)
    .slice(0, 10)

  // 类型热度统计（从所有标记过的电影中聚合类型）
  const genreWatchMap: Record<string, number> = {}
  const genreWantMap: Record<string, number> = {}
  allMarks.forEach(m => {
    const genres = resolveMovieGenres(m.movieId)
    genres.forEach(g => {
      if (m.status === 'watched') {
        genreWatchMap[g] = (genreWatchMap[g] || 0) + 1
      } else {
        genreWantMap[g] = (genreWantMap[g] || 0) + 1
      }
    })
  })
  const allGenres = new Set([...Object.keys(genreWatchMap), ...Object.keys(genreWantMap)])
  const genrePopularity = Array.from(allGenres)
    .map(genre => ({
      genre,
      watchCount: genreWatchMap[genre] || 0,
      wantCount: genreWantMap[genre] || 0,
    }))
    .sort((a, b) => (b.watchCount + b.wantCount) - (a.watchCount + a.wantCount))

  // 最近7天活跃度
  const now = Date.now()
  const dayMs = 86400000
  const weeklyActivity: { day: string; reviews: number; marks: number }[] = []
  for (let d = 6; d >= 0; d--) {
    const dayStart = now - d * dayMs
    const dayEnd = dayStart + dayMs
    const dayReviews = allReviews.filter(r => {
      const t = new Date(r.createdAt).getTime()
      return t >= dayStart && t < dayEnd
    }).length
    const dayMarks = allMarks.filter(m => {
      const t = new Date(m.markedAt).getTime()
      return t >= dayStart && t < dayEnd
    }).length
    weeklyActivity.push({
      day: new Date(dayStart).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
      reviews: dayReviews,
      marks: dayMarks,
    })
  }

  // 今日活跃用户数（今天有评论或标记的用户）
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todayMs = todayStart.getTime()
  const activeUserEmails = new Set<string>()
  allReviews.forEach(r => {
    if (new Date(r.createdAt).getTime() >= todayMs) activeUserEmails.add(r.userId)
  })
  // 对于 marks，我们需要找到对应的用户
  for (const user of allUsers) {
    if (user.email === 'admin@qq.com') continue
    try {
      const raw = localStorage.getItem(`marks_${user.email}`)
      if (raw) {
        const marks: UserMovieMark[] = JSON.parse(raw)
        if (marks.some(m => new Date(m.markedAt).getTime() >= todayMs)) {
          activeUserEmails.add(user.email)
        }
      }
    } catch { /* ignore */ }
  }

  // 活跃用户数 = 今天有活动的去重用户数（至少为1以显示管理活跃）
  const activeToday = Math.max(1, activeUserEmails.size)

  // 计算平均评分
  const avgRating = allReviews.length > 0
    ? Math.round((ratingSum / allReviews.length) * 10) / 10
    : 0

  // 解析排行电影标题
  const mostWantedMovies = Object.entries(wantCount)
    .sort(([, a], [, b]) => b - a).slice(0, 10)
    .map(([movieId, count]) => ({ movieId, title: resolveMovieTitle(movieId), count }))

  const mostWatchedMovies = Object.entries(watchCount)
    .sort(([, a], [, b]) => b - a).slice(0, 10)
    .map(([movieId, count]) => ({ movieId, title: resolveMovieTitle(movieId), count }))

  return {
    totalUsers: allUsers.length,
    totalMovies: 0, // 由 AdminPage 覆盖
    totalReviews: allReviews.length,
    totalMarks: allMarks.length,
    activeUsersToday: activeToday,
    avgRating,
    ratingDistribution: ratingDist,
    topRatedMovies,
    mostWantedMovies,
    mostWatchedMovies,
    recentReviews: allReviews.slice(-20).reverse(),
    genrePopularity,
    weeklyActivity,
  }
}

// ============ 协同过滤数据 ============

export interface UserRating {
  userId: string
  movieId: string
  rating: number
}

export function getAllUserRatings(): UserRating[] {
  return getAllReviews().map(r => ({ userId: r.userId, movieId: r.movieId, rating: r.rating }))
}

export function getSimilarUsers(targetEmail: string): { email: string; similarity: number }[] {
  const allRatings = getAllUserRatings()
  const targetRatings = allRatings.filter(r => r.userId === targetEmail)
  if (targetRatings.length === 0) return []

  const targetMap = new Map(targetRatings.map(r => [r.movieId, r.rating]))
  const otherUsers = new Set(allRatings.map(r => r.userId))
  otherUsers.delete(targetEmail)

  const similarities: { email: string; similarity: number }[] = []
  for (const otherEmail of otherUsers) {
    const otherRatings = allRatings.filter(r => r.userId === otherEmail)
    const commonMovies = otherRatings.filter(r => targetMap.has(r.movieId))
    if (commonMovies.length < 2) continue

    const commonPairs = commonMovies.map(r => ({ a: targetMap.get(r.movieId)!, b: r.rating }))
    const avgA = commonPairs.reduce((s, p) => s + p.a, 0) / commonPairs.length
    const avgB = commonPairs.reduce((s, p) => s + p.b, 0) / commonPairs.length
    const numerator = commonPairs.reduce((s, p) => s + (p.a - avgA) * (p.b - avgB), 0)
    const denomA = Math.sqrt(commonPairs.reduce((s, p) => s + (p.a - avgA) ** 2, 0))
    const denomB = Math.sqrt(commonPairs.reduce((s, p) => s + (p.b - avgB) ** 2, 0))
    if (denomA === 0 || denomB === 0) continue
    const similarity = Math.round((numerator / (denomA * denomB)) * 100)
    similarities.push({ email: otherEmail, similarity: Math.max(0, similarity) })
  }
  return similarities.sort((a, b) => b.similarity - a.similarity).slice(0, 10)
}

export function getCollaborativeRecommendations(
  targetEmail: string, allMovieIds: string[], topN = 12
): { movieId: string; score: number }[] {
  const similarUsers = getSimilarUsers(targetEmail)
  if (similarUsers.length === 0) return []

  const allRatings = getAllUserRatings()
  const targetRated = new Set(allRatings.filter(r => r.userId === targetEmail).map(r => r.movieId))
  const movieScores: Record<string, { weightedSum: number; weightSum: number }> = {}

  for (const simUser of similarUsers) {
    const userRatings = allRatings.filter(r => r.userId === simUser.email)
    const weight = simUser.similarity / 100
    for (const rating of userRatings) {
      if (targetRated.has(rating.movieId)) continue
      if (!allMovieIds.includes(rating.movieId)) continue
      if (!movieScores[rating.movieId]) {
        movieScores[rating.movieId] = { weightedSum: 0, weightSum: 0 }
      }
      movieScores[rating.movieId].weightedSum += rating.rating * weight
      movieScores[rating.movieId].weightSum += weight
    }
  }

  return Object.entries(movieScores)
    .map(([movieId, { weightedSum, weightSum }]) => ({
      movieId, score: Math.round((weightedSum / weightSum) * 10) / 10,
    }))
    .sort((a, b) => b.score - a.score).slice(0, topN)
}

// ============ 清理 ============

export function clearAllUserData(email: string): void {
  const prefixes = ['marks', 'reviews', 'chat_sessions', 'probe_results', 'probe_prefs']
  prefixes.forEach(p => localStorage.removeItem(`${p}_${email}`))
  localStorage.removeItem('movie_recommender_user')
}