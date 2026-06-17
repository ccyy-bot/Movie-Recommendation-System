/**
 * JSON 文件数据存储层 — 替代前端的 localStorage
 * 数据存储在 server/data/*.json 文件中，不同用户数据完全隔离
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, '..', 'data')

// 确保 data 目录存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

// ============ 工具函数 ============

function readJSON<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8')
      return JSON.parse(raw) as T
    }
  } catch (e) {
    console.error(`读取 ${filePath} 失败:`, e)
  }
  return fallback
}

function writeJSON(filePath: string, data: unknown): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
  } catch (e) {
    console.error(`写入 ${filePath} 失败:`, e)
  }
}

// ============ 用户认证 ============

interface UserRecord {
  username: string
  email: string
  password: string
  avatar: string
  role: 'user' | 'admin'
  createdAt: string
}

// 内置唯一管理员账号
const ADMIN_EMAIL = 'admin@qq.com'
const ADMIN_PASSWORD = 'admin'

const USERS_FILE = path.join(DATA_DIR, 'users.json')

export function getAllUsers(): UserRecord[] {
  return readJSON<UserRecord[]>(USERS_FILE, [])
}

export function getUserByEmail(email: string): UserRecord | undefined {
  // 内置管理员账号：不需要在 JSON 文件中存在
  if (email === ADMIN_EMAIL) {
    return {
      username: '管理员',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      avatar: 'A',
      role: 'admin',
      createdAt: '2025-01-01T00:00:00.000Z',
    }
  }
  return getAllUsers().find(u => u.email === email)
}

export function createUser(user: UserRecord): boolean {
  // 禁止注册管理员账号
  if (user.email === ADMIN_EMAIL) return false
  const users = getAllUsers()
  if (users.find(u => u.email === user.email)) return false
  users.push(user)
  writeJSON(USERS_FILE, users)
  return true
}

export function deleteUser(email: string): void {
  const users = getAllUsers().filter(u => u.email !== email)
  writeJSON(USERS_FILE, users)
  // 同时清理该用户的所有数据
  deleteUserMarks(email)
  deleteUserReviews(email)
  deleteUserChatHistory(email)
}

// ============ 电影标记 ============

interface MarkRecord {
  movieId: string
  status: 'want_to_watch' | 'watched'
  markedAt: string
}

const MARKS_DIR = path.join(DATA_DIR, 'marks')

function getMarksFile(email: string): string {
  return path.join(MARKS_DIR, `${email}.json`)
}

function ensureMarksDir(): void {
  if (!fs.existsSync(MARKS_DIR)) {
    fs.mkdirSync(MARKS_DIR, { recursive: true })
  }
}

export function getUserMarks(email: string): MarkRecord[] {
  ensureMarksDir()
  return readJSON<MarkRecord[]>(getMarksFile(email), [])
}

export function setUserMark(email: string, movieId: string, status: 'want_to_watch' | 'watched'): MarkRecord[] {
  ensureMarksDir()
  const marks = getUserMarks(email).filter(m => m.movieId !== movieId)
  marks.push({ movieId, status, markedAt: new Date().toISOString() })
  writeJSON(getMarksFile(email), marks)
  return marks
}

export function removeUserMark(email: string, movieId: string): MarkRecord[] {
  ensureMarksDir()
  const marks = getUserMarks(email).filter(m => m.movieId !== movieId)
  writeJSON(getMarksFile(email), marks)
  return marks
}

function deleteUserMarks(email: string): void {
  const file = getMarksFile(email)
  if (fs.existsSync(file)) fs.unlinkSync(file)
}

// 全局标记聚合
export function getAllMarks(): { email: string; marks: MarkRecord[] }[] {
  ensureMarksDir()
  const result: { email: string; marks: MarkRecord[] }[] = []
  try {
    const files = fs.readdirSync(MARKS_DIR)
    for (const file of files) {
      if (file.endsWith('.json')) {
        const email = file.replace('.json', '')
        const marks = readJSON<MarkRecord[]>(path.join(MARKS_DIR, file), [])
        result.push({ email, marks })
      }
    }
  } catch { /* ignore */ }
  return result
}

// ============ 评分评论 ============

interface ReviewRecord {
  id: string
  movieId: string
  userId: string  // email
  userName: string
  userAvatar: string
  rating: number
  content: string
  likes: number
  createdAt: string
}

const REVIEWS_DIR = path.join(DATA_DIR, 'reviews')

function getReviewsFile(email: string): string {
  return path.join(REVIEWS_DIR, `${email}.json`)
}

function ensureReviewsDir(): void {
  if (!fs.existsSync(REVIEWS_DIR)) {
    fs.mkdirSync(REVIEWS_DIR, { recursive: true })
  }
}

export function getUserReviews(email: string): ReviewRecord[] {
  ensureReviewsDir()
  return readJSON<ReviewRecord[]>(getReviewsFile(email), [])
}

export function addUserReview(email: string, userName: string, userAvatar: string, movieId: string, rating: number, content: string): ReviewRecord {
  ensureReviewsDir()
  const reviews = getUserReviews(email)
  const filtered = reviews.filter(r => !(r.movieId === movieId && r.userId === email))
  const review: ReviewRecord = {
    id: `review_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    movieId,
    userId: email,
    userName,
    userAvatar,
    rating,
    content,
    likes: 0,
    createdAt: new Date().toISOString(),
  }
  filtered.push(review)
  writeJSON(getReviewsFile(email), filtered)
  return review
}

export function deleteUserReview(email: string, reviewId: string): void {
  ensureReviewsDir()
  const reviews = getUserReviews(email).filter(r => r.id !== reviewId)
  writeJSON(getReviewsFile(email), reviews)
}

export function deleteAnyReview(reviewId: string): boolean {
  ensureReviewsDir()
  try {
    const files = fs.readdirSync(REVIEWS_DIR)
    for (const file of files) {
      if (file.endsWith('.json')) {
        const email = file.replace('.json', '')
        const reviews = getUserReviews(email)
        const updated = reviews.filter(r => r.id !== reviewId)
        if (updated.length !== reviews.length) {
          writeJSON(getReviewsFile(email), updated)
          return true
        }
      }
    }
  } catch { /* ignore */ }
  return false
}

export function getMyReviewForMovie(email: string, movieId: string): ReviewRecord | undefined {
  return getUserReviews(email).find(r => r.movieId === movieId)
}

function deleteUserReviews(email: string): void {
  const file = getReviewsFile(email)
  if (fs.existsSync(file)) fs.unlinkSync(file)
}

// 全局评论聚合
export function getAllReviews(): ReviewRecord[] {
  ensureReviewsDir()
  const all: ReviewRecord[] = []
  try {
    const files = fs.readdirSync(REVIEWS_DIR)
    for (const file of files) {
      if (file.endsWith('.json')) {
        all.push(...readJSON<ReviewRecord[]>(path.join(REVIEWS_DIR, file), []))
      }
    }
  } catch { /* ignore */ }
  return all
}

export function getMovieReviews(movieId: string): ReviewRecord[] {
  return getAllReviews().filter(r => r.movieId === movieId)
}

// ============ AI 对话历史 ============

interface ChatSessionRecord {
  id: string
  messages: ChatMessageRecord[]
  createdAt: string
  updatedAt: string
}

interface ChatMessageRecord {
  id: string
  role: 'user' | 'assistant'
  content: string
  movies?: { id: string; title: string; year: number; poster: string; rating: number; genres: string[] }[]
  timestamp: string
}

const CHAT_DIR = path.join(DATA_DIR, 'chat')

function getChatFile(email: string): string {
  return path.join(CHAT_DIR, `${email}.json`)
}

function ensureChatDir(): void {
  if (!fs.existsSync(CHAT_DIR)) {
    fs.mkdirSync(CHAT_DIR, { recursive: true })
  }
}

export function getUserChatSessions(email: string): ChatSessionRecord[] {
  ensureChatDir()
  return readJSON<ChatSessionRecord[]>(getChatFile(email), [])
}

export function saveUserChatHistory(email: string, messages: ChatMessageRecord[]): void {
  ensureChatDir()
  const sessions = getUserChatSessions(email)
  if (sessions.length > 0) {
    sessions[0].messages = messages
    sessions[0].updatedAt = new Date().toISOString()
  } else {
    sessions.push({
      id: `chat_${Date.now()}`,
      messages,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }
  writeJSON(getChatFile(email), sessions.slice(0, 5))
}

function deleteUserChatHistory(email: string): void {
  const file = getChatFile(email)
  if (fs.existsSync(file)) fs.unlinkSync(file)
}

// ============ 管理员统计 ============

export function getAdminStatsData() {
  const users = getAllUsers()
  const reviews = getAllReviews()
  const allMarks = getAllMarks()

  const wantCount: Record<string, number> = {}
  const watchCount: Record<string, number> = {}

  for (const { marks } of allMarks) {
    for (const m of marks) {
      if (m.status === 'want_to_watch') wantCount[m.movieId] = (wantCount[m.movieId] || 0) + 1
      else watchCount[m.movieId] = (watchCount[m.movieId] || 0) + 1
    }
  }

  // 评分聚合
  const movieRatingMap: Record<string, { sum: number; count: number }> = {}
  reviews.forEach(r => {
    if (!movieRatingMap[r.movieId]) movieRatingMap[r.movieId] = { sum: 0, count: 0 }
    movieRatingMap[r.movieId].sum += r.rating
    movieRatingMap[r.movieId].count += 1
  })

  const topRatedMovies = Object.entries(movieRatingMap)
    .sort(([, a], [, b]) => (b.sum / b.count) - (a.sum / a.count))
    .slice(0, 10)
    .map(([movieId, v]) => ({
      movieId,
      title: movieId,
      avgRating: Math.round((v.sum / v.count) * 10) / 10,
      count: v.count,
    }))

  const mostWantedMovies = Object.entries(wantCount)
    .sort(([, a], [, b]) => b - a).slice(0, 10)
    .map(([movieId, count]) => ({ movieId, title: movieId, avgRating: 0, count }))

  const mostWatchedMovies = Object.entries(watchCount)
    .sort(([, a], [, b]) => b - a).slice(0, 10)
    .map(([movieId, count]) => ({ movieId, title: movieId, avgRating: 0, count }))

  // 活跃用户数
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todayMs = todayStart.getTime()
  const activeSet = new Set<string>()
  reviews.forEach(r => {
    if (new Date(r.createdAt).getTime() >= todayMs) activeSet.add(r.userId)
  })
  for (const { email, marks } of allMarks) {
    if (marks.some(m => new Date(m.markedAt).getTime() >= todayMs)) {
      activeSet.add(email)
    }
  }

  return {
    totalUsers: users.length,
    totalMovies: 0,
    totalReviews: reviews.length,
    totalMarks: allMarks.reduce((s, { marks }) => s + marks.length, 0),
    activeUsersToday: Math.max(1, activeSet.size),
    topRatedMovies,
    mostWantedMovies,
    mostWatchedMovies,
    recentReviews: reviews.slice(-20).reverse(),
    genrePopularity: [] as { genre: string; watchCount: number; wantCount: number }[],
  }
}