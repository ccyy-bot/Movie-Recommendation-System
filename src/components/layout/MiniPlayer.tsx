import { useRef, useCallback } from 'react'
import { usePlayerStore } from '@/contexts/PlayerProvider'
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react'

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function MiniPlayer() {
  const { currentTrack, isPlaying, currentTime, duration, togglePlay, next, prev, seek } = usePlayerStore()
  const progressRef = useRef<HTMLDivElement>(null)

  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const bar = progressRef.current
    if (!bar || !duration) return
    const rect = bar.getBoundingClientRect()
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    seek(pct * duration)
  }, [duration, seek])

  if (!currentTrack) return null

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 glass border-t border-white/5">
      <div ref={progressRef} onClick={handleSeek} className="h-1 bg-white/10 cursor-pointer group">
        <div
          className="h-full bg-gradient-to-r from-electric-purple to-neon-cyan transition-all duration-200 relative"
          style={{ width: `${progressPct}%` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto flex items-center gap-4 px-4 py-2">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gradient-to-br from-electric-purple/30 to-neon-cyan/30 border border-electric-purple/20">
            {currentTrack.coverUrl ? (
              <img src={currentTrack.coverUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-electric-purple text-lg">♪</div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{currentTrack.title}</p>
            <p className="text-xs text-text-secondary truncate">{currentTrack.artist}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={prev} className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary transition-colors" title="上一首">
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-electric-purple flex items-center justify-center hover:bg-electric-purple/80 transition-colors"
          >
            {isPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white ml-0.5" />}
          </button>
          <button onClick={next} className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary transition-colors" title="下一首">
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-text-secondary w-28 justify-end flex-shrink-0">
          <span>{formatTime(currentTime)}</span>
          <span>/</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  )
}
