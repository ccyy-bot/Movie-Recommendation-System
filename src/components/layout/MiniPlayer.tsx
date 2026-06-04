import { usePlayerStore } from '@/contexts/PlayerProvider'
import { Play, Pause, SkipBack, SkipForward, Music } from 'lucide-react'

export default function MiniPlayer() {
  const { currentTrack, isPlaying, togglePlay } = usePlayerStore()

  if (!currentTrack) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 glass border-t border-white/5 px-4 py-2">
      <div className="max-w-7xl mx-auto flex items-center gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-electric-purple/30 to-neon-cyan/30 border border-electric-purple/20 flex items-center justify-center flex-shrink-0">
            <Music className="w-5 h-5 text-electric-purple" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{currentTrack.title}</p>
            <p className="text-xs text-text-secondary truncate">{currentTrack.artist} · {currentTrack.scene}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary transition-colors">
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={togglePlay}
            className="w-8 h-8 rounded-full bg-electric-purple flex items-center justify-center hover:bg-electric-purple/80 transition-colors"
          >
            {isPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white ml-0.5" />}
          </button>
          <button className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary transition-colors">
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
        <div className="hidden md:block w-40 h-1 bg-white/10 rounded-full overflow-hidden">
          <div className={`h-full bg-gradient-to-r from-electric-purple to-neon-cyan rounded-full w-1/3 ${isPlaying ? 'animate-pulse' : ''}`} />
        </div>
      </div>
    </div>
  )
}
