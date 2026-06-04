import { useTMDBStore } from '@/contexts/TMDBProvider'
import ReactECharts from 'echarts-for-react'

export default function GenreBubble() {
  const { genreDistribution } = useTMDBStore(s => s.dashboardStats)
  const isReal = genreDistribution.length > 0

  const fallback = [
    { name: '动作', value: 3200 }, { name: '剧情', value: 4100 },
    { name: '喜剧', value: 2800 }, { name: '科幻', value: 1800 },
    { name: '悬疑', value: 2100 }, { name: '动画', value: 1500 },
    { name: '爱情', value: 2400 }, { name: '恐怖', value: 1200 },
  ]

  const data = isReal ? genreDistribution : fallback
  const total = data.reduce((s, d) => s + d.value, 0)

  const colors = ['#6C5CE7', '#00D2FF', '#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#E85D75', '#845EC2', '#F39C12', '#1ABC9C']

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(20,24,50,0.95)',
      borderColor: 'rgba(108,92,231,0.3)',
      textStyle: { color: '#E8E8F0', fontSize: 13 },
      formatter: (p: { name: string; value: number; percent: number }) =>
        `<b>${p.name}</b><br/>电影数量：${p.value.toLocaleString()} 部<br/>占比：${p.percent}%`,
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      textStyle: { color: '#8892B0', fontSize: 11 },
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 8,
    },
    series: [
      {
        name: '电影类型分布',
        type: 'pie',
        radius: ['45%', '75%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        padAngle: 2,
        itemStyle: { borderRadius: 4, borderColor: '#0A0E27', borderWidth: 2 },
        label: {
          show: true,
          position: 'inside',
          formatter: '{d}%',
          color: '#FFFFFF',
          fontSize: 12,
          fontWeight: 'bold',
        },
        emphasis: {
          label: { show: true, fontSize: 16, fontWeight: 'bold' },
          scaleSize: 10,
        },
        data: data.map((d, i) => ({
          value: d.value,
          name: d.name,
          itemStyle: { color: colors[i % colors.length] },
        })),
      },
    ],
  }

  return (
    <div>
      <ReactECharts option={option} style={{ height: 320 }} />
      <div className="text-center text-xs text-text-secondary mt-1">
        共 {total.toLocaleString()} 部电影，覆盖 {data.length} 个类型
      </div>
    </div>
  )
}
