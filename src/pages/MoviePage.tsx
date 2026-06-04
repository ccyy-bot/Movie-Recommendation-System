import { useState, useEffect } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import ReactECharts from 'echarts-for-react'
import MovieCard from '@/components/home/MovieCard'
import type { Movie, Recommendation } from '@/types'
import { Star, Clock, Film, TrendingUp, Globe, Calendar, Loader2, ArrowLeft, MessageSquare } from 'lucide-react'

const TMDB_BASE = 'https://api.themoviedb.org/3'
const IMAGE_BASE = 'https://image.tmdb.org/t/p/original'

function getApiKey() { return (import.meta as { env: { VITE_TMDB_API_KEY: string } }).env.VITE_TMDB_API_KEY || '' }
function hasApiKey() { return getApiKey().length > 0 }

interface TMDBReview {
  author: string
  author_details: { avatar_path: string | null; rating: number | null }
  content: string
  created_at: string
}

interface MovieDetail {
  id: number
  title: string
  original_title: string
  tagline: string
  overview: string
  vote_average: number
  vote_count: number
  popularity: number
  release_date: string
  runtime: number
  budget: number
  revenue: number
  poster_path: string | null
  backdrop_path: string | null
  genres: { id: number; name: string }[]
  production_companies: { name: string; logo_path: string | null }[]
  production_countries: { name: string }[]
  credits: {
    cast: { name: string; character: string; profile_path: string | null }[]
    crew: { name: string; job: string }[]
  }
  similar: { results: { id: number; title: string; poster_path: string | null; vote_average: number; release_date: string }[] }
  recommendations: { results: { id: number; title: string; poster_path: string | null; vote_average: number; release_date: string }[] }
}

export default function MoviePage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const fallbackTitle = searchParams.get('title') || '电影详情'
  const [detail, setDetail] = useState<MovieDetail | null>(null)
  const [reviews, setReviews] = useState<TMDBReview[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!id || !hasApiKey()) { setLoading(false); return }
    ;(async () => {
      try {
        const url = new URL(`${TMDB_BASE}/movie/${id}`)
        url.searchParams.set('api_key', getApiKey())
        url.searchParams.set('language', 'zh-CN')
        url.searchParams.set('append_to_response', 'credits,similar,recommendations')
        const res = await fetch(url.toString())
        if (!res.ok) { setLoading(false); return }
        const data: MovieDetail = await res.json()
        setDetail(data)
      } catch { /* ignore */ }

      try {
        const reviewUrl = new URL(`${TMDB_BASE}/movie/${id}/reviews`)
        reviewUrl.searchParams.set('api_key', getApiKey())
        reviewUrl.searchParams.set('language', 'en-US')
        const reviewRes = await fetch(reviewUrl.toString())
        if (reviewRes.ok) {
          const reviewData = await reviewRes.json()
          const raw = (reviewData.results || []) as TMDBReview[]
          if (raw.length > 0) {
            setReviews(raw)
          } else {
            const cnUrl = new URL(`${TMDB_BASE}/movie/${id}/reviews`)
            cnUrl.searchParams.set('api_key', getApiKey())
            cnUrl.searchParams.set('language', 'zh-CN')
            const cnRes = await fetch(cnUrl.toString())
            if (cnRes.ok) {
              const cnData = await cnRes.json()
              setReviews((cnData.results || []) as TMDBReview[])
            }
          }
        }
      } catch { /* ignore */ }
      setLoading(false)
    })()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-electric-purple animate-spin" />
      </div>
    )
  }

  if (!detail) {
    const localMovie: Movie = {
      id: id || '0',
      title: fallbackTitle,
      titleEn: '',
      year: 0, rating: 0, duration: 0,
      genres: [], director: '', cast: [],
      synopsis: '暂无详细数据', tags: [], popularity: 0,
      poster: '',
    }

    return (
      <div className="min-h-screen py-8 px-6 max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">{fallbackTitle}</h1>
          <p className="text-text-secondary text-sm">无法从 TMDB 加载详细数据</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          <MovieCard movie={localMovie} index={0} />
        </div>
      </div>
    )
  }

  const director = detail.credits?.crew?.find(c => c.job === 'Director')?.name || '未知'
  const topCast = detail.credits?.cast?.slice(0, 10) || []
  const similarMovies = (detail.similar?.results || []).slice(0, 10).map((m): Movie => ({
    id: String(m.id),
    title: m.title,
    titleEn: '',
    year: m.release_date ? parseInt(m.release_date.split('-')[0]) : 0,
    poster: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : '',
    rating: Math.round(m.vote_average * 10) / 10,
    duration: 0, genres: [], director: '', cast: [],
    synopsis: '', tags: [], popularity: 0,
  }))
  const recommendedMovies = (detail.recommendations?.results || []).slice(0, 10).map((m): Movie => ({
    id: String(m.id),
    title: m.title,
    titleEn: '',
    year: m.release_date ? parseInt(m.release_date.split('-')[0]) : 0,
    poster: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : '',
    rating: Math.round(m.vote_average * 10) / 10,
    duration: 0, genres: [], director: '', cast: [],
    synopsis: '', tags: [], popularity: 0,
  }))

  const budgetText = detail.budget > 0 ? `$${(detail.budget / 1000000).toFixed(0)}M` : '未知'
  const revenueText = detail.revenue > 0 ? `$${(detail.revenue / 1000000).toFixed(0)}M` : '未知'

  const radarOption = {
    backgroundColor: 'transparent',
    radar: {
      center: ['50%', '55%'],
      radius: '60%',
      indicator: [
        { name: '评分', max: 10 },
        { name: '热度', max: 100 },
        { name: '评分人数', max: 100 },
        { name: '时长(分)', max: 200 },
        { name: '制作规模', max: 100 },
      ],
      axisName: { color: '#8892B0', fontSize: 10 },
      splitArea: { areaStyle: { color: ['rgba(108,92,231,0.05)', 'rgba(108,92,231,0.02)'] } },
      splitLine: { lineStyle: { color: 'rgba(108,92,231,0.15)' } },
      axisLine: { lineStyle: { color: 'rgba(108,92,231,0.2)' } },
    },
    series: [{
      type: 'radar',
      data: [{
        value: [
          detail.vote_average,
          Math.min(detail.vote_count / 100, 100),
          Math.min(detail.vote_count / 1000, 100),
          Math.min(detail.runtime, 200),
          Math.min(detail.budget / 1000000, 100),
        ],
        name: detail.title,
        areaStyle: { color: 'rgba(108,92,231,0.25)' },
      }],
      lineStyle: { color: '#00D2FF', width: 2 },
      itemStyle: { color: '#00D2FF' },
      symbol: 'circle',
      symbolSize: 5,
    }],
  }

  return (
    <div className="min-h-screen relative">
      <Link to="/" className="absolute top-4 left-4 z-20 flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 text-white text-sm hover:bg-white/10 hover:border-white/20 transition-all">
        <ArrowLeft className="w-4 h-4" />
        返回首页
      </Link>
      <div className="relative h-64 sm:h-96 overflow-hidden">
        {detail.backdrop_path ? (
          <img src={`${IMAGE_BASE}${detail.backdrop_path}`} alt="" className="w-full h-full object-cover" />
        ) : detail.poster_path ? (
          <img src={`${IMAGE_BASE}${detail.poster_path}`} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-electric-purple to-neon-cyan" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-deep-space via-deep-space/60 to-deep-space/20" />
        <div className="absolute bottom-0 left-0 right-0 p-8 max-w-7xl mx-auto">
          <div className="flex items-end gap-6">
            <div className="hidden sm:block w-36 h-52 rounded-xl overflow-hidden flex-shrink-0 ring-2 ring-white/10 shadow-2xl">
              {detail.poster_path ? (
                <img src={`https://image.tmdb.org/t/p/w500${detail.poster_path}`} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-electric-purple/50 to-neon-cyan/50" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl sm:text-4xl font-bold mb-2 text-white">{detail.title}</h1>
              {detail.tagline && (
                <p className="text-text-secondary italic mb-2">&ldquo;{detail.tagline}&rdquo;</p>
              )}
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-1 text-coral-red">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-bold text-lg">{Math.round(detail.vote_average * 10) / 10}</span>
                  <span className="text-text-secondary">/10</span>
                </div>
                <div className="flex items-center gap-1 text-text-secondary">
                  <TrendingUp className="w-4 h-4" />
                  <span>{detail.vote_count.toLocaleString()} 人评价</span>
                </div>
                <div className="flex items-center gap-1 text-text-secondary">
                  <Clock className="w-4 h-4" />
                  <span>{detail.runtime}分钟</span>
                </div>
                <div className="flex items-center gap-1 text-text-secondary">
                  <Calendar className="w-4 h-4" />
                  <span>{detail.release_date}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                <Film className="w-5 h-5 text-electric-purple" />
                剧情简介
              </h2>
              <p className="text-text-secondary leading-relaxed">{detail.overview || '暂无简介'}</p>
            </section>

            <section>
              <h2 className="text-lg font-bold mb-3">演职人员</h2>
              <div className="mb-4">
                <span className="text-sm text-text-secondary">导演：</span>
                <span className="text-sm font-medium">{director}</span>
              </div>
              <div>
                <span className="text-sm text-text-secondary mb-2 block">主演：</span>
                <div className="flex flex-wrap gap-3">
                  {topCast.map((c) => (
                    <div key={c.name} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.02] border border-white/5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-electric-purple/40 to-neon-cyan/40 flex items-center justify-center text-xs text-white font-bold flex-shrink-0">
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-medium">{c.name}</p>
                        <p className="text-[10px] text-text-secondary">饰 {c.character || '未知'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-bold mb-3">类型标签</h2>
              <div className="flex flex-wrap gap-2">
                {(detail.genres || []).map((g) => (
                  <span key={g.id} className="px-4 py-1.5 rounded-full text-sm border border-electric-purple/30 text-electric-purple bg-electric-purple/10">
                    {g.name}
                  </span>
                ))}
              </div>
            </section>

            {similarMovies.length > 0 && (
              <section>
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Film className="w-5 h-5 text-neon-cyan" />
                  相似电影
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {similarMovies.map((m, i) => (
                    <MovieCard key={m.id} movie={m} index={i} />
                  ))}
                </div>
              </section>
            )}

            {recommendedMovies.length > 0 && (
              <section>
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-coral-red" />
                  推荐影片
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {recommendedMovies.map((m, i) => (
                    <MovieCard key={m.id} movie={m} index={i} />
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-neon-cyan" />
                观众评价
                <span className="text-xs text-text-secondary font-normal ml-2">
                  {reviews.length > 0 ? '来自 TMDB 数据库' : '暂无用户长评'}
                </span>
              </h2>
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.slice(0, 6).map((review, i) => (
                    <div key={i} className="glass rounded-2xl p-5 border-white/5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-electric-purple/40 to-neon-cyan/40 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                          {review.author.charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{review.author}</p>
                          <div className="flex items-center gap-2 text-xs text-text-secondary">
                            {review.author_details?.rating != null && (
                              <span className="text-coral-red">★ {review.author_details.rating}/10</span>
                            )}
                            <span>{new Date(review.created_at).toLocaleDateString('zh-CN')}</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-text-secondary leading-relaxed line-clamp-5">
                        {review.content}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="glass rounded-2xl p-6 border-white/5 text-center">
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <p className="text-2xl font-bold text-coral-red">{Math.round(detail.vote_average * 10) / 10}</p>
                      <p className="text-xs text-text-secondary mt-1">平均评分</p>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <p className="text-2xl font-bold text-neon-cyan">{detail.vote_count.toLocaleString()}</p>
                      <p className="text-xs text-text-secondary mt-1">评分人数</p>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <p className="text-2xl font-bold text-electric-purple">{detail.popularity ? Math.round(detail.popularity || 0) : '--'}</p>
                      <p className="text-xs text-text-secondary mt-1">热度指数</p>
                    </div>
                  </div>
                  <p className="text-xs text-text-secondary">
                    TMDB 数据库暂无该影片的用户长评，上方为观众评分统计数据
                  </p>
                </div>
              )}
              {reviews.length > 6 && (
                <p className="text-center text-xs text-text-secondary mt-4">
                  共 {reviews.length} 条评价，显示前 6 条
                </p>
              )}
              </section>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="glass rounded-2xl p-5">
              <h3 className="text-sm font-semibold mb-4">电影数据一览</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">制作预算</span>
                  <span className="font-medium">{budgetText}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">全球票房</span>
                  <span className="font-medium text-coral-red">{revenueText}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">制片公司</span>
                  <span className="font-medium text-right max-w-[160px] truncate">
                    {(detail.production_companies || []).slice(0, 2).map(c => c.name).join('、') || '未知'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">制片国家</span>
                  <span className="font-medium">
                    {(detail.production_countries || []).slice(0, 2).map(c => c.name).join('、') || '未知'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">原片名</span>
                  <span className="font-medium text-right max-w-[160px] truncate">{detail.original_title}</span>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-5">
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <Globe className="w-4 h-4 text-neon-cyan" />
                综合评价雷达
              </h3>
              <ReactECharts option={radarOption} style={{ height: 240 }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
