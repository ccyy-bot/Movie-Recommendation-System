import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import MiniPlayer from './MiniPlayer'
import AIFloatingButton from '@/components/ai/AIFloatingButton'
import AIChatPanel from '@/components/ai/AIChatPanel'
import { useTMDBStore } from '@/contexts/TMDBProvider'

export default function Layout() {
  const loadAll = useTMDBStore(s => s.loadAll)

  useEffect(() => {
    loadAll()
  }, [loadAll])

  return (
    <div className="min-h-screen bg-deep-space">
      <Navbar />
      <main className="pt-16 pb-20">
        <Outlet />
      </main>
      <MiniPlayer />
      <AIFloatingButton />
      <AIChatPanel />
    </div>
  )
}
