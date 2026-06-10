import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Movie } from '@/types'
import { Star, Clock, X, Loader2, ExternalLink } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { hasApiKey } from '@/services/tmdb'
import MarkButton from './MarkButton'
import ReviewSection from './ReviewSection'

const TMDB_BASE = 'https://api.themoviedb.org/3'

function getApiKey() { return (import.meta as { env: { VITE_TMDB_API_KEY: string } }).env.VITE_TMDB_API_KEY || '' }

interface MovieDetailModalProps {
  movie: Movie | null
  onClose: () => void
}

export default function MovieDetailModal({ movie, onClose }: MovieDetailModalProps) {
  const navigate = useNavigate()
  const [enriched, setEnriched] = useState<Movie | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!movie || !hasApiKey()) return
    setLoading(true)
    setEnriched(null)
    ;(async () => {
      try {
        const url = new URL(`${TMDB_BASE}/movie/${movie.id}`)
        url.searchParams.set('api_key', getApiKey())
        url.searchParams.set('language', 'zh-CN')
        url.searchParams.set('append_to_response', 'credits')
        const res = await fetch(url.toString())
        if (!res.ok) { setLoading(false); return }
        const data = await res.json()
        const details: Movie = {
          ...movie,
          duration: data.runtime || movie.duration,
          director: data.credits?.crew?.find((c: { job: string }) => c.job === 'Director')?.name || movie.director,
          cast: data.credits?.cast?.slice(0, 8).map((c: { name: string }) => c.name) || movie.cast,
          genres: (data.genres || []).map((g: { id: number; name: string }) => g.name),
          synopsis: data.overview || movie.synopsis,
        }
        setEnriched(details)
      } catch { /* ignore */ }
      setLoading(false)
    })()
  }, [movie?.id])

  if (!movie) return null

  const display = enriched || movie
  const showLoading = loading && hasApiKey()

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
          <button onClick={onClose} className="absolute top-4 right-4 z-10 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
          <div className="relative h-56 sm:h-72 overflow-hidden rounded-t-2xl">
            <img
              src={display.poster}
              alt={display.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.src = ''
                target.parentElement!.style.background = 'linear-gradient(135deg, #6C5CE7, #00D2FF)'
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card-bg via-card-bg/40 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-1">{display.title}</h2>
                <p className="text-text-secondary">{display.titleEn} · {display.year}</p>
              </div>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-1 text-coral-red">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-bold">{display.rating}</span>
              </div>
              {display.duration > 0 && (
                <div className="flex items-center gap-1 text-text-secondary">
                  <Clock className="w-4 h-4" />
                  <span>{display.duration}分钟</span>
                </div>
              )}
              {showLoading && (
                <div className="flex items-center gap-1 text-text-secondary">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span className="text-xs">加载详情中...</span>
                </div>
              )}
              <MarkButton movieId={display.id} movieTitle={display.title} />
            </div>
            <div className="flex gap-2 flex-wrap">
              {display.genres.slice(0, 4).map((g) => (
                <span key={g} className="px-2 py-0.5 rounded-full text-xs border border-electric-purple/30 text-electric-purple bg-electric-purple/10">
                  {g}
                </span>
              ))}
            </div>
            <p className="text-text-secondary leading-relaxed">{display.synopsis}</p>
            {display.director && display.director !== '未知' && (
              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-text-secondary">导演：</span>
                <span className="text-sm">{display.director}</span>
              </div>
            )}
            {display.cast.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-text-secondary">主演：</span>
                <span className="text-sm">{display.cast.slice(0, 6).join(' / ')}</span>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {display.tags.map((t) => (
                <span key={t} className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-text-secondary hover:border-electric-purple/30 hover:text-electric-purple transition-colors cursor-pointer">
                  #{t}
                </span>
              ))}
            </div>

            {/* 评分评论系统 */}
            <div className="border-t border-white/10 pt-4">
              <ReviewSection movieId={display.id} />
            </div>
          </div>

          <div className="px-6 pb-6 flex justify-end">
            <button
              onClick={() => {
                onClose()
                navigate(`/movie/${display.id}?title=${encodeURIComponent(display.title)}`)
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-purple to-neon-cyan text-white text-sm font-medium hover:shadow-lg hover:shadow-electric-purple/25 transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              了解详情
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}