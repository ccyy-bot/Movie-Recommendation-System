import HeroSection from '@/components/home/HeroSection'
import FeaturedBanner from '@/components/home/FeaturedBanner'
import MovieGrid from '@/components/home/MovieGrid'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { Loader2 } from 'lucide-react'

export default function HomePage() {
  const { recommendations, featuredRecommendations, isLoading } = useTMDBStore()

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
      <FeaturedBanner items={featuredRecommendations} />
      <MovieGrid recommendations={recommendations} />
    </div>
  )
}
