import { useNavigate } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { useTypewriter } from '@/hooks/useTypewriter'
import { motion } from 'framer-motion'
import { Sparkles, ArrowDown } from 'lucide-react'

const taglines = [
  '既懂电影，更懂你',
  'AI驱动的下一代电影推荐',
  '发现你的下一部最爱',
  '不只是推荐，更是一场电影之旅',
]

const TMDB_GENRE_IDS: Record<string, number> = {
  '动作': 28,
  '科幻': 878,
  '悬疑': 9648,
  '爱情': 10749,
}

const quickGenres = ['动作', '科幻', '悬疑', '爱情', '随便推荐']

export default function HeroSection() {
  const displayText = useTypewriter(taglines, 60, 40, 2500)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const navigate = useNavigate()

  const handleGenreClick = (genre: string) => {
    if (genre === '随便推荐') {
      const keys = Object.keys(TMDB_GENRE_IDS)
      const random = keys[Math.floor(Math.random() * keys.length)]
      navigate(`/genre?name=${encodeURIComponent(random)}&id=${TMDB_GENRE_IDS[random]}`)
    } else {
      navigate(`/genre?name=${encodeURIComponent(genre)}&id=${TMDB_GENRE_IDS[genre]}`)
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    const particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number }[] = []
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
      })
    }

    let animId: number
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(108, 92, 231, ${p.opacity})`
        ctx.fill()
      })
      animId = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(animId)
  }, [])

  return (
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 gradient-bg" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-electric-purple/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-neon-cyan/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center px-6 max-w-2xl"
      >
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-electric-purple" />
          <span className="text-xs uppercase tracking-[0.2em] text-electric-purple border border-electric-purple/30 rounded-full px-3 py-1">
            AI-POWERED
          </span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-3 h-16 flex items-center justify-center">
          <span className="text-gradient">{displayText}</span>
          <span className="ml-0.5 w-0.5 h-8 bg-electric-purple animate-pulse" />
        </h1>
        <p className="text-text-secondary mb-8 max-w-md mx-auto">
          将个性化推荐引擎、深度数据分析与AI智能问答深度融合，构建下一代智能电影推荐平台
        </p>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {quickGenres.map((genre, i) => (
            <motion.button
              key={genre}
              onClick={() => handleGenreClick(genre)}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className={`px-5 py-2 rounded-full text-sm font-medium border transition-all duration-300 cursor-pointer ${
                genre === '随便推荐'
                  ? 'bg-gradient-to-r from-electric-purple to-neon-cyan border-transparent text-white hover:shadow-lg hover:shadow-electric-purple/25'
                  : 'border-electric-purple/30 text-electric-purple hover:bg-electric-purple/10 hover:border-electric-purple/60'
              }`}
            >
              {genre}
            </motion.button>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="animate-bounce"
        >
          <ArrowDown className="w-5 h-5 text-text-secondary mx-auto" />
        </motion.div>
      </motion.div>
    </section>
  )
}
