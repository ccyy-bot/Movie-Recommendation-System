import type { ProbingCard } from '@/types'
import { Star, Clock } from 'lucide-react'
import { motion } from 'framer-motion'

interface ProbeCardProps {
  card: ProbingCard
  onSwipe: (direction: 'left' | 'right') => void
}

export default function ProbeCard({ card, onSwipe }: ProbeCardProps) {
  const { movie } = card

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="px-3 py-1 rounded-full text-xs border bg-white/5 border-white/10 text-text-secondary">
        第 {Math.floor(Math.random() * 20) + 1} 轮探测
      </div>

      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.7}
        onDragEnd={(_, info) => {
          if (info.offset.x < -80) onSwipe('left')
          if (info.offset.x > 80) onSwipe('right')
        }}
        className="w-72 sm:w-80 rounded-3xl overflow-hidden neon-border-purple shadow-2xl shadow-electric-purple/10 bg-card-bg cursor-grab active:cursor-grabbing"
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <div className="aspect-[2/3] overflow-hidden">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover"
            draggable={false}
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.parentElement!.style.background = 'linear-gradient(135deg, #2a1a5e 0%, #0a2a3e 100%)'
              target.style.display = 'none'
            }}
          />
        </div>
        <div className="p-5 space-y-3">
          <h3 className="text-xl font-bold">{movie.title}</h3>
          <p className="text-sm text-text-secondary">{movie.titleEn} · {movie.year}</p>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-coral-red text-coral-red" />
              <span className="text-sm font-bold text-coral-red">{movie.rating}</span>
            </div>
            <div className="flex items-center gap-1 text-text-secondary text-sm">
              <Clock className="w-4 h-4" />
              <span>{movie.duration}分钟</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {movie.genres.map((g) => (
              <span key={g} className="px-2.5 py-0.5 rounded-full text-xs border border-electric-purple/20 text-electric-purple bg-electric-purple/5">
                {g}
              </span>
            ))}
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">{movie.synopsis}</p>
        </div>
      </motion.div>
    </div>
  )
}
