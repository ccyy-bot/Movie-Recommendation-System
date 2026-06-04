import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ProbeCard from '@/components/probe/ProbeCard'
import ProbeProgress from '@/components/probe/ProbeProgress'
import ProbeActions from '@/components/probe/ProbeActions'
import TasteReport from '@/components/probe/TasteReport'
import MovieCard from '@/components/home/MovieCard'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { useProbeStore } from '@/contexts/ProbeStore'
import { Link } from 'react-router-dom'
import type { Recommendation, ProbingCard } from '@/types'
import { Sparkles, Loader2, ArrowRight } from 'lucide-react'

export default function ProbePage() {
  const allProbingCards = useTMDBStore(s => s.probingCards)
  const loadAll = useTMDBStore(s => s.loadAll)
  const getProbeRecommendations = useTMDBStore(s => s.getProbeRecommendations)
  const { probeResults, showResults, preferences, setResults, setShowResults, loadSaved, trackLike, trackDislike, resetPreferences } = useProbeStore()

  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    const hasSaved = loadSaved()
    setInitialized(true)
  }, [loadSaved])

  const sortedCards = (() => {
    const filtered = preferences.dislikedIds.length > 0
      ? allProbingCards.filter(c => !preferences.dislikedIds.includes(c.movie.id))
      : allProbingCards

    if (filtered.length < 10) return allProbingCards.slice(0, 20)

    if (preferences.likedGenres.length === 0) return filtered
    const scored = filtered.map((card) => {
      const matchCount = card.movie.genres.filter(g => preferences.likedGenres.includes(g)).length
      return { card, score: matchCount }
    })
    scored.sort((a, b) => b.score - a.score)
    return scored.map(s => s.card)
  })()

  const probingCards = sortedCards.length > 0 ? sortedCards : allProbingCards
  const TOTAL_ROUNDS = Math.min(probingCards.length, 18)

  const [currentIndex, setCurrentIndex] = useState(0)
  const [likes, setLikes] = useState<string[]>([])
  const [showReport, setShowReport] = useState(false)
  const [showRecommendations, setShowRecommendations] = useState(false)
  const [probeRecs, setProbeRecs] = useState<Recommendation[]>([])
  const [loadingRecs, setLoadingRecs] = useState(false)
  const [exitedCards, setExitedCards] = useState<number[]>([])
  const [resetKey, setResetKey] = useState(0)

  const isFinished = currentIndex >= TOTAL_ROUNDS
  const currentCard = probingCards[currentIndex]

  const exploitCount = probingCards.slice(0, currentIndex + 1).filter(c => c.category === 'exploit').length
  const exploreCount = currentIndex + 1 - exploitCount

  const handleSwipe = (direction: 'left' | 'right') => {
    if (isFinished) return
    setExitedCards(prev => [...prev, currentIndex])
    if (direction === 'right' && currentCard) {
      setLikes(prev => [...prev, currentCard.movie.id])
      trackLike(currentCard.movie.id, currentCard.movie.genres, currentCard.movie.rating)
    } else if (currentCard) {
      trackDislike(currentCard.movie.id)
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

  const handleStartRecommend = async () => {
    setShowReport(false)
    setLoadingRecs(true)
    const recs = await getProbeRecommendations(likes)
    setProbeRecs(recs)
    setResults(recs)
    setLoadingRecs(false)
    setShowRecommendations(true)
  }

  const handleReset = async () => {
    setShowRecommendations(false)
    setCurrentIndex(0)
    setLikes([])
    setExitedCards([])
    resetPreferences()
    setShowResults(false)
    useProbeStore.getState().clear()
    setResetKey(k => k + 1)
    await loadAll()
  }

  const effectiveShowRecommendations = showRecommendations || showResults

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-electric-purple animate-spin" />
      </div>
    )
  }

  if (effectiveShowRecommendations && (probeRecs.length > 0 || probeResults.length > 0)) {
    const recs = probeRecs.length > 0 ? probeRecs : probeResults
    return (
      <div className="min-h-screen py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
            <h1 className="text-2xl font-bold mb-2 text-gradient">你的专属推荐</h1>
            <p className="text-text-secondary text-sm">基于你的品味偏好，为你精选了以下电影</p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-4">
            {recs.map((rec, i) => (
              <MovieCard key={rec.movie.id} movie={rec.movie} recommendation={{ reason: rec.reason, reasonType: rec.reasonType }} index={i} />
            ))}
          </div>

          <div className="text-center mt-8 pb-8 flex items-center justify-center gap-4">
            <Link to="/community" className="px-6 py-2.5 rounded-xl bg-electric-purple text-sm font-medium hover:bg-electric-purple/80 transition-colors flex items-center gap-2">
              去社区看看 <ArrowRight className="w-4 h-4" />
            </Link>
            <button onClick={handleReset} className="px-6 py-2.5 rounded-xl border border-white/10 text-sm text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all">
              重新探测
            </button>
          </div>
        </div>
      </div>
    )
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
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-neon-cyan" />
            <h1 className="text-xl font-bold">发现你的电影品味</h1>
          </div>
          <p className="text-text-secondary text-sm">左滑跳过，右滑喜欢，让AI了解你的偏好</p>
        </motion.div>

        <div className="mb-8">
          <ProbeProgress current={isFinished ? TOTAL_ROUNDS : currentIndex} total={TOTAL_ROUNDS} exploitCount={exploitCount} exploreCount={exploreCount} />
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
                <ProbeCard card={currentCard} roundNumber={currentIndex + 1} totalRounds={TOTAL_ROUNDS} onSwipe={handleSwipe} />
              </motion.div>
            )}
          </AnimatePresence>

          {isFinished && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold mb-2">探测完成！</h2>
              <p className="text-text-secondary mb-6">你已完成了 {TOTAL_ROUNDS} 轮探测，共喜欢了 {likes.length} 部电影</p>
              <button onClick={() => setShowReport(true)} className="px-8 py-3 rounded-xl bg-gradient-to-r from-electric-purple to-neon-cyan text-white font-medium hover:shadow-lg hover:shadow-electric-purple/25 transition-all">
                查看品味报告
              </button>
            </motion.div>
          )}
        </div>

        {!isFinished && (
          <ProbeActions onSkip={() => handleSwipe('left')} onDislike={() => handleSwipe('left')} onLike={() => handleSwipe('right')} />
        )}
      </div>

      {showReport && <TasteReport onClose={() => setShowReport(false)} onRecommend={handleStartRecommend} />}
    </div>
  )
}
