import { useEffect, useRef } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import MiniPlayer from './MiniPlayer'
import AIFloatingButton from '@/components/ai/AIFloatingButton'
import AIChatPanel from '@/components/ai/AIChatPanel'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { usePlayerStore } from '@/contexts/PlayerProvider'

export default function Layout() {
  const loadAll = useTMDBStore(s => s.loadAll)
  const { setAudioRef, updateTime, onEnded } = usePlayerStore()
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    loadAll()
  }, [loadAll])

  useEffect(() => {
    if (audioRef.current) {
      setAudioRef(audioRef.current)
    }
  }, [setAudioRef])

  return (
    <div className="min-h-screen bg-deep-space">
      <Navbar />
      <main className="pt-16 pb-24">
        <Outlet />
      </main>
      <audio
        ref={audioRef}
        className="hidden"
        onTimeUpdate={(e) => {
          const audio = e.currentTarget
          updateTime(audio.currentTime, audio.duration || 0)
        }}
        onEnded={onEnded}
        onLoadedMetadata={(e) => {
          const audio = e.currentTarget
          updateTime(0, audio.duration || 0)
        }}
      />
      <MiniPlayer />
      <AIFloatingButton />
      <AIChatPanel />
    </div>
  )
}
