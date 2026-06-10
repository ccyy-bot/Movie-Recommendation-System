import { useState, useEffect, Component } from 'react'
import { useAuthStore } from '@/contexts/AuthProvider'
import { getAllRegisteredUsers, getAdminStats } from '@/services/userDataService'
import { movies as fallbackMovies } from '@/data/movies'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import type { User, Review } from '@/types'
import {
  Users, Film, MessageSquare, BookmarkCheck,
  Star, Shield, Search, Trash2, RefreshCw,
  TrendingUp, Activity, Eye, BarChart3,
  ChevronUp, ChevronDown,
} from 'lucide-react'

// ========== 颜色常量 ==========
const C = {
  purple: '#6C5CE7',
  cyan: '#00D2FF',
  red: '#FF6B6B',
  yellow: '#FFD93D',
  green: '#00B894',
  white: '#E8E8F0',
  gray: '#8892B0',
  darkGray: '#4A5270',
  bg: '#0A0E27',
  cardBg: 'rgba(255,255,255,0.04)',
  border: 'rgba(255,255,255,0.06)',
}

// ========== 错误边界 ==========
class ErrorBoundary extends Component<{ children: React.ReactNode }, { hasError: boolean; error: string }> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(err: Error) {
    return { hasError: true, error: err.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.bg }}>
          <div style={{ textAlign: 'center', padding: 32, borderRadius: 16, background: C.cardBg, border: '1px solid ' + C.border, maxWidth: 500 }}>
            <Shield style={{ width: 48, height: 48, color: C.red, opacity: 0.5, marginBottom: 16 }} />
            <p style={{ color: C.white, fontSize: 16, marginBottom: 8 }}>管理后台渲染错误</p>
            <p style={{ color: C.gray, fontSize: 12, wordBreak: 'break-all' }}>{this.state.error}</p>
          </div>
        </div>
      )
    }
    return this.props.children as React.ReactElement
  }
}

// ========== 子组件 ==========

function StatCard({ label, value, color, suffix }: {
  label: string; value: number | string; color: string; suffix?: string
}) {
  const d = typeof value === 'number' ? value.toLocaleString() : value
  return (
    <div style={{
      padding: 16, borderRadius: 16,
      background: C.cardBg, border: '1px solid ' + C.border,
    }}>
      <p style={{ color: C.gray, fontSize: 12, marginBottom: 4 }}>{label}</p>
      <p style={{ color, fontSize: 24, fontWeight: 700, margin: 0 }}>
        {d}{suffix ? <span style={{ fontSize: 11, color: C.gray, fontWeight: 400, marginLeft: 2 }}>{suffix}</span> : null}
      </p>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      padding: 20, borderRadius: 16,
      background: C.cardBg, border: '1px solid ' + C.border,
      marginBottom: 16,
    }}>
      <h3 style={{ color: C.white, fontSize: 14, fontWeight: 600, marginTop: 0, marginBottom: 16 }}>{title}</h3>
      {children}
    </div>
  )
}

function RankRow({ rank, title, info, color }: {
  rank: number; title: string; info: string; color: string
}) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '8px 0', borderBottom: '1px solid ' + C.border,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
        <span style={{ color, fontSize: 12, fontWeight: 700, width: 24 }}>#{rank}</span>
        <span style={{ color: C.white, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>{title}</span>
      </div>
      <span style={{ color: C.gray, fontSize: 12, flexShrink: 0, marginLeft: 8 }}>{info}</span>
    </div>
  )
}

function BarRow({ label, pct, color, count }: {
  label: string; pct: number; color: string; count: number
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
      <span style={{ color: C.gray, fontSize: 12, width: 32, textAlign: 'right' }}>{label}</span>
      <div style={{ flex: 1, height: 16, borderRadius: 8, overflow: 'hidden', background: 'rgba(255,255,255,0.05)' }}>
        <div style={{
          width: pct + '%', height: '100%', borderRadius: 8,
          background: color,
          transition: 'width 0.5s',
        }} />
      </div>
      <span style={{ color: C.gray, fontSize: 12, width: 28, textAlign: 'right' }}>{count}</span>
    </div>
  )
}

// ========== 主组件 ==========
export default function AdminPage() {
  const { user, isLoggedIn } = useAuthStore()
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<ReturnType<typeof getAdminStats> | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sortField, setSortField] = useState<'username' | 'email' | 'role'>('username')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const loadData = () => {
    try {
      console.log('[Admin] loadData start')
      const allUsers = getAllRegisteredUsers()
      console.log('[Admin] users loaded:', allUsers.length)
      const s = getAdminStats()
      console.log('[Admin] stats loaded')
      const tmdb = useTMDBStore.getState()
      s.totalMovies = tmdb.isTMDB && tmdb.popularMovies?.length > 0
        ? tmdb.popularMovies.length
        : fallbackMovies.length
      setUsers(allUsers)
      setStats(s)
      setError('')
    } catch (err) {
      console.error('[Admin] loadData error:', err)
      setError(err instanceof Error ? err.message : '数据加载失败')
      setUsers([])
      setStats(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    console.log('[Admin] useEffect mount')
    loadData()
    const interval = setInterval(loadData, 10000)
    return () => clearInterval(interval)
  }, [])

  // 权限检查
  if (!isLoggedIn || user?.role !== 'admin') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.bg }}>
        <div style={{ textAlign: 'center', padding: 32, borderRadius: 16, background: C.cardBg, border: '1px solid ' + C.border }}>
          <Shield style={{ width: 56, height: 56, color: C.red, opacity: 0.4, marginBottom: 16 }} />
          <p style={{ color: C.white, fontSize: 16, marginBottom: 8 }}>需要管理员权限</p>
          <p style={{ color: C.gray, fontSize: 12 }}>
            当前用户: {user?.email || '未登录'} | 角色: {user?.role || '无'}
          </p>
        </div>
      </div>
    )
  }

  // 加载中
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.bg }}>
        <div style={{ textAlign: 'center' }}>
          <RefreshCw style={{ width: 32, height: 32, color: C.purple, marginBottom: 16, animation: 'spin 1s linear infinite' }} />
          <p style={{ color: C.gray, fontSize: 14 }}>加载管理数据...</p>
          {error ? <p style={{ color: C.red, fontSize: 12, marginTop: 8 }}>{error}</p> : null}
        </div>
      </div>
    )
  }

  const s = stats ?? {
    totalUsers: 0, totalMovies: 0, totalReviews: 0, totalMarks: 0,
    activeUsersToday: 0, avgRating: 0,
    ratingDistribution: {} as Record<number, number>,
    topRatedMovies: [] as { movieId: string; title: string; avgRating: number; count: number }[],
    mostWantedMovies: [] as { movieId: string; title: string; count: number }[],
    mostWatchedMovies: [] as { movieId: string; title: string; count: number }[],
    recentReviews: [] as Review[],
    genrePopularity: [] as { genre: string; watchCount: number; wantCount: number }[],
    weeklyActivity: [] as { day: string; reviews: number; marks: number }[],
  }

  // 排序与过滤
  const sortedUsers = [...users].sort((a, b) => {
    let cmp = 0
    const va = sortField === 'username' ? (a.username || '') : sortField === 'email' ? (a.email || '') : (a.role || '')
    const vb = sortField === 'username' ? (b.username || '') : sortField === 'email' ? (b.email || '') : (b.role || '')
    cmp = va.localeCompare(vb)
    return sortDir === 'asc' ? cmp : -cmp
  })
  const filteredUsers = sortedUsers.filter(u =>
    (u.username || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const maxRatingVal = Object.values(s.ratingDistribution).reduce((a, b) => Math.max(a, b), 1)

  const handleDeleteUser = (email: string) => {
    if (email === 'admin@qq.com') return
    const prefixes = ['marks', 'reviews', 'chat_sessions', 'probe_results', 'probe_prefs']
    prefixes.forEach(p => localStorage.removeItem(p + '_' + email))
    localStorage.removeItem('user_' + email)
    loadData()
  }

  const handleDeleteReview = (reviewId: string) => {
    const allUsers = getAllRegisteredUsers()
    for (const u of allUsers) {
      try {
        const raw = localStorage.getItem('reviews_' + u.email)
        if (raw) {
          const rl: Review[] = JSON.parse(raw)
          const filtered = rl.filter(r => r.id !== reviewId)
          if (filtered.length !== rl.length) {
            localStorage.setItem('reviews_' + u.email, JSON.stringify(filtered))
          }
        }
      } catch { /* ignore */ }
    }
    loadData()
  }

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }

  return (
    <ErrorBoundary>
      <div style={{ minHeight: '100vh', padding: '32px 16px', maxWidth: 1200, margin: '0 auto', background: C.bg }}>
        {/* 头部 */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <Shield style={{ width: 28, height: 28, color: C.red }} />
            <h1 style={{ color: C.white, fontSize: 24, fontWeight: 700, margin: 0 }}>管理后台</h1>
            <span style={{
              padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 500,
              background: 'rgba(0,184,148,0.15)', color: C.green,
              border: '1px solid rgba(0,184,148,0.3)',
            }}>系统运行正常</span>
          </div>
          <p style={{ color: C.gray, fontSize: 13, margin: 0 }}>
            数据监控与用户管理 · 当前: <strong style={{ color: C.cyan }}>{user.username}</strong> ({user.email})
          </p>
          {error ? (
            <p style={{ color: C.red, fontSize: 12, margin: '8px 0 0 0' }}>错误: {error}</p>
          ) : null}
        </div>

        {/* 统计卡片 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap: 12, marginBottom: 24,
        }}>
          <StatCard label="注册用户" value={s.totalUsers} color={C.cyan} />
          <StatCard label="电影数量" value={s.totalMovies || fallbackMovies.length} color={C.purple} />
          <StatCard label="评论总数" value={s.totalReviews} color={C.yellow} />
          <StatCard label="标记总数" value={s.totalMarks} color={C.green} />
          <StatCard label="平均评分" value={s.avgRating} color={C.red} suffix="/10" />
          <StatCard label="活跃用户" value={s.activeUsersToday} color={C.gray} suffix="今日" />
        </div>

        {/* 双栏布局 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: 16, marginBottom: 24,
        }}>
          {/* 评分分布 */}
          <Section title="评分分布">
            {s.totalReviews > 0 ? (
              <div>
                {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(star => {
                  const count = s.ratingDistribution[star] || 0
                  const pct = maxRatingVal > 0 ? (count / maxRatingVal) * 100 : 0
                  const barColor = star >= 8
                    ? 'linear-gradient(90deg, #6C5CE7, #00D2FF)'
                    : star >= 5 ? 'linear-gradient(90deg, #FFD93D, #FF6B6B)' : '#FF6B6B'
                  return <BarRow key={star} label={star + '★'} pct={pct} color={barColor} count={count} />
                })}
              </div>
            ) : <p style={{ color: C.gray, fontSize: 12, textAlign: 'center', padding: 40 }}>暂无评分数据</p>}
          </Section>

          {/* 高分电影 */}
          <Section title="高分电影 TOP5">
            {s.topRatedMovies.length > 0 ? (
              <div>
                {s.topRatedMovies.slice(0, 5).map((m, i) => (
                  <RankRow key={m.movieId} rank={i + 1} title={m.title} info={m.avgRating + '分 (' + m.count + '人评)'} color={C.yellow} />
                ))}
              </div>
            ) : <p style={{ color: C.gray, fontSize: 12, textAlign: 'center', padding: 40 }}>暂无评分数据</p>}
          </Section>

          {/* 最想看 */}
          <Section title="最想看 TOP5">
            {s.mostWantedMovies.length > 0 ? (
              <div>
                {s.mostWantedMovies.slice(0, 5).map((m, i) => (
                  <RankRow key={m.movieId} rank={i + 1} title={m.title} info={m.count + '人想看'} color={C.purple} />
                ))}
              </div>
            ) : <p style={{ color: C.gray, fontSize: 12, textAlign: 'center', padding: 40 }}>暂无数据</p>}
          </Section>

          {/* 最多看过 */}
          <Section title="最多看过 TOP5">
            {s.mostWatchedMovies.length > 0 ? (
              <div>
                {s.mostWatchedMovies.slice(0, 5).map((m, i) => (
                  <RankRow key={m.movieId} rank={i + 1} title={m.title} info={m.count + '人看过'} color={C.cyan} />
                ))}
              </div>
            ) : <p style={{ color: C.gray, fontSize: 12, textAlign: 'center', padding: 40 }}>暂无数据</p>}
          </Section>
        </div>

        {/* 类型热度 */}
        <Section title="类型热度分布">
          {s.genrePopularity.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
              {s.genrePopularity.map(g => {
                const total = g.watchCount + g.wantCount
                const maxV = Math.max(...s.genrePopularity.map(x => x.watchCount + x.wantCount), 1)
                const pct = (total / maxV) * 100
                return (
                  <div key={g.genre} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: C.white, fontSize: 12, width: 48, textAlign: 'right' }}>{g.genre}</span>
                    <div style={{ flex: 1, height: 20, borderRadius: 10, overflow: 'hidden', background: 'rgba(255,255,255,0.05)', display: 'flex' }}>
                      <div style={{
                        width: ((g.watchCount / (total || 1)) * pct) + '%',
                        height: '100%', background: C.green, opacity: 0.8,
                      }} title={'看过: ' + g.watchCount} />
                      <div style={{
                        width: ((g.wantCount / (total || 1)) * pct) + '%',
                        height: '100%', background: C.yellow, opacity: 0.6,
                      }} title={'想看: ' + g.wantCount} />
                    </div>
                    <span style={{ color: C.gray, fontSize: 11, width: 40, textAlign: 'right' }}>{total}次</span>
                  </div>
                )
              })}
            </div>
          ) : <p style={{ color: C.gray, fontSize: 12, textAlign: 'center', padding: 40 }}>暂无类型数据</p>}
        </Section>

        {/* 最近评论 */}
        <Section title={'最近评论 (' + s.recentReviews.length + ')'}>
          {s.recentReviews.length > 0 ? (
            <div>
              {s.recentReviews.slice(0, 10).map(r => (
                <div key={r.id} style={{
                  padding: 12, borderRadius: 12,
                  background: 'rgba(255,255,255,0.03)',
                  marginBottom: 8,
                  display: 'flex', gap: 12, alignItems: 'flex-start',
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700,
                    background: 'rgba(108,92,231,0.2)', color: C.white,
                    flexShrink: 0,
                  }}>
                    {(r.userAvatar || r.userName || '?').charAt(0)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ color: C.white, fontSize: 13, fontWeight: 500 }}>{r.userName}</span>
                      <span style={{
                        fontSize: 10, padding: '1px 6px', borderRadius: 4,
                        color: C.cyan, background: 'rgba(0,210,255,0.1)',
                      }}>{r.rating}分</span>
                      <span style={{ color: C.gray, fontSize: 11, marginLeft: 'auto' }}>
                        {new Date(r.createdAt).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
                    <p style={{ color: C.gray, fontSize: 12, margin: 0, lineHeight: 1.5 }}>
                      {r.content || '(无文字)'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteReview(r.id)}
                    title="删除评论"
                    style={{
                      padding: 4, borderRadius: 8, border: 'none', cursor: 'pointer',
                      background: 'transparent', color: C.darkGray, flexShrink: 0,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = C.red; e.currentTarget.style.background = 'rgba(255,107,107,0.1)' }}
                    onMouseLeave={e => { e.currentTarget.style.color = C.darkGray; e.currentTarget.style.background = 'transparent' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          ) : <p style={{ color: C.gray, fontSize: 12, textAlign: 'center', padding: 40 }}>暂无评论</p>}
        </Section>

        {/* 用户管理 */}
        <Section title={'用户管理 (' + filteredUsers.length + ')'}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: C.gray }} />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="搜索用户名称或邮箱..."
                style={{
                  width: 220, padding: '8px 8px 8px 36px', borderRadius: 8, border: '1px solid ' + C.border,
                  background: 'rgba(255,255,255,0.05)', color: C.white, fontSize: 13, outline: 'none',
                }}
              />
            </div>
            <button
              onClick={loadData}
              style={{
                padding: '8px 12px', borderRadius: 8, border: '1px solid ' + C.border,
                background: 'rgba(255,255,255,0.05)', color: C.gray, fontSize: 12, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 4,
              }}
            >
              <RefreshCw size={12} /> 刷新数据
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid ' + C.border }}>
                  {(['username', 'email', 'role'] as const).map(field => (
                    <th
                      key={field}
                      onClick={() => handleSort(field)}
                      style={{
                        padding: '8px 12px', fontSize: 12, textAlign: 'left',
                        color: sortField === field ? C.cyan : C.gray,
                        cursor: 'pointer', userSelect: 'none',
                      }}
                    >
                      {field === 'username' ? '用户' : field === 'email' ? '邮箱' : '角色'}
                      {sortField === field ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
                    </th>
                  ))}
                  <th style={{ padding: '8px 12px', fontSize: 12, textAlign: 'center', color: C.gray }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u.email} style={{ borderBottom: '1px solid ' + C.border }}>
                    <td style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700,
                        background: 'rgba(108,92,231,0.3)', color: C.white,
                      }}>
                        {u.avatar}
                      </div>
                      <span style={{ color: C.white, fontSize: 13, fontWeight: 500 }}>{u.username}</span>
                    </td>
                    <td style={{ padding: '12px', fontSize: 12, color: C.gray }}>{u.email}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <span style={{
                        padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 500,
                        background: u.role === 'admin' ? 'rgba(255,107,107,0.15)' : 'rgba(0,210,255,0.15)',
                        color: u.role === 'admin' ? C.red : C.cyan,
                        border: '1px solid ' + (u.role === 'admin' ? 'rgba(255,107,107,0.3)' : 'rgba(0,210,255,0.3)'),
                      }}>
                        {u.role === 'admin' ? '管理员' : '用户'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      {u.email === 'admin@qq.com' ? (
                        <span style={{ color: C.darkGray, fontSize: 11 }}>系统账号</span>
                      ) : (
                        <button
                          onClick={() => handleDeleteUser(u.email)}
                          title="删除用户"
                          style={{
                            padding: 6, borderRadius: 8, border: 'none', cursor: 'pointer',
                            background: 'transparent', color: C.gray,
                          }}
                          onMouseEnter={e => { e.currentTarget.style.color = C.red; e.currentTarget.style.background = 'rgba(255,107,107,0.1)' }}
                          onMouseLeave={e => { e.currentTarget.style.color = C.gray; e.currentTarget.style.background = 'transparent' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ padding: 48, textAlign: 'center', fontSize: 12, color: C.gray }}>
                      {searchQuery ? '没有匹配 "' + searchQuery + '" 的用户' : '暂无注册用户'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Section>

        {/* 底部 */}
        <div style={{ textAlign: 'center', padding: '16px 0', fontSize: 11, color: C.darkGray }}>
          管理后台 v2.0 · 数据每10秒自动刷新
        </div>
      </div>
    </ErrorBoundary>
  )
}