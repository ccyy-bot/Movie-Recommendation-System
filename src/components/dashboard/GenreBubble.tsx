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
  const maxVal = Math.max(...data.map(d => d.value))

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(20,24,50,0.95)',
      borderColor: 'rgba(108,92,231,0.3)',
      textStyle: { color: '#E8E8F0', fontSize: 12 },
      formatter: (p: { name: string; value: number[] }) =>
        `<b>${p.name}</b><br/>电影数: ${p.value[2]?.toLocaleString() || 0} 部`,
    },
    grid: { top: 10, right: 10, bottom: 10, left: 10 },
    series: [{
      type: 'treemap',
      data: data.map(d => ({
        name: d.name,
        value: d.value,
      })),
      label: {
        show: true,
        formatter: '{b}\n{c}',

        color: '#E8E8F0',
        fontSize: 11,
      },
      itemStyle: { borderColor: '#0A0E27', borderWidth: 2 },
      levels: [{
        colorMapping: 'value',
        color: ['#2a1a5e', '#4a2a8e', '#6C5CE7', '#00D2FF', '#4D96FF'],
        itemStyle: { borderColor: '#0A0E27', borderWidth: 2, gapWidth: 2 },
      }],
      emphasis: {
        label: { fontSize: 14, fontWeight: 'bold' },
      },
    }],
  }

  return <ReactECharts option={option} style={{ height: 300 }} />
}
