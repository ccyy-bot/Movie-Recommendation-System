import { useState, useEffect } from 'react'
import { useAuthStore } from '@/contexts/AuthProvider'
import { useMarkStore } from '@/contexts/MarkStore'
import { useReviewStore } from '@/contexts/ReviewStore'
import { getMarkedMovies, getReviewedMovies, getAllMovies } from '@/services/userPreferences'
import { getUserPortrait } from '@/services/userDataService'
import type { Movie, UserPortrait } from '@/types'
import { motion } from 'framer-motion'
import {
  User, BookOpen, Eye, Star, Clock, MessageSquare,
  TrendingUp, Calendar, Activity, Film, Heart, BarChart3,
  ChevronRight
} from 'lucide-react'
import MovieCard from '@/components/home/MovieCard'
import { useNavigate } from 'react-router-dom'

type Tab = 'overview' | 'watched' | 'want_to_watch' | 'reviews'

export default function ProfilePage() {
  const { user, isLoggedIn } = useAuthStore()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [portrait, setPortrait] = useState<UserPortrait | null>(null)
  const [watchedMovies, setWatchedMovies] = useState<Movie[]>([])
  const [wantToWatchMovies, setWantToWatchMovies] = useState<Movie[]>([])
  const [reviewedMovies, setReviewedMovies] = useState<{ movie: Movie; rating: number; content: string; date: string }[]>([])

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    setPortrait(getUserPortrait())
    const { watched, wantToWatch } = getMarkedMovies()
    setWatchedMovies(watched)
    setWantToWatchMovies(wantToWatch)
    setReviewedMovies(getReviewedMovies())
  }, [isLoggedIn])

  useEffect(() => {
    const interval = setInterval(() => {
      const { watched, wantToWatch } = getMarkedMovies()
      setWatchedMovies(watched)
      setWantToWatchMovies(wantToWatch)
      setReviewedMovies(getReviewedMovies())
      setPortrait(getUserPortrait())
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  if (!isLoggedIn || !user) return null

  const tabs: { key: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: 'overview', label: '概览', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'watched', label: '看过', icon: <Eye className="w-4 h-4" />, count: watchedMovies.length },
    { key: 'want_to_watch', label: '想看', icon: <BookOpen className="w-4 h-4" />, count: wantToWatchMovies.length },
    { key: 'reviews', label: '评论', icon: <MessageSquare className="w-4 h-4" />, count: reviewedMovies.length },
  ]

  return (
    <div className="min-h-screen py-8 px-6 max-w-7xl mx-auto">
      {/* 用户头部 */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-electric-purple/25">
              {user.avatar}
            </div>
            <div>
              <h1 className="text-xl font-bold">{user.username}</h1>
              <p className="text-sm text-text-secondary">{user.email}</p>
              {user.role === 'admin' && (
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] bg-coral-red/20 text-coral-red border border-coral-red/30">
                  管理员
                </span>
              )}
            </div>
          </div>

          {/* 快捷统计 */}
          {portrait && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <Eye className="w-4 h-4 text-neon-cyan mx-auto mb-1" />
                <p className="text-lg font-bold">{portrait.totalWatched}</p>
                <p className="text-xs text-text-secondary">看过</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <BookOpen className="w-4 h-4 text-electric-purple mx-auto mb-1" />
                <p className="text-lg font-bold">{portrait.totalWantToWatch}</p>
                <p className="text-xs text-text-secondary">想看</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <MessageSquare className="w-4 h-4 text-coral-red mx-auto mb-1" />
                <p className="text-lg font-bold">{portrait.totalReviews}</p>
                <p className="text-xs text-text-secondary">评论</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <Activity className="w-4 h-4 text-yellow-400 mx-auto mb-1" />
                <p className="text-lg font-bold">{portrait.activityLevel}</p>
                <p className="text-xs text-text-secondary">活跃度</p>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* 标签切换 */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? 'bg-electric-purple text-white'
                : 'bg-white/5 text-text-secondary hover:bg-white/10 border border-white/10'
            }`}
          >
            {tab.icon}
            {tab.label}
            {tab.count !== undefined && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? 'bg-white/20' : 'bg-white/10'}`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 概览页 */}
      {activeTab === 'overview' && portrait && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* 电影DNA/偏好类型 */}
          <div className="glass rounded-2xl p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Film className="w-4 h-4 text-electric-purple" />
              你的电影DNA — 偏好类型分布
            </h3>
            {portrait.favoriteGenres.length > 0 ? (
              <div className="space-y-3">
                {portrait.favoriteGenres.map(({ genre, count }) => (
                  <div key={genre} className="flex items-center gap-3">
                    <span className="w-16 text-xs text-text-secondary">{genre}</span>
                    <div className="flex-1 h-5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(count * 25, 100)}%` }}
                        transition={{ duration: 0.8 }}
                        className="h-full bg-gradient-to-r from-electric-purple to-neon-cyan rounded-full"
                      />
                    </div>
                    <span className="text-xs text-electric-purple w-8 text-right">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-secondary">去「电影探针」完成探测，发现你的品味偏好</p>
            )}
          </div>

          {/* 活动概览 */}
          <div className="glass rounded-2xl p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-neon-cyan" />
              活动概览
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">平均评分</span>
                <span className="flex items-center gap-1 text-sm">
                  <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                  {portrait.avgRating || '—'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">加入天数</span>
                <span className="flex items-center gap-1 text-sm">
                  <Calendar className="w-3.5 h-3.5 text-neon-cyan" />
                  {portrait.joinedDays} 天
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">观影记录</span>
                <span className="flex items-center gap-1 text-sm">
                  <Clock className="w-3.5 h-3.5 text-electric-purple" />
                  {portrait.watchHistory.length} 部
                </span>
              </div>
            </div>
          </div>

          {/* 最近评论 */}
          {reviewedMovies.length > 0 && (
            <div className="glass rounded-2xl p-6">
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-coral-red" />
                最近评论
              </h3>
              <div className="space-y-3">
                {reviewedMovies.slice(0, 5).map(item => (
                  <div key={item.date} className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                    <div className="w-10 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                      {item.movie.poster ? (
                        <img src={item.movie.poster} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg font-bold text-text-secondary/30">{item.movie.title?.charAt(0)}</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.movie.title}</p>
                      <div className="flex gap-0.5 my-1">
                        {[1,2,3,4,5,6,7,8,9,10].map(s => (
                          <Star key={s} className={`w-2.5 h-2.5 ${s <= item.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/10'}`} />
                        ))}
                      </div>
                      <p className="text-xs text-text-secondary line-clamp-2">{item.content}</p>
                      <p className="text-[10px] text-text-secondary/50 mt-1">{new Date(item.date).toLocaleDateString('zh-CN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* 看过 */}
      {activeTab === 'watched' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {watchedMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {watchedMovies.map((movie, i) => (
                <MovieCard key={movie.id} movie={movie} index={i} />
              ))}
            </div>
          ) : (
            <EmptyState icon={<Eye className="w-10 h-10" />} text="还没有标记过看过的电影" hint="浏览推荐或搜索电影，点击「看过」标记" />
          )}
        </motion.div>
      )}

      {/* 想看 */}
      {activeTab === 'want_to_watch' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {wantToWatchMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {wantToWatchMovies.map((movie, i) => (
                <MovieCard key={movie.id} movie={movie} index={i} />
              ))}
            </div>
          ) : (
            <EmptyState icon={<BookOpen className="w-10 h-10" />} text="还没有想看的电影" hint="浏览推荐或搜索电影，点击「想看」加入片单" />
          )}
        </motion.div>
      )}

      {/* 评论 */}
      {activeTab === 'reviews' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {reviewedMovies.length > 0 ? (
            <div className="space-y-4">
              {reviewedMovies.map(item => (
                <div key={item.date} className="glass rounded-xl p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                      {item.movie.poster ? (
                        <img src={item.movie.poster} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg font-bold text-text-secondary/30">{item.movie.title?.charAt(0)}</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-1">
                        <h4 className="text-sm font-semibold">{item.movie.title}</h4>
                        <span className="text-xs text-text-secondary">{new Date(item.date).toLocaleDateString('zh-CN')}</span>
                      </div>
                      <div className="flex gap-0.5 mb-2">
                        {[1,2,3,4,5,6,7,8,9,10].map(s => (
                          <Star key={s} className={`w-3 h-3 ${s <= item.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/10'}`} />
                        ))}
                      </div>
                      <p className="text-sm text-text-secondary leading-relaxed">{item.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={<MessageSquare className="w-10 h-10" />} text="还没有评论过电影" hint="在电影详情弹窗中点击「写评论」分享你的看法" />
          )}
        </motion.div>
      )}
    </div>
  )
}

function EmptyState({ icon, text, hint }: { icon: React.ReactNode; text: string; hint: string }) {
  return (
    <div className="text-center py-16">
      <div className="text-text-secondary/30 mb-4 flex justify-center">{icon}</div>
      <p className="text-text-secondary mb-2">{text}</p>
      <p className="text-xs text-text-secondary/50">{hint}</p>
    </div>
  )
}