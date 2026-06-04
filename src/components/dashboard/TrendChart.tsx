import { useTMDBStore } from '@/contexts/TMDBProvider'
import ReactECharts from 'echarts-for-react'
import { Loader2 } from 'lucide-react'

export default function TrendChart() {
  const { yearlyTrends } = useTMDBStore(s => s.dashboardStats)
  const hasData = yearlyTrends.length > 0

  const fallbackData = Array.from({ length: 12 }, (_, i) => ({
    year: 2014 + i,
    count: 500 + Math.floor(Math.random() * 1000),
    avgRating: 6.5 + Math.random() * 1.5,
  }))

  const data = hasData ? yearlyTrends : fallbackData

  if (!hasData) {
    return (
      <div className="flex items-center justify-center h-[240px]">
        <Loader2 className="w-6 h-6 text-electric-purple animate-spin" />
      </div>
    )
  }

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(20,24,50,0.95)',
      borderColor: 'rgba(108,92,231,0.3)',
      textStyle: { color: '#E8E8F0', fontSize: 12 },
    },
    legend: {
      data: ['电影数量', '平均评分'],
      textStyle: { color: '#8892B0', fontSize: 10 },
      top: 0,
    },
    grid: { top: 30, right: 15, bottom: 30, left: 50 },
    xAxis: {
      type: 'category',
      data: data.map(d => String(d.year)),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
      axisLabel: { color: '#8892B0', fontSize: 10, rotate: 45 },
    },
    yAxis: [
      {
        type: 'value',
        name: '数量',
        nameTextStyle: { color: '#8892B0', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } },
        axisLabel: { color: '#8892B0', fontSize: 10, formatter: (v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v) },
      },
      {
        type: 'value',
        name: '评分',
        min: 5,
        max: 8,
        nameTextStyle: { color: '#8892B0', fontSize: 10 },
        splitLine: { show: false },
        axisLabel: { color: '#FF6B6B', fontSize: 10 },
      },
    ],
    series: [
      {
        name: '电影数量',
        type: 'bar',
        data: data.map(d => d.count),
        itemStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: '#6C5CE7' }, { offset: 1, color: 'rgba(108,92,231,0.3)' }],
          },
          borderRadius: [4, 4, 0, 0],
        },
        barWidth: '50%',
      },
      {
        name: '平均评分',
        type: 'line',
        yAxisIndex: 1,
        data: data.map(d => Math.round(d.avgRating * 10) / 10),
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#FF6B6B', width: 2 },
        itemStyle: { color: '#FF6B6B' },
      },
    ],
  }

  return <ReactECharts option={option} style={{ height: 280 }} />
}
