import HeroSection from '@/components/home/HeroSection'
import FeaturedBanner from '@/components/home/FeaturedBanner'
import MovieGrid from '@/components/home/MovieGrid'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { useProbeStore } from '@/contexts/ProbeStore'
import { getPersonalizedRecommendations } from '@/services/userPreferences'
import { Loader2, UserCheck } from 'lucide-react'
import { useMemo, useRef, useEffect } from 'react'
import { useAuthStore } from '@/contexts/AuthProvider'
import type { Recommendation } from '@/types'

export default function HomePage() {
  const { isLoading, isLoadingMore, loadMore } = useTMDBStore()
  const probeResults = useProbeStore(s => s.probeResults)
  const { isLoggedIn, user } = useAuthStore()
  const hasProbe = probeResults.length > 0

  // 从 TMDB 仓库响应式获取电影
  const allMovies = useTMDBStore(s => s.allMovies)
  const movieCount = allMovies.length

  // 用 ref 记录已显示的推荐列表和已显示的电影 ID
  const gridRef = useRef<{ grid: Recommendation[]; seenIds: Set<string> }>({
    grid: [],
    seenIds: new Set(),
  })

  const { personalFeatured, personalGrid } = useMemo(() => {
    const fullResult = getPersonalizedRecommendations(probeResults, allMovies)

    // 首次加载：直接使用全部结果
    if (gridRef.current.grid.length === 0) {
      const seen = new Set(fullResult.personalGrid.map(r => r.movie.id))
      gridRef.current = { grid: fullResult.personalGrid, seenIds: seen }
      return fullResult
    }

    // 增量加载：只追加不在已显示列表中的新电影
    const { seenIds, grid: prevGrid } = gridRef.current
    const newMovies = fullResult.personalGrid.filter(r => !seenIds.has(r.movie.id))

    if (newMovies.length > 0) {
      const updatedGrid = [...prevGrid, ...newMovies]
      const updatedSeen = new Set(seenIds)
      newMovies.forEach(r => updatedSeen.add(r.movie.id))
      gridRef.current = { grid: updatedGrid, seenIds: updatedSeen }

      return {
        personalFeatured: fullResult.personalFeatured,
        personalGrid: updatedGrid,
      }
    }

    return {
      personalFeatured: fullResult.personalFeatured,
      personalGrid: prevGrid,
    }
  }, [probeResults, movieCount])

  // 当探针结果重置时（退出登录等），清空 ref
  useEffect(() => {
    if (probeResults.length === 0 && movieCount === 0) {
      gridRef.current = { grid: [], seenIds: new Set() }
    }
  }, [probeResults.length, movieCount])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-electric-purple animate-spin mx-auto mb-4" />
          <p className="text-text-secondary text-sm">加载推荐中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <HeroSection />
      {hasProbe && isLoggedIn && (
        <div className="max-w-7xl mx-auto px-6 mb-6 mt-2">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-purple/10 border border-electric-purple/30 text-electric-purple text-xs">
            <UserCheck className="w-3.5 h-3.5" />
            {user?.username}，你的专属推荐已就绪 · 基于你的电影偏好分析
          </div>
        </div>
      )}
      <FeaturedBanner items={personalFeatured} />
      <MovieGrid recommendations={personalGrid} />
      <div className="text-center pb-12">
        {isLoadingMore ? (
          <div className="flex items-center justify-center gap-2 text-text-secondary">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">加载更多电影...</span>
          </div>
        ) : (
          <button
            onClick={loadMore}
            className="px-8 py-3 rounded-xl border border-electric-purple/30 text-electric-purple hover:bg-electric-purple/10 transition-all text-sm font-medium"
          >
            加载更多电影
          </button>
        )}
      </div>
    </div>
  )
}