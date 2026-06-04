import type { Recommendation } from '@/types'
import MovieCard from './MovieCard'

interface MovieGridProps {
  recommendations: Recommendation[]
}

export default function MovieGrid({ recommendations }: MovieGridProps) {
  return (
    <section className="max-w-7xl mx-auto px-6 mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-electric-purple to-neon-cyan rounded-full" />
          为你推荐
        </h2>
        <span className="text-xs text-text-secondary">共 {recommendations.length} 部</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {recommendations.map((rec, i) => (
          <MovieCard
            key={rec.movie.id}
            movie={rec.movie}
            recommendation={{ reason: rec.reason, reasonType: rec.reasonType }}
            index={i}
          />
        ))}
      </div>
    </section>
  )
}
