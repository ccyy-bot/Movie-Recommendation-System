import { useState, useEffect } from 'react'
import { feeds as fallbackFeeds } from '@/data/feeds'
import FeedCard from '@/components/community/FeedCard'
import { useProbeStore } from '@/contexts/ProbeStore'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { useAuthStore } from '@/contexts/AuthProvider'
import { Hash, UserPlus, Sparkles, UserCheck, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { FeedItem } from '@/types'

function getApiKey() { return (import.meta as { env: { VITE_TMDB_API_KEY: string } }).env.VITE_TMDB_API_KEY || '' }
function hasApiKey() { return getApiKey().length > 0 }

async function enrichFeedWithTMDB(feed: FeedItem): Promise<FeedItem> {
  if (!feed.movie || !hasApiKey()) return feed
  try {
    const url = new URL(`https://api.themoviedb.org/3/movie/${feed.movie.id}`)
    url.searchParams.set('api_key', getApiKey())
    url.searchParams.set('language', 'zh-CN')
    const res = await fetch(url.toString())
    if (!res.ok) return feed
    const data = await res.json()
    return {
      ...feed,
      content: data.overview
        ? `"${data.overview.slice(0, 150)}${data.overview.length > 150 ? '...' : ''}" — 来自 TMDB 数据库`
        : feed.content,
      movie: {
        ...feed.movie,
        synopsis: data.overview || feed.movie.synopsis,
        rating: Math.round(data.vote_average * 10) / 10 || feed.movie.rating,
        duration: data.runtime || feed.movie.duration,
      },
    }
  } catch {
    return feed
  }
}

const hotTopics = [
  { tag: '诺兰电影宇宙', count: 2300 },
  { tag: '结局反转神作', count: 1800 },
  { tag: '冷门宝藏电影', count: 956 },
  { tag: '奥斯卡获奖', count: 1420 },
  { tag: '国产佳片', count: 870 },
  { tag: '科幻天花板', count: 1100 },
]

const friends = [
  { name: '影迷小王', match: 92 },
  { name: '诺兰铁粉', match: 88 },
  { name: '悬疑控', match: 85 },
  { name: '动漫达人', match: 78 },
]

export default function CommunityPage() {
  const probeResults = useProbeStore(s => s.probeResults)
  const preferences = useProbeStore(s => s.preferences)
  const isTMDB = useTMDBStore(s => s.isTMDB)
  const { isLoggedIn, user } = useAuthStore()
  const hasProbeResults = probeResults.length > 0

  const [enrichedFeeds, setEnrichedFeeds] = useState<FeedItem[]>(fallbackFeeds)
  const [loadingFeeds, setLoadingFeeds] = useState(true)

  useEffect(() => {
    if (!isTMDB) {
      setEnrichedFeeds(fallbackFeeds)
      setLoadingFeeds(false)
      return
    }
    ;(async () => {
      const results = await Promise.all(
        fallbackFeeds.filter(f => f.movie).slice(0, 6).map(f => enrichFeedWithTMDB(f))
      )
      const enriched = fallbackFeeds.map(f => {
        const updated = results.find(r => r.id === f.id)
        return updated || f
      })
      setEnrichedFeeds(enriched)
      setLoadingFeeds(false)
    })()
  }, [isTMDB])

  const likedGenres = preferences.likedGenres

  const filteredFeeds = likedGenres.length > 0
    ? enrichedFeeds.sort((a, b) => {
        const aMatch = a.movie ? a.movie.genres.filter(g => likedGenres.includes(g)).length : 0
        const bMatch = b.movie ? b.movie.genres.filter(g => likedGenres.includes(g)).length : 0
        return bMatch - aMatch
      })
    : enrichedFeeds

  const personalizedTopics = likedGenres.length > 0
    ? hotTopics.filter(t => likedGenres.some(g => t.tag.includes(g)))
    : []

  const probeFeeds: FeedItem[] = probeResults.slice(0, 4).map((rec) => ({
    id: `probe_${rec.movie.id}`,
    userId: 'system',
    userName: '影荐元Bot',
    userAvatar: '',
    type: 'review' as const,
    movie: rec.movie,
    rating: Math.round(rec.movie.rating),
    content: rec.movie.synopsis
      ? `"${rec.movie.synopsis.slice(0, 150)}${rec.movie.synopsis.length > 150 ? '...' : ''}" — 基于你的品味推荐《${rec.movie.title}》`
      : `根据你的观影品味，为你推荐《${rec.movie.title}》— ${rec.reason}`,
    likes: Math.floor(Math.random() * 200) + 50,
    comments: Math.floor(Math.random() * 40) + 10,
    timestamp: '刚刚',
  }))

  const probeTopics = probeResults.slice(0, 3).map((rec) => ({
    tag: rec.movie.title,
    count: Math.floor(rec.movie.popularity * 10) + 100,
  }))

  return (
    <div className="min-h-screen py-8 px-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">影荐社区</h1>
        <p className="text-text-secondary text-sm">
          {isTMDB ? '与影迷一起分享电影热爱 · TMDB 数据库评析' : '与影迷一起分享电影热爱'}
        </p>
        {hasProbeResults && isLoggedIn && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-purple/10 border border-electric-purple/30 text-electric-purple text-xs mt-3">
            <UserCheck className="w-3.5 h-3.5" />
            {user?.username}，为你优先展示你偏好的{likedGenres.slice(0, 2).join('、')}类型动态
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          {hasProbeResults && probeFeeds.map((feed, i) => (
            <FeedCard key={feed.id} feed={feed} index={i} />
          ))}
          {(hasProbeResults ? filteredFeeds.slice(0, 3) : filteredFeeds.slice(0, 6))
            .filter(f => !probeFeeds.some(pf => pf.movie?.id === f.movie?.id))
            .map((feed, i) => (
              <FeedCard key={feed.id} feed={feed} index={i} />
            ))}
          {!hasProbeResults && loadingFeeds && (
            <div className="text-center py-8">
              <p className="text-text-secondary text-sm">加载社区动态中...</p>
            </div>
          )}
          {!hasProbeResults && !loadingFeeds && (
            <div className="text-center py-8">
              <Link
                to="/probe"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-electric-purple/10 border border-electric-purple/30 text-electric-purple hover:bg-electric-purple/20 transition-all text-sm"
              >
                <Sparkles className="w-4 h-4" />
                去电影探针发现你的品味，获取专属推荐
              </Link>
            </div>
          )}
        </div>

        <div className="lg:w-72 space-y-6 flex-shrink-0">
          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Hash className="w-4 h-4 text-coral-red" />
              {hasProbeResults
                ? '探针推荐话题'
                : personalizedTopics.length > 0
                  ? '偏好推荐话题'
                  : '热门话题'}
            </h3>
            <div className="space-y-2">
              {(hasProbeResults ? probeTopics : personalizedTopics.length > 0 ? personalizedTopics : hotTopics).map((t) => (
                <div
                  key={t.tag}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group"
                >
                  <span className="text-xs text-text-secondary group-hover:text-electric-purple transition-colors">
                    {personalizedTopics.length > 0 && !hasProbeResults && !probeTopics.some(p => p.tag === t.tag) ? (
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3 text-coral-red" />
                        #{t.tag}
                      </span>
                    ) : (
                      `#${t.tag}`
                    )}
                  </span>
                  <span className="text-xs text-text-secondary">{t.count.toLocaleString()} 讨论</span>
                </div>
              ))}
              {hasProbeResults && hotTopics.slice(0, 3).map((t) => (
                <div key={t.tag} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
                  <span className="text-xs text-text-secondary group-hover:text-electric-purple transition-colors">#{t.tag}</span>
                  <span className="text-xs text-text-secondary">{t.count.toLocaleString()} 讨论</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-neon-cyan" />
              推荐好友
            </h3>
            <div className="space-y-3">
              {friends.map((f) => (
                <div key={f.name} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-electric-purple/50 to-neon-cyan/50 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                    {f.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm truncate">{f.name}</p>
                    <div className="flex items-center gap-1">
                      <div className="h-1 flex-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-electric-purple to-neon-cyan rounded-full" style={{ width: `${f.match}%` }} />
                      </div>
                      <span className="text-xs text-electric-purple">{f.match}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
