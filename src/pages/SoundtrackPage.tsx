import { useState } from 'react'
import { usePlayerStore } from '@/contexts/PlayerProvider'
import { scenePlaylists } from '@/data/soundtracks'
import type { ScenePlaylist, Soundtrack } from '@/types'
import { Play, Pause, Music, Clock, Disc3, MessageCircle } from 'lucide-react'
import { motion } from 'framer-motion'

export default function SoundtrackPage() {
  const [activeScene, setActiveScene] = useState(scenePlaylists[0])
  const { currentTrack, isPlaying, play, togglePlay } = usePlayerStore()

  const handlePlayTrack = (track: Soundtrack) => {
    if (currentTrack?.id === track.id) {
      togglePlay()
    } else {
      play(track)
    }
  }

  const displayTrack = currentTrack || activeScene.soundtracks[0]

  return (
    <div className="min-h-screen py-8 px-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">原声空间</h1>
        <p className="text-text-secondary text-sm">在电影配乐中感受画面之美</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* vinyl player */}
        <div className="lg:col-span-1">
          <div className="glass rounded-3xl p-8 text-center">
            <div className="relative flex items-center justify-center mb-6">
              <motion.div
                animate={{ rotate: isPlaying ? 360 : 0 }}
                transition={{ duration: 8, repeat: isPlaying ? Infinity : 0, ease: 'linear' }}
                className="w-52 h-52 rounded-full bg-gradient-to-br from-gray-800 via-gray-900 to-gray-950 flex items-center justify-center shadow-2xl"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center shadow-lg shadow-electric-purple/25">
                  <Disc3 className="w-8 h-8 text-white" />
                </div>
              </motion.div>
              <div className="absolute inset-0 rounded-full border border-white/[0.03]" />
              <div className="absolute inset-4 rounded-full border border-white/[0.02]" />
            </div>

            <h3 className="font-bold text-lg mb-1 truncate">{displayTrack?.title || '选择一个歌单'}</h3>
            <p className="text-sm text-text-secondary mb-6 truncate">{displayTrack?.artist} · {displayTrack?.scene}</p>

            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => handlePlayTrack(displayTrack)}
                className="w-14 h-14 rounded-full bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center shadow-lg shadow-electric-purple/25 hover:scale-110 transition-transform"
              >
                {isPlaying && currentTrack?.id === displayTrack?.id ? (
                  <Pause className="w-6 h-6 text-white" />
                ) : (
                  <Play className="w-6 h-6 text-white ml-1" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* scene tags and playlist */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex gap-3 overflow-x-auto pb-2">
            {scenePlaylists.map((sp) => (
              <button
                key={sp.id}
                onClick={() => setActiveScene(sp)}
                className="px-5 py-2.5 rounded-full text-sm whitespace-nowrap transition-all duration-300 border flex-shrink-0"
                style={{
                  borderColor: activeScene.id === sp.id ? sp.accentColor : 'rgba(255,255,255,0.1)',
                  color: activeScene.id === sp.id ? sp.accentColor : '#8892B0',
                  backgroundColor: activeScene.id === sp.id ? `${sp.accentColor}15` : 'transparent',
                  boxShadow: activeScene.id === sp.id ? `0 0 12px ${sp.accentColor}30` : 'none',
                }}
              >
                {sp.label}
              </button>
            ))}
          </div>

          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between">
              <span className="text-xs text-text-secondary flex items-center gap-2">
                <Music className="w-3.5 h-3.5" />
                {activeScene.soundtracks.length} 首曲目
              </span>
              <span className="text-xs text-text-secondary flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                约 {Math.ceil(activeScene.soundtracks.reduce((acc, t) => acc + parseFloat(t.duration || '3:30'), 0))} 分钟
              </span>
            </div>

            <div className="divide-y divide-white/[0.02]">
              {activeScene.soundtracks.map((track, i) => {
                const isActive = currentTrack?.id === track.id
                return (
                  <button
                    key={track.id}
                    onClick={() => handlePlayTrack(track)}
                    className={`w-full flex items-center gap-4 px-5 py-3 text-left hover:bg-white/[0.02] transition-colors group ${isActive ? 'bg-electric-purple/10' : ''}`}
                  >
                    <span className="text-xs text-text-secondary w-5">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm truncate ${isActive ? 'text-electric-purple' : 'text-text-primary'} group-hover:text-electric-purple transition-colors`}>
                        {track.title}
                      </p>
                      <p className="text-xs text-text-secondary truncate">{track.artist} · {track.scene}</p>
                    </div>
                    <span className="text-xs text-text-secondary">{track.duration}</span>
                    <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center flex-shrink-0 group-hover:border-electric-purple/40 transition-colors">
                      {isActive && isPlaying ? (
                        <Pause className="w-4 h-4 text-electric-purple" />
                      ) : (
                        <Play className={`w-4 h-4 ${isActive ? 'text-electric-purple' : 'text-text-secondary'} ml-0.5`} />
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ai q&a hint */}
          <div className="glass rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-electric-purple/30 to-neon-cyan/30 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-5 h-5 text-electric-purple" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">AI配乐问答</p>
              <p className="text-xs text-text-secondary">"这首曲子出自哪部电影？" 试试问AI吧！</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
