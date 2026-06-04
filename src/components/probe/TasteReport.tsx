import { motion } from 'framer-motion'
import { Share2, Download, Sparkles } from 'lucide-react'
import ReactECharts from 'echarts-for-react'

interface TasteReportProps {
  onClose: () => void
  onRecommend: () => void
}

export default function TasteReport({ onClose, onRecommend }: TasteReportProps) {
  const radarOption = {
    backgroundColor: 'transparent',
    radar: {
      center: ['50%', '55%'],
      radius: '65%',
      indicator: [
        { name: '动作', max: 100 }, { name: '科幻', max: 100 },
        { name: '悬疑', max: 100 }, { name: '剧情', max: 100 },
        { name: '喜剧', max: 100 }, { name: '动画', max: 100 },
      ],
      axisName: { color: '#8892B0', fontSize: 12 },
      splitArea: { areaStyle: { color: ['rgba(108,92,231,0.05)', 'rgba(108,92,231,0.02)'] } },
      splitLine: { lineStyle: { color: 'rgba(108,92,231,0.15)' } },
      axisLine: { lineStyle: { color: 'rgba(108,92,231,0.2)' } },
    },
    series: [{
      type: 'radar',
      data: [{ value: [65, 88, 72, 55, 40, 30], name: '你的品味', areaStyle: { color: 'rgba(108,92,231,0.2)' } }],
      lineStyle: { color: '#6C5CE7', width: 2 },
      itemStyle: { color: '#6C5CE7' },
      symbol: 'circle', symbolSize: 6,
    }],
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', duration: 0.6 }}
        className="relative card-bg border border-electric-purple/20 rounded-2xl max-w-md w-full p-6 shadow-2xl text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-6xl mb-3">🎬</div>
        <h2 className="text-2xl font-bold mb-2 text-gradient">你的电影DNA</h2>
        <p className="text-text-secondary text-sm mb-5">探测完成！以下是你的品味偏好分析</p>

        <div className="bg-white/[0.02] rounded-xl border border-white/5 p-2 mb-4">
          <ReactECharts option={radarOption} style={{ height: 260 }} />
        </div>

        <div className="space-y-3">
          <button
            onClick={() => { onClose(); onRecommend() }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-electric-purple to-neon-cyan text-white font-medium hover:shadow-lg hover:shadow-electric-purple/25 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            开始推荐
          </button>
          <div className="flex gap-3">
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-sm hover:bg-white/5 transition-colors">
              <Share2 className="w-4 h-4" />
              分享
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-sm hover:bg-white/5 transition-colors">
              <Download className="w-4 h-4" />
              保存
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
