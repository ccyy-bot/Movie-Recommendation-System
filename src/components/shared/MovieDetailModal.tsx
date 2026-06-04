import type { Movie } from '@/types'
import { Star, Clock, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface MovieDetailModalProps {
  movie: Movie | null
  onClose: () => void
}

export default function MovieDetailModal({ movie, onClose }: MovieDetailModalProps) {
  if (!movie) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="relative bg-card-bg border border-electric-purple/20 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="relative h-56 sm:h-72 overflow-hidden rounded-t-2xl">
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.src = ''
                target.parentElement!.style.background = 'linear-gradient(135deg, #6C5CE7, #00D2FF)'
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card-bg via-card-bg/40 to-transparent" />
            <div className="absolute bottom-6 left-6">
              <h2 className="text-2xl font-bold mb-1">{movie.title}</h2>
              <p className="text-text-secondary">{movie.titleEn} · {movie.year}</p>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-1 text-coral-red">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-bold">{movie.rating}</span>
              </div>
              <div className="flex items-center gap-1 text-text-secondary">
                <Clock className="w-4 h-4" />
                <span>{movie.duration}分钟</span>
              </div>
              <div className="flex gap-2">
                {movie.genres.map((g) => (
                  <span key={g} className="px-2 py-0.5 rounded-full text-xs border border-electric-purple/30 text-electric-purple bg-electric-purple/10">
                    {g}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-text-secondary leading-relaxed">{movie.synopsis}</p>
            <div className="flex flex-wrap gap-2">
              <span className="text-sm text-text-secondary">导演：</span>
              <span className="text-sm">{movie.director}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-sm text-text-secondary">主演：</span>
              <span className="text-sm">{movie.cast.join(' / ')}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {movie.tags.map((t) => (
                <span key={t} className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-text-secondary hover:border-electric-purple/30 hover:text-electric-purple transition-colors cursor-pointer">
                  #{t}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
