import { useState, useEffect } from 'react'
import { usePlayerStore } from '@/contexts/PlayerProvider'
import { fetchAllScenePlaylists } from '@/services/soundtrack'
import { useProbeStore } from '@/contexts/ProbeStore'
import { useAuthStore } from '@/contexts/AuthProvider'
import type { ScenePlaylist, Soundtrack } from '@/types'
import { Play, Pause, Music, Disc3, Loader2, Headphones } from 'lucide-react'
import { motion } from 'framer-motion'

const genreToSceneTag: Record<string, string[]> = {
  '科幻': ['sci-fi'],
  '动作': ['action', 'adventure'],
  '剧情': ['emotional', 'epic'],
  '悬疑': ['mystery', 'dark'],
  '恐怖': ['dark'],
  '爱情': ['romance', 'emotional'],
  '动画': ['anime'],
  '喜剧': ['emotional'],
  '犯罪': ['mystery', 'dark'],
  '奇幻': ['sci-fi', 'adventure'],
  '冒险': ['adventure'],
}

export default function SoundtrackPage() {
  const [playlists, setPlaylists] = useState<ScenePlaylist[]>([])
  const [activeScene, setActiveScene] = useState<ScenePlaylist | null>(null)
  const [loading, setLoading] = useState(true)
  const { currentTrack, isPlaying, playPlaylist, togglePlay } = usePlayerStore()
  const preferences = useProbeStore(s => s.preferences)
  const { isLoggedIn } = useAuthStore()

  useEffect(() => {
    fetchAllScenePlaylists().then((data) => {
      const likedGenres = preferences.likedGenres
      if (likedGenres.length > 0) {
        const preferredTags = new Set<string>()
        likedGenres.forEach(g => {
          const tags = genreToSceneTag[g] || []
          tags.forEach(t => preferredTags.add(t))
        })

        const preferred = data.filter(p => preferredTags.has(p.id))
        const other = data.filter(p => !preferredTags.has(p.id))
        const sorted = [...preferred, ...other]

        setPlaylists(sorted)
        setActiveScene(sorted.length > 0 ? sorted[0] : data[0])
      } else {
        setPlaylists(data)
        setActiveScene(data[0])
      }
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-electric-purple animate-spin mx-auto mb-4" />
          <p className="text-text-secondary text-sm">正在加载电影原声...</p>
        </div>
      </div>
    )
  }

  if (!activeScene || playlists.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Music className="w-12 h-12 text-text-secondary mx-auto mb-4 opacity-30" />
          <p className="text-text-secondary">暂无原声音乐数据</p>
        </div>
      </div>
    )
  }

  const sceneTracks = activeScene.soundtracks
  const likedGenres = isLoggedIn ? preferences.likedGenres : []

  return (
    <div className="min-h-screen py-8 px-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold mb-1">原声空间</h1>
          {likedGenres.length > 0 && (
            <span className="text-xs text-neon-cyan flex items-center gap-1.5 px-3 py-1 rounded-full bg-neon-cyan/10 border border-neon-cyan/30">
              <Headphones className="w-3 h-3" />
              为你推荐 {likedGenres.slice(0, 2).join('·')}类型配乐
            </span>
          )}
        </div>
        <p className="text-text-secondary text-sm">电影原声配乐 · iTunes 音乐库</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="glass rounded-3xl p-8 text-center">
            <div className="relative flex items-center justify-center mb-6">
              <motion.div
                animate={{ rotate: isPlaying ? 360 : 0 }}
                transition={{ duration: 8, repeat: isPlaying ? Infinity : 0, ease: 'linear' }}
                className="w-52 h-52 rounded-full bg-gradient-to-br from-gray-800 via-gray-900 to-gray-950 flex items-center justify-center shadow-2xl overflow-hidden"
              >
                {(currentTrack?.coverUrl) ? (
                  <img src={currentTrack.coverUrl} alt="" className="w-full h-full object-cover rounded-full" />
                ) : sceneTracks[0]?.coverUrl ? (
                  <img src={sceneTracks[0].coverUrl} alt="" className="w-full h-full object-cover rounded-full" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center shadow-lg shadow-electric-purple/25">
                    <Disc3 className="w-8 h-8 text-white" />
                  </div>
                )}
              </motion.div>
            </div>

            <h3 className="font-bold text-lg mb-1 truncate">
              {currentTrack?.title || sceneTracks[0]?.title || '选择一首歌'}
            </h3>
            <p className="text-sm text-text-secondary mb-2 truncate">
              {currentTrack?.artist || sceneTracks[0]?.artist || '未知艺术家'}
            </p>
            {(currentTrack?.source || sceneTracks[0]?.source) && (
              <div className="w-full overflow-hidden mb-2">
                <p className="text-xs text-text-secondary/50 whitespace-nowrap animate-marquee">
                  音频来源：{currentTrack?.source || sceneTracks[0]?.source}
                </p>
              </div>
            )}
            <p className="text-xs text-text-secondary mb-6">{activeScene.label} · 共 {sceneTracks.length} 首</p>

            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => {
                  if (isPlaying && currentTrack && sceneTracks.some(t => t.id === currentTrack.id)) {
                    togglePlay()
                  } else {
                    const activeIndex = currentTrack ? sceneTracks.findIndex(t => t.id === currentTrack.id) : -1
                    playPlaylist(sceneTracks, activeIndex >= 0 ? activeIndex : 0)
                  }
                }}
                className="w-14 h-14 rounded-full bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center shadow-lg shadow-electric-purple/25 hover:scale-110 transition-transform"
              >
                {isPlaying && currentTrack && sceneTracks.some(t => t.id === currentTrack.id) ? (
                  <Pause className="w-6 h-6 text-white" />
                ) : (
                  <Play className="w-6 h-6 text-white ml-1" />
                )}
              </button>
            </div>
            <p className="text-xs text-text-secondary mt-3">🎵 点击歌单播放完整曲目</p>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="flex gap-3 overflow-x-auto pb-2">
            {playlists.map((sp, idx) => (
              <button
                key={sp.id}
                onClick={() => setActiveScene(sp)}
                className={`px-5 py-2.5 rounded-full text-sm whitespace-nowrap transition-all duration-300 border flex-shrink-0 ${
                  idx === 0 && likedGenres.length > 0 ? 'border-neon-cyan/30 bg-neon-cyan/5' : ''
                }`}
                style={{
                  borderColor: activeScene?.id === sp.id ? sp.accentColor : 'rgba(255,255,255,0.1)',
                  color: activeScene?.id === sp.id ? sp.accentColor : '#8892B0',
                  backgroundColor: activeScene?.id === sp.id ? `${sp.accentColor}15` : 'transparent',
                  boxShadow: activeScene?.id === sp.id ? `0 0 12px ${sp.accentColor}30` : 'none',
                }}
              >
                {sp.label}
                {idx === 0 && likedGenres.length > 0 && idx < playlists.length && (() => {
                  const preferredTags = new Set<string>()
                  likedGenres.forEach(g => (genreToSceneTag[g] || []).forEach(t => preferredTags.add(t)))
                  return preferredTags.has(sp.id) ? ' ★' : ''
                })()}
              </button>
            ))}
          </div>

          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between">
              <span className="text-xs text-text-secondary flex items-center gap-2">
                <Music className="w-3.5 h-3.5" />
                {sceneTracks.length} 首曲目
                {likedGenres.length > 0 && (
                  <span className="text-neon-cyan text-[10px]">基于偏好排序</span>
                )}
              </span>
              <span className="text-xs text-text-secondary">点击任意曲目播放</span>
            </div>

            <div className="divide-y divide-white/[0.02]">
              {sceneTracks.map((track, i) => {
                const isActive = currentTrack?.id === track.id
                return (
                  <button
                    key={track.id}
                    onClick={() => playPlaylist(sceneTracks, i)}
                    className={`w-full flex items-center gap-4 px-5 py-3 text-left hover:bg-white/[0.02] transition-colors group ${
                      isActive ? 'bg-electric-purple/10' : ''
                    }`}
                  >
                    <span className="text-xs text-text-secondary w-5">{i + 1}</span>
                    <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                      {track.coverUrl ? (
                        <img src={track.coverUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Music className="w-4 h-4 text-text-secondary/40" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm truncate ${isActive ? 'text-electric-purple' : 'text-text-primary'} group-hover:text-electric-purple transition-colors`}>
                        {track.title}
                      </p>
                      <p className="text-xs text-text-secondary truncate">{track.artist}</p>
                    </div>
                    <span className="text-xs text-text-secondary">{track.duration}</span>
                    <div className={`w-10 h-10 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors ${
                      isActive ? 'border-electric-purple/40' : 'border-white/10 group-hover:border-electric-purple/40'
                    }`}>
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
        </div>
      </div>
    </div>
  )
}
