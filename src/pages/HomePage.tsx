import HeroSection from '@/components/home/HeroSection'
import FeaturedBanner from '@/components/home/FeaturedBanner'
import MovieGrid from '@/components/home/MovieGrid'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { useProbeStore } from '@/contexts/ProbeStore'
import { getPersonalizedRecommendations, getAllMovies } from '@/services/userPreferences'
import { Loader2, UserCheck } from 'lucide-react'
import type { Recommendation } from '@/types'
import { useMemo } from 'react'
import { useAuthStore } from '@/contexts/AuthProvider'

export default function HomePage() {
  const { isLoading, isLoadingMore, loadMore } = useTMDBStore()
  const probeResults = useProbeStore(s => s.probeResults)
  const { isLoggedIn, user } = useAuthStore()
  const hasProbe = probeResults.length > 0

  const { personalFeatured, personalGrid } = useMemo(() => {
    const allMovies = getAllMovies()
    return getPersonalizedRecommendations(probeResults, allMovies)
  }, [probeResults])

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
