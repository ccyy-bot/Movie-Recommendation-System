import { useState } from 'react'
import type { ProbingCard } from '@/types'
import { Star, Clock, Info } from 'lucide-react'
import { motion } from 'framer-motion'
import MovieDetailModal from '@/components/shared/MovieDetailModal'

interface ProbeCardProps {
  card: ProbingCard
  roundNumber: number
  totalRounds: number
  onSwipe: (direction: 'left' | 'right') => void
}

export default function ProbeCard({ card, roundNumber, totalRounds, onSwipe }: ProbeCardProps) {
  const { movie } = card
  const [showDetail, setShowDetail] = useState(false)

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-3">
        <div className="px-3 py-1 rounded-full text-xs border bg-white/5 border-white/10 text-text-secondary">
          第 {roundNumber}/{totalRounds} 轮
        </div>
        {card.category === 'explore' && (
          <span className="px-2.5 py-1 rounded-full text-xs border border-neon-cyan/30 text-neon-cyan bg-neon-cyan/10">
            🎯 探索推荐
          </span>
        )}
      </div>

      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.7}
        onDragEnd={(_, info) => {
          if (info.offset.x < -80) onSwipe('left')
          if (info.offset.x > 80) onSwipe('right')
        }}
        className="w-80 sm:w-96 rounded-3xl overflow-hidden neon-border-purple shadow-2xl shadow-electric-purple/10 bg-card-bg cursor-grab active:cursor-grabbing relative"
        whileHover={{ scale: 1.01 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <button
          onClick={(e) => { e.stopPropagation(); setShowDetail(true) }}
          className="absolute bottom-3 right-3 z-10 flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-white text-xs hover:bg-electric-purple/40 hover:border-electric-purple/40 transition-all"
        >
          <Info className="w-3 h-3" />
          查看详情
        </button>

        <div className="h-72 overflow-hidden flex-shrink-0">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover object-top"
            draggable={false}
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.parentElement!.style.background = 'linear-gradient(135deg, #2a1a5e 0%, #0a2a3e 100%)'
              target.style.display = 'none'
            }}
          />
        </div>
        <div className="p-5 space-y-2.5">
          <h3 className="text-xl font-bold">{movie.title}</h3>
          <p className="text-sm text-text-secondary">{movie.titleEn} · {movie.year}</p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-coral-red text-coral-red" />
              <span className="text-sm font-bold text-coral-red">{movie.rating}</span>
            </div>
            {movie.duration > 0 && (
              <div className="flex items-center gap-1 text-text-secondary text-sm">
                <Clock className="w-4 h-4" />
                <span>{movie.duration}分钟</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {movie.genres.map((g) => (
              <span key={g} className="px-2.5 py-0.5 rounded-full text-xs border border-electric-purple/20 text-electric-purple bg-electric-purple/5">
                {g}
              </span>
            ))}
          </div>
          <p className="text-sm text-text-secondary leading-relaxed line-clamp-4">{movie.synopsis}</p>
        </div>
      </motion.div>

      {showDetail && <MovieDetailModal movie={movie} onClose={() => setShowDetail(false)} />}
    </div>
  )
}
