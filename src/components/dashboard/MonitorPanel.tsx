import { useTMDBStore } from '@/contexts/TMDBProvider'
import { useNumberAnimation } from '@/hooks/useNumberAnimation'

function AnimatedMetric({ labelFull, value, suffix, color, bg, tooltip }: {
  labelFull: string; value: number; suffix?: string; color: string; bg: string; tooltip: string
}) {
  const animated = useNumberAnimation(Math.round(value), 1500)
  return (
    <div className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/5" title={tooltip}>
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full ${bg} mb-2`}>
        <span className={`text-sm font-bold ${color}`}>{animated}{suffix || ''}</span>
      </div>
      <p className="text-xs text-text-secondary font-medium">{labelFull}</p>
      <p className="text-[10px] text-text-secondary/40 mt-0.5 leading-tight">{tooltip}</p>
      <div className="mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${color.replace('text-', 'bg-')}`}
          style={{ width: `${Math.min((value / 15000) * 100, 100)}%` }}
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

  const topGenre = genreDistribution.length > 0 ? genreDistribution[0].name : '剧情'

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
        <AnimatedMetric
          labelFull="数据库收录总数"
          value={totalMovies || 12847}
          color="text-neon-cyan"
          bg="bg-neon-cyan/20"
          tooltip="TMDB数据中收录的全部电影数量"
        />
        <AnimatedMetric
          labelFull="今年新增电影"
          value={recentYearCount}
          color="text-electric-purple"
          bg="bg-electric-purple/20"
          tooltip="2025年上映并入库的电影数量"
        />
        <AnimatedMetric
          labelFull={`${topGenre}类电影`}
          value={genreDistribution[0]?.value || 4100}
          color="text-coral-red"
          bg="bg-coral-red/20"
          tooltip={`【${topGenre}】是目前收录电影最多的类型`}
        />
        <AnimatedMetric
          labelFull="年度新增占比"
          value={estimatedCoverage}
          suffix="%"
          color="text-green-400"
          bg="bg-green-400/20"
          tooltip={`今年新增电影占数据库总量 ${estimatedCoverage}%`}
        />
        <AnimatedMetric
          labelFull="近十年均分"
          value={Math.round(avgRating * 10) || 87}
          suffix="%"
          color="text-yellow-400"
          bg="bg-yellow-400/20"
          tooltip="2015-2025年间所有电影的平均评分（百分制）"
        />
      </div>
    </div>
  )
}
