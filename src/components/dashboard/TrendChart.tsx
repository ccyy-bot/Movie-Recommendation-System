import ReactECharts from 'echarts-for-react'

export default function TrendChart() {
  const option = {
    backgroundColor: 'transparent',
    grid: { top: 10, right: 10, bottom: 30, left: 40 },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
      axisLabel: { color: '#8892B0', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } },
      axisLabel: { color: '#8892B0', fontSize: 10 },
    },
    series: [
      {
        data: [65, 72, 78, 74, 68, 82, 88, 92, 85, 90, 95, 100],
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#00D2FF', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0,210,255,0.25)' },
              { offset: 1, color: 'rgba(0,210,255,0.01)' },
            ],
          },
        },
      },
    ],
  }
  return <ReactECharts option={option} style={{ height: 240 }} />
}
