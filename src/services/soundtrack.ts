import type { Soundtrack, ScenePlaylist } from '@/types'

const ITUNES_BASE = 'https://itunes.apple.com/search'

async function searchItunes(term: string, limit = 10): Promise<Soundtrack[]> {
  try {
    const url = new URL(ITUNES_BASE)
    url.searchParams.set('term', term)
    url.searchParams.set('media', 'music')
    url.searchParams.set('entity', 'song')
    url.searchParams.set('limit', String(limit))
    const res = await fetch(url.toString())
    if (!res.ok) return []
    const data = await res.json()
    return (data.results || []).map((track: {
      trackId: number; trackName: string; artistName: string;
      previewUrl?: string; artworkUrl100?: string; trackTimeMillis?: number
    }) => ({
      id: `itunes_${track.trackId}`,
      title: track.trackName || '未知曲目',
      artist: track.artistName || '未知艺术家',
      movieId: '',
      scene: term,
      duration: track.trackTimeMillis ? `${Math.floor(track.trackTimeMillis / 60000)}:${String(Math.floor((track.trackTimeMillis % 60000) / 1000)).padStart(2, '0')}` : '3:30',
      coverUrl: track.artworkUrl100 || '',
      previewUrl: track.previewUrl || '',
    }))
  } catch {
    return []
  }
}

const movieSoundtrackQueries = [
  { id: 'sci-fi', label: '科幻史诗', query: 'Interstellar Hans Zimmer soundtrack', accentColor: '#00D2FF' },
  { id: 'epic', label: '史诗经典', query: 'Gladiator Hans Zimmer soundtrack epic', accentColor: '#6C5CE7' },
  { id: 'emotional', label: '温情治愈', query: 'Forrest Gump film score emotional', accentColor: '#FF6B6B' },
  { id: 'dark', label: '暗夜氛围', query: 'Dark Knight Joker film score', accentColor: '#8892B0' },
  { id: 'anime', label: '动画之声', query: 'Spirited Away Joe Hisaishi soundtrack', accentColor: '#6BCB77' },
  { id: 'classic', label: '影史经典', query: 'The Godfather film score classic', accentColor: '#FFD93D' },
]

const fallbackScenePlaylists: ScenePlaylist[] = [
  {
    id: 'fallback',
    scene: 'fallback',
    label: '电影配乐精选',
    accentColor: '#6C5CE7',
    soundtracks: [
      { id: 'f1', title: 'Time', artist: 'Hans Zimmer', movieId: '1', scene: 'Interstellar', duration: '4:35', coverUrl: '' },
      { id: 'f2', title: 'Cornfield Chase', artist: 'Hans Zimmer', movieId: '1', scene: 'Interstellar', duration: '2:06', coverUrl: '' },
      { id: 'f3', title: 'Dream Is Collapsing', artist: 'Hans Zimmer', movieId: '2', scene: 'Inception', duration: '2:28', coverUrl: '' },
      { id: 'f4', title: 'Playing Love', artist: 'Ennio Morricone', movieId: '3', scene: '1900', duration: '4:30', coverUrl: '' },
      { id: 'f5', title: 'Feather Theme', artist: 'Alan Silvestri', movieId: '4', scene: 'Forrest Gump', duration: '2:33', coverUrl: '' },
      { id: 'f6', title: 'The Rain', artist: 'Joe Hisaishi', movieId: '5', scene: 'Spirited Away', duration: '3:52', coverUrl: '' },
    ],
  },
]

export async function fetchAllScenePlaylists(): Promise<ScenePlaylist[]> {
  try {
    const results = await Promise.all(
      movieSoundtrackQueries.map(async (q) => {
        const tracks = await searchItunes(q.query, 6)
        if (tracks.length === 0) return null
        return {
          id: q.id,
          scene: q.id,
          label: q.label,
          accentColor: q.accentColor,
          soundtracks: tracks,
        }
      })
    )
    const valid = results.filter(Boolean) as ScenePlaylist[]
    return valid.length > 0 ? valid : fallbackScenePlaylists
  } catch {
    return fallbackScenePlaylists
  }
}

export { movieSoundtrackQueries }
