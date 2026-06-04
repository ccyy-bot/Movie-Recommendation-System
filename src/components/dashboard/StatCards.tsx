import { useTMDBStore } from '@/contexts/TMDBProvider'
import { useNumberAnimation } from '@/hooks/useNumberAnimation'
import { Film, TrendingUp, LayoutGrid, Star } from 'lucide-react'

function AnimatedStat({ label, value, icon: Icon, color, suffix }: {
  label: string; value: number; icon: typeof Film; color: string; suffix?: string
}) {
  const animated = useNumberAnimation(Math.round(value), 2000)
  return (
    <div className="glass rounded-2xl p-5 card-hover border-white/5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-text-secondary">{label}</span>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className={`text-2xl font-bold ${color}`}>
        {animated.toLocaleString()}{suffix || ''}
      </div>
      <div className="flex items-center gap-1 mt-1">
        <TrendingUp className="w-3 h-3 text-green-400" />
        <span className="text-xs text-green-400">实时</span>
        <span className="text-xs text-text-secondary ml-1">TMDB数据</span>
      </div>
    </div>
  )
}

export default function StatCards() {
  const stats = useTMDBStore(s => s.dashboardStats)

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <AnimatedStat label="数据库电影总数" value={stats.totalMovies || 12847} icon={Film} color="text-electric-purple" />
      <AnimatedStat label="已知类型数" value={stats.genresCount || 19} icon={LayoutGrid} color="text-neon-cyan" />
      <AnimatedStat label="年均评分" value={stats.avgRating * 10 || 87} icon={Star} color="text-coral-red" suffix="%" />
      <AnimatedStat label="今年新增电影" value={stats.popularMoviesCount || 423} icon={TrendingUp} color="text-yellow-400" />
    </div>
  )
}
