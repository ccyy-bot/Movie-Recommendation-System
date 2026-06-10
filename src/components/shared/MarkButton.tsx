import { Star, BookmarkPlus, Eye, BookmarkCheck } from 'lucide-react'
import { useMarkStore } from '@/contexts/MarkStore'
import { useAuthStore } from '@/contexts/AuthProvider'
import type { WatchStatus } from '@/types'

interface MarkButtonProps {
  movieId: string
  movieTitle: string
}

export default function MarkButton({ movieId, movieTitle }: MarkButtonProps) {
  const { isLoggedIn } = useAuthStore()
  const mark = useMarkStore(s => s.marks.find(m => m.movieId === movieId))
  const setMark = useMarkStore(s => s.setMark)
  const removeMark = useMarkStore(s => s.removeMark)

  if (!isLoggedIn) return null

  const currentStatus = mark?.status

  const handleWant = () => {
    if (currentStatus === 'want_to_watch') {
      removeMark(movieId)
    } else {
      setMark(movieId, 'want_to_watch')
    }
  }

  const handleWatched = () => {
    if (currentStatus === 'watched') {
      removeMark(movieId)
    } else {
      setMark(movieId, 'watched')
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleWant}
        title="想看"
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${
          currentStatus === 'want_to_watch'
            ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40'
            : 'bg-white/5 text-text-secondary border border-white/10 hover:bg-neon-cyan/10 hover:text-neon-cyan'
        }`}
      >
        <BookmarkPlus className="w-3.5 h-3.5" />
        想看
      </button>
      <button
        onClick={handleWatched}
        title="看过"
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${
          currentStatus === 'watched'
            ? 'bg-electric-purple/20 text-electric-purple border border-electric-purple/40'
            : 'bg-white/5 text-text-secondary border border-white/10 hover:bg-electric-purple/10 hover:text-electric-purple'
        }`}
      >
        <Eye className="w-3.5 h-3.5" />
        看过
      </button>
    </div>
  )
}