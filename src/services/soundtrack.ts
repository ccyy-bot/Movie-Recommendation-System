import type { Soundtrack, ScenePlaylist } from '@/types'

const ITUNES_BASE = 'https://itunes.apple.com/search'

// 电影原声搜索查询配置
const movieSoundtrackQueries = [
  { id: 'sci-fi',    label: '科幻史诗',   queries: ['Interstellar Hans Zimmer', 'Inception Hans Zimmer score', 'Blade Runner Vangelis soundtrack'] },
  { id: 'epic',      label: '史诗经典',   queries: ['Gladiator Hans Zimmer', 'The Godfather score', 'Lord of the Rings Howard Shore'] },
  { id: 'emotional', label: '温情治愈',   queries: ['Forrest Gump Alan Silvestri', 'Amelie Yann Tiersen', 'La La Land Justin Hurwitz'] },
  { id: 'dark',      label: '暗夜氛围',   queries: ['Dark Knight Hans Zimmer', 'Joker Hildur Gudnadottir', 'Requiem for a Dream Clint Mansell'] },
  { id: 'anime',     label: '动画之声',   queries: ['Spirited Away Joe Hisaishi', 'Howl Moving Castle Hisaishi', 'Princess Mononoke Hisaishi'] },
  { id: 'action',    label: '动作燃曲',   queries: ['Mission Impossible Lalo Schifrin', 'Mad Max Fury Road Junkie XL', 'John Wick soundtrack'] },
  { id: 'classic',   label: '影史金曲',   queries: ['Cinema Paradiso Morricone', 'Schindler List John Williams', 'Star Wars John Williams main theme'] },
  { id: 'romance',   label: '浪漫旋律',   queries: ['Titanic James Horner', 'Notting Hill soundtrack', 'Pride and Prejudice Dario Marianelli'] },
  { id: 'mystery',   label: '悬疑之声',   queries: ['Sherlock Holmes Hans Zimmer', 'Gone Girl Trent Reznor', 'The Girl with Dragon Tattoo soundtrack'] },
  { id: 'adventure', label: '冒险旅程',   queries: ['Pirates Caribbean Hans Zimmer', 'Indiana Jones John Williams', 'Jurassic Park John Williams theme'] },
]

const accentColors = ['#00D2FF', '#6C5CE7', '#FF6B6B', '#8892B0', '#6BCB77', '#FFD93D', '#F39C12', '#E85D75', '#4D96FF', '#845EC2']

// 本地兜底数据
const fallbackSoundtracks: Soundtrack[] = [
  { id: 'f1',  title: 'Time',                   artist: 'Hans Zimmer',       movieId: '', scene: '星际穿越',     duration: '4:35', coverUrl: '', source: 'Interstellar (Original Motion Picture Soundtrack)' },
  { id: 'f2',  title: 'Cornfield Chase',         artist: 'Hans Zimmer',       movieId: '', scene: '星际穿越',     duration: '2:06', coverUrl: '', source: 'Interstellar (Original Motion Picture Soundtrack)' },
  { id: 'f3',  title: 'No Time for Caution',     artist: 'Hans Zimmer',       movieId: '', scene: '星际穿越',     duration: '4:06', coverUrl: '', source: 'Interstellar (Original Motion Picture Soundtrack)' },
  { id: 'f4',  title: 'Dream Is Collapsing',     artist: 'Hans Zimmer',       movieId: '', scene: '盗梦空间',     duration: '2:28', coverUrl: '', source: 'Inception (Music from the Motion Picture)' },
  { id: 'f5',  title: 'Playing Love',            artist: 'Ennio Morricone',   movieId: '', scene: '海上钢琴师',   duration: '4:30', coverUrl: '', source: 'The Legend of 1900 (Original Soundtrack)' },
  { id: 'f6',  title: 'Feather Theme',           artist: 'Alan Silvestri',    movieId: '', scene: '阿甘正传',     duration: '2:33', coverUrl: '', source: 'Forrest Gump (Original Motion Picture Score)' },
  { id: 'f7',  title: 'Now We Are Free',         artist: 'Hans Zimmer',       movieId: '', scene: '角斗士',       duration: '4:14', coverUrl: '', source: 'Gladiator (Music from the Motion Picture)' },
  { id: 'f8',  title: 'Comptine',                artist: 'Yann Tiersen',      movieId: '', scene: '天使爱美丽',   duration: '2:22', coverUrl: '', source: 'Amelie (Original Motion Picture Soundtrack)' },
  { id: 'f9',  title: 'Merry-Go-Round of Life',  artist: 'Joe Hisaishi',      movieId: '', scene: '哈尔的移动城堡', duration: '5:04', coverUrl: '', source: "Howl's Moving Castle (Original Soundtrack)" },
  { id: 'f10', title: 'My Heart Will Go On',     artist: 'Celine Dion',       movieId: '', scene: '泰坦尼克号',   duration: '4:40', coverUrl: '', source: 'Titanic (Music from the Motion Picture)' },
  { id: 'f11', title: "He's a Pirate",           artist: 'Klaus Badelt',      movieId: '', scene: '加勒比海盗',   duration: '1:32', coverUrl: '', source: 'Pirates of the Caribbean (Original Soundtrack)' },
  { id: 'f12', title: 'The Imperial March',      artist: 'John Williams',     movieId: '', scene: '星球大战',     duration: '3:03', coverUrl: '', source: 'Star Wars (Original Motion Picture Soundtrack)' },
]

async function searchItunes(term: string, limit = 12): Promise<Soundtrack[]> {
  try {
    const url = new URL(ITUNES_BASE)
    url.searchParams.set('term', term)
    url.searchParams.set('media', 'music')
    url.searchParams.set('entity', 'song')
    url.searchParams.set('limit', String(limit))
    const res = await fetch(url.toString())
    if (!res.ok) return []
    const data = await res.json()
    return (data.results || []).map((track: any) => ({
      id: `itunes_${track.trackId}`,
      title: track.trackName || '未知曲目',
      artist: track.artistName || '未知艺术家',
      movieId: '',
      scene: term,
      source: track.collectionName || '',
      duration: track.trackTimeMillis
        ? `${Math.floor(track.trackTimeMillis / 60000)}:${String(Math.floor((track.trackTimeMillis % 60000) / 1000)).padStart(2, '0')}`
        : '3:30',
      coverUrl: track.artworkUrl100 || '',
      previewUrl: track.previewUrl || '',
    }))
  } catch {
    return []
  }
}

function buildFallback(): ScenePlaylist[] {
  return [{
    id: 'fallback',
    scene: 'fallback',
    label: '电影配乐精选',
    accentColor: '#6C5CE7',
    soundtracks: fallbackSoundtracks,
  }]
}

export async function fetchAllScenePlaylists(): Promise<ScenePlaylist[]> {
  try {
    const results = await Promise.all(
      movieSoundtrackQueries.map(async (q, idx) => {
        const multiResults = await Promise.all(
          q.queries.map(query => searchItunes(query, 6))
        )
        const allTracks = multiResults.flat().filter(
          (t, i, arr) => arr.findIndex(x => x.id === t.id) === i
        )
        if (allTracks.length === 0) return null
        return {
          id: q.id,
          scene: q.id,
          label: q.label,
          accentColor: accentColors[idx % accentColors.length],
          soundtracks: allTracks.slice(0, 12),
        }
      })
    )
    const valid = results.filter(Boolean) as ScenePlaylist[]
    if (valid.length > 0) return valid
    return buildFallback()
  } catch {
    return buildFallback()
  }
}

// 按电影名搜索原声
export async function searchMovieSoundtrack(movieTitle: string): Promise<Soundtrack[]> {
  try {
    const results = await Promise.all([
      searchItunes(`${movieTitle} soundtrack`),
      searchItunes(`${movieTitle} score`),
      searchItunes(`${movieTitle} theme`),
    ])
    const allTracks = results.flat().filter(
      (t, i, arr) => arr.findIndex(x => x.id === t.id) === i
    )
    return allTracks.slice(0, 9)
  } catch {
    return []
  }
}