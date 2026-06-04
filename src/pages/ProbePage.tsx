import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ProbeCard from '@/components/probe/ProbeCard'
import ProbeProgress from '@/components/probe/ProbeProgress'
import ProbeActions from '@/components/probe/ProbeActions'
import TasteReport from '@/components/probe/TasteReport'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { Sparkles } from 'lucide-react'

export default function ProbePage() {
  const probingCards = useTMDBStore(s => s.probingCards)
  const TOTAL_ROUNDS = Math.min(probingCards.length, 18)

  const [currentIndex, setCurrentIndex] = useState(0)
  const [likes, setLikes] = useState<string[]>([])
  const [showReport, setShowReport] = useState(false)
  const [exitedCards, setExitedCards] = useState<number[]>([])

  const isFinished = currentIndex >= TOTAL_ROUNDS
  const currentCard = probingCards[currentIndex]

  const exploitCount = probingCards.slice(0, currentIndex + 1).filter(c => c.category === 'exploit').length
  const exploreCount = currentIndex + 1 - exploitCount

  const handleSwipe = (direction: 'left' | 'right') => {
    if (isFinished) return
    setExitedCards(prev => [...prev, currentIndex])
    if (direction === 'right' && currentCard) {
      setLikes(prev => [...prev, currentCard.movie.id])
    }
    setTimeout(() => {
      setExitedCards(prev => prev.filter(i => i !== currentIndex))
      setCurrentIndex(prev => {
        const next = prev + 1
        if (next >= TOTAL_ROUNDS) {
          setTimeout(() => setShowReport(true), 500)
        }
        return next
      })
    }, 300)
  }

  if (probingCards.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-secondary text-sm">加载探测卡片中...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-lg mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-neon-cyan" />
            <h1 className="text-xl font-bold">发现你的电影品味</h1>
          </div>
          <p className="text-text-secondary text-sm">左滑跳过，右滑喜欢，让AI了解你的偏好</p>
        </motion.div>

        <div className="mb-8">
          <ProbeProgress
            current={isFinished ? TOTAL_ROUNDS : currentIndex}
            total={TOTAL_ROUNDS}
            exploitCount={exploitCount}
            exploreCount={exploreCount}
          />
        </div>

        <div className="relative min-h-[560px] flex items-center justify-center">
          <AnimatePresence mode="popLayout">
            {!isFinished && currentCard && !exitedCards.includes(currentIndex) && (
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, scale: 0.8, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.6, y: -40, transition: { duration: 0.25 } }}
                className="absolute"
              >
                <ProbeCard card={currentCard} onSwipe={handleSwipe} />
              </motion.div>
            )}
          </AnimatePresence>

          {isFinished && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold mb-2">探测完成！</h2>
              <p className="text-text-secondary mb-6">你已完成了 {TOTAL_ROUNDS} 轮探测，共喜欢了 {likes.length} 部电影</p>
              <button
                onClick={() => setShowReport(true)}
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-electric-purple to-neon-cyan text-white font-medium hover:shadow-lg hover:shadow-electric-purple/25 transition-all"
              >
                查看品味报告
              </button>
            </motion.div>
          )}
        </div>

        {!isFinished && (
          <ProbeActions
            onSkip={() => handleSwipe('left')}
            onDislike={() => handleSwipe('left')}
            onLike={() => handleSwipe('right')}
          />
        )}
      </div>

      {showReport && <TasteReport onClose={() => setShowReport(false)} />}
    </div>
  )
}
