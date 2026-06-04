import { useNumberAnimation } from '@/hooks/useNumberAnimation'

const metrics = [
  { label: '点击率 (CTR)', value: 8.3, color: 'text-neon-cyan', bg: 'bg-neon-cyan/20' },
  { label: '转化率 (VCR)', value: 5.1, color: 'text-green-400', bg: 'bg-green-400/20' },
  { label: '多样性指数', value: 7.8, color: 'text-electric-purple', bg: 'bg-electric-purple/20' },
  { label: '冷启动成功率', value: 4.2, color: 'text-coral-red', bg: 'bg-coral-red/20' },
  { label: '平均响应时间', value: 120, suffix: 'ms', color: 'text-yellow-400', bg: 'bg-yellow-400/20' },
]

function AnimatedMetric({ label, value, suffix, color, bg }: typeof metrics[0] & { suffix?: string }) {
  const animatedValue = useNumberAnimation(Math.round(value), 1500)
  return (
    <div className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full ${bg} mb-2`}>
        <span className={`text-sm font-bold ${color}`}>
          {animatedValue}{suffix || ''}
        </span>
      </div>
      <p className="text-xs text-text-secondary">{label}</p>
      <div className="mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${color.replace('text-', 'bg-')}`}
          style={{ width: `${Math.min((value / 10) * 100, 100)}%` }}
        />
      </div>
    </div>
  )
}

export default function MonitorPanel() {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-electric-purple animate-pulse" />
          推荐效果实时监控
        </h3>
        <span className="text-xs text-green-400 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          运行中
        </span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {metrics.map((m) => (
          <AnimatedMetric key={m.label} {...m} />
        ))}
      </div>
    </div>
  )
}
