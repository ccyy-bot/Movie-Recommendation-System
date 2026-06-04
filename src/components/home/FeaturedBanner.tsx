import { useState, useMemo, useEffect } from 'react'
import type { Recommendation } from '@/types'
import { Star, Shuffle, UserCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { useAuthStore } from '@/contexts/AuthProvider'
import MovieDetailModal from '@/components/shared/MovieDetailModal'

interface FeaturedBannerProps {
  items: Recommendation[]
}

export default function FeaturedBanner({ items }: FeaturedBannerProps) {
  const allRecs = useTMDBStore(s => s.recommendations)
  const { isLoggedIn, user } = useAuthStore()

  const ratingPool = useMemo(() => {
    const high = allRecs.filter(r => r.movie.rating >= 8.5)
    if (high.length >= 4) return high
    const medium = allRecs.filter(r => r.movie.rating >= 8.0)
    if (medium.length >= 4) return medium
    return [...allRecs].sort((a, b) => b.movie.rating - a.movie.rating).slice(0, 8)
  }, [allRecs])

  const [displayItems, setDisplayItems] = useState<Recommendation[]>([])
  const [selectedMovie, setSelectedMovie] = useState<Recommendation | null>(null)

  useEffect(() => {
    if (items.length >= 4) {
      setDisplayItems(items)
    } else if (ratingPool.length > 0) {
      setDisplayItems([...ratingPool].sort(() => Math.random() - 0.5).slice(0, 4))
    }
  }, [items, ratingPool])

  const handleShuffle = () => {
    const shuffled = [...ratingPool].sort(() => Math.random() - 0.5)
    setDisplayItems(shuffled.slice(0, 4))
  }

  if (displayItems.length === 0) return null

  return (
    <>
      <section className="max-w-7xl mx-auto px-6 mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="w-1 h-6 bg-gradient-to-b from-electric-purple to-neon-cyan rounded-full" />
            {isLoggedIn ? '为你精选' : '今日精选'}
            {isLoggedIn && items.length >= 4 && (
              <span className="text-xs text-text-secondary font-normal ml-1">基于你的品味</span>
            )}
          </h2>
          <button
            onClick={handleShuffle}
            className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-electric-purple transition-colors group"
          >
            <Shuffle className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
            换一批
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {displayItems.slice(0, 4).map((rec, i) => (
            <motion.div
              key={rec.movie.id + '_' + Date.now() + '_' + i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.06 * i, duration: 0.3 }}
              onClick={() => setSelectedMovie(rec)}
              className="relative group rounded-2xl overflow-hidden h-56 card-hover cursor-pointer neon-border-purple"
            >
              <img
                src={rec.movie.poster}
                alt={rec.movie.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.src = ''
                  target.parentElement!.style.background = 'linear-gradient(135deg, #2a1a5e, #0a2a3e)'
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-deep-space via-deep-space/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="font-bold text-lg mb-1">{rec.movie.title}</h3>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-coral-red text-coral-red" />
                    <span className="text-sm text-coral-red font-medium">{rec.movie.rating}</span>
                  </div>
                  <span className="text-xs text-text-secondary">{rec.movie.genres.slice(0, 2).join(' / ')}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
      {selectedMovie && (
        <MovieDetailModal movie={selectedMovie.movie} onClose={() => setSelectedMovie(null)} />
      )}
    </>
  )
}
