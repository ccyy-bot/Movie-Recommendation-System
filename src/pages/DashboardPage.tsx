import StatCards from '@/components/dashboard/StatCards'
import TrendChart from '@/components/dashboard/TrendChart'
import GenreBubble from '@/components/dashboard/GenreBubble'
import MonitorPanel from '@/components/dashboard/MonitorPanel'

export default function DashboardPage() {
  return (
    <div className="min-h-screen py-8 px-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">数据洞察中心</h1>
        <p className="text-text-secondary text-sm">实时监控电影推荐系统的核心指标</p>
      </div>

      <StatCards />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="glass rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
            电影流行度趋势
          </h3>
          <TrendChart />
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-coral-red animate-pulse" />
            类型热力分布
          </h3>
          <GenreBubble />
        </div>
      </div>

      <div className="mt-6">
        <MonitorPanel />
      </div>
    </div>
  )
}
