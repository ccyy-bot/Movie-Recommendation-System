import { SkipForward, ThumbsDown, ThumbsUp } from 'lucide-react'

interface ProbeActionsProps {
  onSkip: () => void
  onDislike: () => void
  onLike: () => void
}

export default function ProbeActions({ onSkip, onDislike, onLike }: ProbeActionsProps) {
  return (
    <div className="flex items-center justify-center gap-6 mt-6">
      <button
        onClick={onSkip}
        className="w-14 h-14 rounded-full flex items-center justify-center border border-white/10 text-text-secondary hover:border-white/20 hover:text-text-primary transition-all hover:scale-110"
        title="跳过"
      >
        <SkipForward className="w-6 h-6" />
      </button>
      <button
        onClick={onDislike}
        className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-coral-red/40 text-coral-red hover:bg-coral-red/10 hover:border-coral-red hover:scale-110 transition-all shadow-lg shadow-coral-red/10"
        title="不感兴趣"
      >
        <ThumbsDown className="w-7 h-7" />
      </button>
      <button
        onClick={onLike}
        className="w-16 h-16 rounded-full flex items-center justify-center bg-gradient-to-br from-electric-purple to-neon-cyan text-white hover:scale-110 transition-all shadow-lg shadow-electric-purple/25"
        title="感兴趣"
      >
        <ThumbsUp className="w-7 h-7" />
      </button>
    </div>
  )
}
