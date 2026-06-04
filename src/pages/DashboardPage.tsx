import { useEffect } from 'react'
import StatCards from '@/components/dashboard/StatCards'
import TrendChart from '@/components/dashboard/TrendChart'
import GenreBubble from '@/components/dashboard/GenreBubble'
import MonitorPanel from '@/components/dashboard/MonitorPanel'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { Loader2 } from 'lucide-react'

export default function DashboardPage() {
  const loadDashboardData = useTMDBStore(s => s.loadDashboardData)
  const isLoaded = useTMDBStore(s => s.dashboardStats.isLoaded)

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  return (
    <div className="min-h-screen py-8 px-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">数据洞察中心</h1>
        <p className="text-text-secondary text-sm">基于 TMDB 数据库的实时电影产业分析</p>
      </div>

      <StatCards />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="glass rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
            年度电影产量与评分 (2015-2025)
          </h3>
          {!isLoaded ? (
            <div className="flex items-center justify-center h-[280px]">
              <Loader2 className="w-6 h-6 text-electric-purple animate-spin" />
            </div>
          ) : (
            <TrendChart />
          )}
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-coral-red animate-pulse" />
            电影类型分布
          </h3>
          {!isLoaded ? (
            <div className="flex items-center justify-center h-[300px]">
              <Loader2 className="w-6 h-6 text-electric-purple animate-spin" />
            </div>
          ) : (
            <GenreBubble />
          )}
        </div>
      </div>

      <div className="mt-6">
        <MonitorPanel />
      </div>
    </div>
  )
}
