import type { Movie } from '@/types'
import { Star, Clock } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import MovieDetailModal from '@/components/shared/MovieDetailModal'

interface MovieCardProps {
  movie: Movie
  recommendation?: {
    reason: string
    reasonType: string
  }
  index: number
}

const reasonTypeLabels: Record<string, string> = {
  tag_match: '标签匹配',
  collaborative: '协同过滤',
  social: '社交证明',
  trending: '趋势热门',
}

const reasonTypeColors: Record<string, string> = {
  tag_match: 'bg-electric-purple/20 text-electric-purple border-electric-purple/30',
  collaborative: 'bg-neon-cyan/20 text-neon-cyan border-neon-cyan/30',
  social: 'bg-coral-red/20 text-coral-red border-coral-red/30',
  trending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
}

export default function MovieCard({ movie, recommendation, index }: MovieCardProps) {
  const [showDetail, setShowDetail] = useState(false)

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="group relative bg-card-bg rounded-2xl overflow-hidden neon-border-purple cursor-pointer card-hover"
        onClick={() => setShowDetail(true)}
      >
        <div className="aspect-[2/3] overflow-hidden relative">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.src = ''
              const parent = target.parentElement!
              parent.style.background = 'linear-gradient(135deg, #2a1a5e 0%, #0a2a3e 100%)'
              parent.innerHTML += `<div class="absolute inset-0 flex items-center justify-center"><span class="text-4xl font-bold text-electric-purple/30">${movie.title.charAt(0)}</span></div>`
            }}
          />
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-lg px-2 py-1">
            <Star className="w-3 h-3 fill-coral-red text-coral-red" />
            <span className="text-xs font-bold text-coral-red">{movie.rating}</span>
          </div>

          {recommendation && (
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className={`inline-block px-2 py-0.5 rounded-full text-xs border ${reasonTypeColors[recommendation.reasonType] || reasonTypeColors.tag_match}`}>
                {reasonTypeLabels[recommendation.reasonType] || '智能推荐'}
              </span>
              <p className="text-xs text-white/80 mt-1 line-clamp-2">{recommendation.reason}</p>
            </div>
          )}
        </div>

        <div className="p-3 space-y-1.5">
          <h3 className="font-semibold text-sm truncate group-hover:text-electric-purple transition-colors">
            {movie.title}
          </h3>
          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>{movie.year}</span>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{movie.duration > 0 ? `${movie.duration}分钟` : ''}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            {movie.genres.slice(0, 2).map((g) => (
              <span key={g} className="px-2 py-0.5 rounded-md text-xs bg-white/5 border border-white/5 text-text-secondary">
                {g}
              </span>
            ))}
          </div>
          <p className="text-xs text-text-secondary/60 truncate pt-0.5">
            {movie.director && movie.director !== '未知' ? `🎬 ${movie.director}` : ''}
          </p>
          {movie.cast.length > 0 && (
            <p className="text-xs text-text-secondary/50 truncate">
              {movie.cast.slice(0, 2).join('、')}
            </p>
          )}
        </div>
      </motion.div>
      {showDetail && <MovieDetailModal movie={movie} onClose={() => setShowDetail(false)} />}
    </>
  )
}
