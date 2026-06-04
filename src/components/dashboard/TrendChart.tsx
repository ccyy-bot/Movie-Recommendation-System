import { useTMDBStore } from '@/contexts/TMDBProvider'
import ReactECharts from 'echarts-for-react'

export default function TrendChart() {
  const { yearlyTrends } = useTMDBStore(s => s.dashboardStats)
  const hasData = yearlyTrends.length > 0

  const fallbackData = Array.from({ length: 11 }, (_, i) => ({
    year: 2015 + i,
    count: 400 + Math.floor(Math.random() * 1200),
    avgRating: 6.3 + Math.random() * 1.7,
  }))

  const data = hasData ? yearlyTrends : fallbackData

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(20,24,50,0.95)',
      borderColor: 'rgba(108,92,231,0.3)',
      textStyle: { color: '#E8E8F0', fontSize: 13 },
      formatter: (params: { seriesName: string; value: number; axisValue: string }[]) => {
        const year = params[0]?.axisValue
        const count = params.find(p => p.seriesName === '电影数量')?.value
        return `<b>${year}</b><br/>📽 电影数量：${count?.toLocaleString()} 部`
      },
    },
    grid: { top: 25, right: 20, bottom: 35, left: 50 },
    xAxis: {
      type: 'category',
      data: data.map(d => `${d.year}年`),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
      axisLabel: { color: '#8892B0', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      name: '部',
      nameTextStyle: { color: '#8892B0', fontSize: 11, padding: [0, 0, 0, -5] },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } },
      axisLabel: { color: '#8892B0', fontSize: 10, formatter: (v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v) },
    },
    series: [
      {
        name: '电影数量',
        type: 'bar',
        data: data.map((d) => ({
          value: d.count,
          itemStyle: {
            color: d.avgRating >= 7 ? '#6C5CE7' : d.avgRating >= 6.5 ? '#8B7CF6' : '#A090FF',
            borderRadius: [6, 6, 0, 0],
          },
        })),
        barWidth: '55%',
        label: {
          show: true,
          position: 'top',
          color: '#E8E8F0',
          fontSize: 10,
          formatter: (p: { value: number }) => p.value >= 1000 ? `${(p.value / 1000).toFixed(1)}k` : String(p.value),
        },
      },
    ],
  }

  return (
    <div>
      <ReactECharts option={option} style={{ height: 340 }} />
      <div className="flex items-center justify-center gap-6 mt-2">
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <div className="w-3 h-3 rounded-sm bg-electric-purple" />
          <span>高产年（均分≥7.0）</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <div className="w-3 h-3 rounded-sm" style={{ background: '#8B7CF6' }} />
          <span>平稳年（均分6.5-7.0）</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <div className="w-3 h-3 rounded-sm" style={{ background: '#A090FF' }} />
          <span>一般年（均分&lt;6.5）</span>
        </div>
      </div>
    </div>
  )
}
