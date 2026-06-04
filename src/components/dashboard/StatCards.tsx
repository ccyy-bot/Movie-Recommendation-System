import { useNumberAnimation } from '@/hooks/useNumberAnimation'
import { Film, TrendingUp, MessageSquare, Zap } from 'lucide-react'

const stats = [
  { label: '总电影数', value: 12847, icon: Film, trend: '+3.2%', color: 'text-electric-purple', glow: 'shadow-electric-purple/10' },
  { label: '本月新增', value: 423, icon: TrendingUp, trend: '+5.7%', color: 'text-neon-cyan', glow: 'shadow-neon-cyan/10' },
  { label: 'AI问答次数', value: 8294, icon: MessageSquare, trend: '+12.1%', color: 'text-coral-red', glow: 'shadow-coral-red/10' },
  { label: '推荐命中率', value: 87, icon: Zap, trend: '+2.3%', color: 'text-yellow-400', suffix: '%', glow: 'shadow-yellow-400/10' },
]

export default function StatCards() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const animatedValue = useNumberAnimation(stat.value, 2000)
        const Icon = stat.icon
        return (
          <div
            key={stat.label}
            className={`glass rounded-2xl p-5 card-hover border-white/5 ${stat.glow}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-text-secondary">{stat.label}</span>
              <Icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <div className={`text-2xl font-bold ${stat.color}`}>
              {animatedValue.toLocaleString()}{stat.suffix || ''}
            </div>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3 text-green-400" />
              <span className="text-xs text-green-400">{stat.trend}</span>
              <span className="text-xs text-text-secondary ml-1">vs 上月</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
