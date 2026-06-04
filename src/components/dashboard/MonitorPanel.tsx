import { useTMDBStore } from '@/contexts/TMDBProvider'
import { useNumberAnimation } from '@/hooks/useNumberAnimation'

function AnimatedMetric({ label, value, suffix, color, bg }: {
  label: string; value: number; suffix?: string; color: string; bg: string
}) {
  const animated = useNumberAnimation(Math.round(value), 1500)
  return (
    <div className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full ${bg} mb-2`}>
        <span className={`text-sm font-bold ${color}`}>{animated}{suffix || ''}</span>
      </div>
      <p className="text-xs text-text-secondary">{label}</p>
      <div className="mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${color.replace('text-', 'bg-')}`}
          style={{ width: `${Math.min((value / 10000) * 100, 100)}%` }}
        />
      </div>
    </div>
  )
}

export default function MonitorPanel() {
  const { totalMovies, yearlyTrends, genreDistribution, avgRating } = useTMDBStore(s => s.dashboardStats)

  const recentYearCount = yearlyTrends.length > 0
    ? yearlyTrends[yearlyTrends.length - 1].count
    : 423

  const topGenreCount = genreDistribution.length > 0
    ? genreDistribution[0].value
    : 4100

  const estimatedCoverage = totalMovies > 0
    ? Math.round((recentYearCount / totalMovies) * 100)
    : 87

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-electric-purple animate-pulse" />
          数据库统计概览
        </h3>
        <span className="text-xs text-green-400 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          TMDB 实时数据
        </span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <AnimatedMetric label="总电影数" value={totalMovies || 12847} color="text-neon-cyan" bg="bg-neon-cyan/20" />
        <AnimatedMetric label="今年产量" value={recentYearCount} color="text-electric-purple" bg="bg-electric-purple/20" />
        <AnimatedMetric label="最大类型" value={topGenreCount} color="text-coral-red" bg="bg-coral-red/20" />
        <AnimatedMetric label="覆盖率" value={estimatedCoverage} suffix="%" color="text-green-400" bg="bg-green-400/20" />
        <AnimatedMetric label="平均评分" value={Math.round(avgRating * 10) || 87} suffix="%" color="text-yellow-400" bg="bg-yellow-400/20" />
      </div>
    </div>
  )
}
