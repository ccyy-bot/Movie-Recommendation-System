import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import MovieCard from '@/components/home/MovieCard'
import type { Movie } from '@/types'
import { Loader2, Film } from 'lucide-react'

export default function GenrePage() {
  const [searchParams] = useSearchParams()
  const genreName = searchParams.get('name') || '电影'
  const genreId = parseInt(searchParams.get('id') || '0')
  const isTMDB = useTMDBStore(s => s.isTMDB)
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    const loadMovies = async () => {
      if (isTMDB && genreId > 0) {
        try {
          const TMDB_BASE = 'https://api.themoviedb.org/3'
          const apiKey = (import.meta as { env: { VITE_TMDB_API_KEY: string } }).env.VITE_TMDB_API_KEY
          const url = new URL(`${TMDB_BASE}/discover/movie`)
          url.searchParams.set('api_key', apiKey)
          url.searchParams.set('language', 'zh-CN')
          url.searchParams.set('with_genres', String(genreId))
          url.searchParams.set('sort_by', 'vote_average.desc')
          url.searchParams.set('vote_count.gte', '100')
          url.searchParams.set('page', '1')
          const res = await fetch(url.toString())
          if (res.ok) {
            const data = await res.json()
            const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500'
            const GENRE_MAP: Record<number, string> = {
              28: '动作', 12: '冒险', 16: '动画', 35: '喜剧', 80: '犯罪',
              99: '纪录', 18: '剧情', 10751: '家庭', 14: '奇幻', 36: '历史',
              27: '恐怖', 10402: '音乐', 9648: '悬疑', 10749: '爱情',
              878: '科幻', 10770: '电视电影', 53: '惊悚', 10752: '战争', 37: '西部',
            }
            const mapped: Movie[] = data.results.map((m: { id: number; title: string; original_title: string; poster_path: string | null; vote_average: number; release_date: string; overview: string; genre_ids: number[]; popularity: number }) => ({
              id: String(m.id),
              title: m.title || m.original_title,
              titleEn: m.original_title,
              year: m.release_date ? parseInt(m.release_date.split('-')[0]) : 0,
              poster: m.poster_path ? `${IMAGE_BASE}${m.poster_path}` : '',
              rating: Math.round(m.vote_average * 10) / 10,
              duration: 0,
              genres: (m.genre_ids || []).map((id: number) => GENRE_MAP[id] || '未知').filter(Boolean),
              director: '未知',
              cast: [],
              synopsis: m.overview || '暂无简介',
              tags: (m.genre_ids || []).slice(0, 4).map((id: number) => GENRE_MAP[id] || '').filter(Boolean),
              popularity: Math.round(m.popularity),
            }))
            if (!cancelled) setMovies(mapped)
          }
        } catch { /* fallback */ }
      } else {
        const allMovies = useTMDBStore.getState().allMovies
        if (allMovies.length > 0) {
          const filtered = allMovies.filter(m => m.genres.includes(genreName))
          if (!cancelled) setMovies(filtered.length > 0 ? filtered : allMovies.slice(0, 12))
        }
      }
      if (!cancelled) setLoading(false)
    }

    loadMovies()
    return () => { cancelled = true }
  }, [genreId, genreName, isTMDB])

  const allGenres = [
    { name: '动作', id: 28 }, { name: '科幻', id: 878 },
    { name: '悬疑', id: 9648 }, { name: '爱情', id: 10749 },
    { name: '喜剧', id: 35 }, { name: '恐怖', id: 27 },
    { name: '动画', id: 16 }, { name: '犯罪', id: 80 },
  ]

  return (
    <div className="min-h-screen py-8 px-6 max-w-7xl mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Film className="w-6 h-6 text-electric-purple" />
          {genreName} 电影
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          {genreName}类型的高分精选，共 {movies.length} 部
        </p>
      </div>

      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5 overflow-x-auto">
        <a href="/" className="flex-shrink-0 px-4 py-2 rounded-full text-xs border border-white/10 text-text-secondary hover:text-text-primary hover:border-white/20 transition-colors">
          ← 返回首页
        </a>
        {allGenres.map((g) => {
          const isCurrent = g.name === genreName
          return (
            <a
              key={g.name}
              href={isCurrent ? undefined : `/genre?name=${g.name}&id=${g.id}`}
              onClick={isCurrent ? (e) => e.preventDefault() : undefined}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-xs border transition-all ${
                isCurrent
                  ? 'bg-electric-purple border-electric-purple text-white font-bold cursor-default'
                  : 'border-electric-purple/20 text-electric-purple hover:bg-electric-purple/10 hover:border-electric-purple/40'
              }`}
            >
              {g.name}
            </a>
          )
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-electric-purple animate-spin" />
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-20">
          <Film className="w-12 h-12 text-text-secondary mx-auto mb-4 opacity-30" />
          <p className="text-text-secondary">暂无该类型的电影数据</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {movies.map((movie, i) => (
            <MovieCard key={movie.id} movie={movie} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
