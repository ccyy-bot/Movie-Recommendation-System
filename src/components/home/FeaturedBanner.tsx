import type { Recommendation } from '@/types'
import { Star, Shuffle } from 'lucide-react'
import { motion } from 'framer-motion'

interface FeaturedBannerProps {
  items: Recommendation[]
}

export default function FeaturedBanner({ items }: FeaturedBannerProps) {
  return (
    <section className="max-w-7xl mx-auto px-6 mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-electric-purple to-neon-cyan rounded-full" />
          今日精选
        </h2>
        <button className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-electric-purple transition-colors group">
          <Shuffle className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
          换一批
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((rec, i) => (
          <motion.div
            key={rec.movie.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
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
  )
}
