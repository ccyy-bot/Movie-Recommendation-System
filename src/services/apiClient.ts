/**
 * 前端 API 客户端 — 与后端 Express 服务对接
 * 后端端口: 3001，地址与前端同源（自动跟随前端 IP）
 */
const API_BASE = `http://${window.location.hostname}:3001/api`

function getAuthHeaders(): Record<string, string> {
  const user = getCurrentUserEmail()
  return user ? { 'Content-Type': 'application/json', 'x-user-email': user } : { 'Content-Type': 'application/json' }
}

function getCurrentUserEmail(): string {
  try {
    const stored = localStorage.getItem('movie_recommender_user')
    if (stored) {
      const parsed = JSON.parse(stored)
      return parsed.email || ''
    }
  } catch { /* ignore */ }
  return ''
}

function isLoggedIn(): boolean {
  return getCurrentUserEmail().length > 0
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers,
    },
  })
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ error: '请求失败' }))
    throw new Error(errBody.error || `HTTP ${res.status}`)
  }
  return res.json()
}

// ============ 认证 ============

export async function apiRegister(username: string, email: string, password: string) {
  return request<{ user: { username: string; email: string; avatar: string; role: string }; message: string }>(
    '/auth/register',
    { method: 'POST', body: JSON.stringify({ username, email, password }) }
  )
}

export async function apiLogin(email: string, password: string) {
  return request<{ user: { username: string; email: string; avatar: string; role: string }; message: string }>(
    '/auth/login',
    { method: 'POST', body: JSON.stringify({ email, password }) }
  )
}

// ============ 标记 ============

export async function apiGetMarks() {
  return request<{ movieId: string; status: 'want_to_watch' | 'watched'; markedAt: string }[]>('/marks')
}

export async function apiSetMark(movieId: string, status: 'want_to_watch' | 'watched') {
  return request<{ movieId: string; status: 'want_to_watch' | 'watched'; markedAt: string }[]>('/marks', {
    method: 'POST',
    body: JSON.stringify({ movieId, status }),
  })
}

export async function apiRemoveMark(movieId: string) {
  return request<{ movieId: string; status: 'want_to_watch' | 'watched'; markedAt: string }[]>('/marks/' + encodeURIComponent(movieId), {
    method: 'DELETE',
  })
}

// ============ 评论 ============

export async function apiGetMyReviews() {
  return request<{ id: string; movieId: string; userName: string; userAvatar: string; rating: number; content: string; createdAt: string }[]>('/reviews/my')
}

export async function apiGetMyReviewForMovie(movieId: string) {
  return request<{ id: string; movieId: string; userName: string; userAvatar: string; rating: number; content: string; createdAt: string } | null>(
    '/reviews/my/' + encodeURIComponent(movieId)
  )
}

export async function apiGetMovieReviews(movieId: string) {
  return request<{ id: string; movieId: string; userId: string; userName: string; userAvatar: string; rating: number; content: string; createdAt: string }[]>(
    '/reviews/movie/' + encodeURIComponent(movieId)
  )
}

export async function apiSubmitReview(movieId: string, rating: number, content: string, userName: string, userAvatar: string) {
  return request<{ id: string; movieId: string; userId: string; userName: string; userAvatar: string; rating: number; content: string; likes: number; createdAt: string }>(
    '/reviews',
    { method: 'POST', body: JSON.stringify({ movieId, rating, content, userName, userAvatar }) }
  )
}

export async function apiDeleteReview(reviewId: string) {
  return request<{ success: boolean }>('/reviews/' + encodeURIComponent(reviewId), { method: 'DELETE' })
}

// ============ 聊天历史 ============

export async function apiLoadChatHistory() {
  if (!isLoggedIn()) return []
  return request<{ id: string; role: 'user' | 'assistant'; content: string; movies?: unknown[]; timestamp: string }[]>('/chat')
}

export async function apiSaveChatHistory(messages: { id: string; role: 'user' | 'assistant'; content: string; movies?: unknown[]; timestamp: string }[]) {
  if (!isLoggedIn()) return { success: true }
  return request<{ success: boolean }>('/chat', {
    method: 'POST',
    body: JSON.stringify({ messages }),
  })
}

export async function apiClearChatHistory() {
  if (!isLoggedIn()) return { success: true }
  return request<{ success: boolean }>('/chat', { method: 'DELETE' })
}

// ============ 管理员 ============

export async function apiAdminStats() {
  return request<{
    totalUsers: number; totalMovies: number; totalReviews: number; totalMarks: number;
    activeUsersToday: number; 
    topRatedMovies: { movieId: string; title: string; avgRating: number; count: number }[];
    mostWantedMovies: { movieId: string; title: string; count: number }[];
    mostWatchedMovies: { movieId: string; title: string; count: number }[];
    recentReviews: { id: string; movieId: string; userName: string; userAvatar: string; rating: number; content: string; createdAt: string }[];
    genrePopularity: { genre: string; watchCount: number; wantCount: number }[];
  }>('/admin/stats')
}

export async function apiAdminUsers() {
  return request<{ username: string; email: string; avatar: string; role: string; createdAt: string }[]>('/admin/users')
}

export async function apiAdminDeleteUser(email: string) {
  return request<{ success: boolean }>('/admin/users/' + encodeURIComponent(email), { method: 'DELETE' })
}

export { isLoggedIn, getCurrentUserEmail }