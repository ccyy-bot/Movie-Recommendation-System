import HeroSection from '@/components/home/HeroSection'
import FeaturedBanner from '@/components/home/FeaturedBanner'
import MovieGrid from '@/components/home/MovieGrid'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { Loader2 } from 'lucide-react'

export default function HomePage() {
  const { popularMovies, recommendations, featuredRecommendations, isLoading, isLoadingMore, loadMore } = useTMDBStore()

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

  const movieRecs = popularMovies.map((movie, i) => ({
    movie,
    reason: recommendations[i]?.reason || `${movie.genres[0] || '热门'} · 评分 ${movie.rating}`,
    reasonType: recommendations[i]?.reasonType || 'trending' as const,
    score: movie.rating / 10,
  }))

  return (
    <div className="min-h-screen">
      <HeroSection />
      <FeaturedBanner items={featuredRecommendations.slice(0, 4)} />
      <MovieGrid recommendations={movieRecs} />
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
