import ReactECharts from 'echarts-for-react'

const genres = [
  { name: '动作', value: 3200 }, { name: '剧情', value: 4100 },
  { name: '喜剧', value: 2800 }, { name: '科幻', value: 1800 },
  { name: '悬疑', value: 2100 }, { name: '动画', value: 1500 },
  { name: '爱情', value: 2400 }, { name: '恐怖', value: 1200 },
]

export default function GenreBubble() {
  const option = {
    backgroundColor: 'transparent',
    grid: { top: 10, right: 10, bottom: 10, left: 10 },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(20,24,50,0.9)',
      borderColor: 'rgba(108,92,231,0.3)',
      textStyle: { color: '#E8E8F0', fontSize: 12 },
    },
    series: [
      {
        type: 'scatter',
        data: genres.map((g) => {
          const x = Math.max(100, g.value / 12 + Math.random() * 60)
          const y = Math.max(100, g.value / 12 + Math.random() * 60)
          return {
            value: [x, y, g.value],
            name: g.name,
          }
        }),
        symbolSize: (val: number[]) => val[2] / 20,
        itemStyle: {
          shadowBlur: 15,
          shadowColor: 'rgba(108, 92, 231, 0.3)',
          color: (params: { dataIndex: number }) => {
            const colors = ['#6C5CE7', '#00D2FF', '#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#E85D75', '#845EC2']
            return colors[params.dataIndex % colors.length]
          },
          opacity: 0.75,
        },
        label: {
          show: true,
          formatter: '{b}',
          color: '#E8E8F0',
          fontSize: 11,
        },
        emphasis: {
          scale: 1.3,
          label: { fontSize: 13, fontWeight: 'bold' },
        },
      },
    ],
    xAxis: { show: false },
    yAxis: { show: false },
  }
  return <ReactECharts option={option} style={{ height: 240 }} />
}
