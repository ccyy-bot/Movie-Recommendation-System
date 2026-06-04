interface ProbeProgressProps {
  current: number
  total: number
  exploitCount: number
  exploreCount: number
}

export default function ProbeProgress({ current, total, exploitCount, exploreCount }: ProbeProgressProps) {
  const pct = Math.round((current / total) * 100)

  return (
    <div className="w-full max-w-md mx-auto space-y-2">
      <div className="flex justify-between text-xs text-text-secondary">
        <span>探测进度 {current}/{total}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden flex">
        <div
          className="h-full bg-gradient-to-r from-electric-purple to-electric-purple/70 transition-all duration-500 rounded-l-full"
          style={{ width: `${Math.min(pct * 0.9, ((exploitCount) / total) * 100)}%` }}
        />
        <div
          className="h-full bg-gradient-to-r from-neon-cyan to-neon-cyan/70 transition-all duration-500"
          style={{ width: `${Math.min(pct * 0.1 + 2, ((exploreCount) / total) * 100)}%` }}
        />
        <div
          className="h-full bg-white/5 flex-1 transition-all duration-500 rounded-r-full"
        />
      </div>
      <div className="flex justify-between text-xs text-text-secondary">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm bg-electric-purple/70" />
          <span>利用区</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm bg-neon-cyan/70" />
          <span>探索区</span>
        </div>
      </div>
    </div>
  )
}
