import type { Movie, Recommendation } from '@/types'

const TMDB_BASE = 'https://api.themoviedb.org/3'
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500'

function getApiKey(): string {
  return import.meta.env.VITE_TMDB_API_KEY || ''
}

function hasApiKey(): boolean {
  return getApiKey().length > 0
}

async function fetchTMDB<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  if (!hasApiKey()) {
    throw new Error('TMDB_API_KEY_NOT_SET')
  }
  const url = new URL(`${TMDB_BASE}${path}`)
  url.searchParams.set('api_key', getApiKey())
  url.searchParams.set('language', 'zh-CN')
  Object.entries(params).forEach(([k, v]) => {
    if (v) url.searchParams.set(k, v)
  })
  const res = await fetch(url.toString())
  if (!res.ok) {
    throw new Error(`TMDB error: ${res.status}`)
  }
  return res.json()
}

interface TMDBMovie {
  id: number
  title: string
  original_title: string
  poster_path: string | null
  backdrop_path: string | null
  overview: string
  vote_average: number
  release_date: string
  genre_ids?: number[]
  genres?: { id: number; name: string }[]
  runtime?: number
  popularity: number
  credits?: {
    cast: { name: string; order: number }[]
    crew: { name: string; job: string }[]
  }
}

interface TMDBPage<T> {
  page: number
  results: T[]
  total_pages: number
  total_results: number
}

const GENRE_MAP: Record<number, string> = {
  28: '动作', 12: '冒险', 16: '动画', 35: '喜剧', 80: '犯罪',
  99: '纪录', 18: '剧情', 10751: '家庭', 14: '奇幻', 36: '历史',
  27: '恐怖', 10402: '音乐', 9648: '悬疑', 10749: '爱情',
  878: '科幻', 10770: '电视电影', 53: '惊悚', 10752: '战争', 37: '西部',
}

function getGenreNames(genreIds?: number[], genres?: { id: number; name: string }[]): string[] {
  if (genres && genres.length > 0) {
    return genres.map(g => g.name)
  }
  if (genreIds && genreIds.length > 0) {
    return genreIds.map(id => GENRE_MAP[id] || '未知').filter(Boolean)
  }
  return ['未知']
}

function mapMovieToApp(tmdbMovie: TMDBMovie): Movie {
  return {
    id: String(tmdbMovie.id),
    title: tmdbMovie.title || tmdbMovie.original_title,
    titleEn: tmdbMovie.original_title,
    year: tmdbMovie.release_date ? parseInt(tmdbMovie.release_date.split('-')[0]) : 0,
    poster: tmdbMovie.poster_path ? `${IMAGE_BASE}${tmdbMovie.poster_path}` : '',
    rating: Math.round(tmdbMovie.vote_average * 10) / 10,
    duration: tmdbMovie.runtime || 0,
    genres: getGenreNames(tmdbMovie.genre_ids, tmdbMovie.genres),
    director: tmdbMovie.credits?.crew?.find(c => c.job === 'Director')?.name || '未知',
    cast: tmdbMovie.credits?.cast?.slice(0, 5).map(c => c.name) || [],
    synopsis: tmdbMovie.overview || '暂无简介',
    tags: getGenreNames(tmdbMovie.genre_ids, tmdbMovie.genres).slice(0, 4),
    popularity: Math.round(tmdbMovie.popularity),
  }
}

function mapToRecommendation(movie: Movie, index: number): Recommendation {
  const reasonTypes: Recommendation['reasonType'][] = ['tag_match', 'collaborative', 'social', 'trending']
  const reasons = [
    `${movie.genres.slice(0, 2).join('')}题材佳作，评分 ${movie.rating}`,
    `与你的观影记录有 ${70 + Math.floor(Math.random() * 20)}% 相似度`,
    `${Math.floor(Math.random() * 300) + 100} 位影迷正在热推`,
    `本周热映，${movie.genres[0] || '热门'}类当前排名前${Math.floor(Math.random() * 20) + 5}`,
  ]
  return {
    movie,
    reason: reasons[index % reasons.length],
    reasonType: reasonTypes[index % reasonTypes.length],
    score: Math.round((movie.rating / 10) * 100) / 100,
  }
}

/* 公开 API */

export async function fetchPopularMovies(page = 1): Promise<Movie[]> {
  const data = await fetchTMDB<TMDBPage<TMDBMovie>>('/movie/popular', { page: String(page) })
  return data.results.map(mapMovieToApp)
}

export async function fetchNowPlaying(page = 1): Promise<Movie[]> {
  const data = await fetchTMDB<TMDBPage<TMDBMovie>>('/movie/now_playing', { page: String(page) })
  return data.results.map(mapMovieToApp)
}

export async function fetchTopRated(page = 1): Promise<Movie[]> {
  const data = await fetchTMDB<TMDBPage<TMDBMovie>>('/movie/top_rated', { page: String(page) })
  return data.results.map(mapMovieToApp)
}

export async function fetchMovieDetail(id: number): Promise<Movie> {
  const data = await fetchTMDB<TMDBMovie>(`/movie/${id}`, { append_to_response: 'credits' })
  return mapMovieToApp(data)
}

export async function fetchMovieRecommendations(movieId: number): Promise<Recommendation[]> {
  const data = await fetchTMDB<TMDBPage<TMDBMovie>>(`/movie/${movieId}/recommendations`)
  return data.results.slice(0, 12).map(mapMovieToApp).map(mapToRecommendation)
}

export async function fetchSimilarMovies(movieId: number): Promise<Movie[]> {
  const data = await fetchTMDB<TMDBPage<TMDBMovie>>(`/movie/${movieId}/similar`)
  return data.results.map(mapMovieToApp)
}

export async function fetchDiscoverMovies(genreId?: number): Promise<Movie[]> {
  const params: Record<string, string> = {
    'sort_by': 'popularity.desc',
    'vote_count.gte': '100',
  }
  if (genreId) params['with_genres'] = String(genreId)
  const data = await fetchTMDB<TMDBPage<TMDBMovie>>('/discover/movie', params)
  return data.results.map(mapMovieToApp)
}

export async function fetchMoviesByGenre(genreId: number): Promise<Movie[]> {
  const data = await fetchTMDB<TMDBPage<TMDBMovie>>('/discover/movie', {
    'with_genres': String(genreId),
    'sort_by': 'vote_average.desc',
    'vote_count.gte': '50',
  })
  return data.results.map(mapMovieToApp)
}

export async function fetchFullRecommendations(): Promise<Recommendation[]> {
  const popular = await fetchPopularMovies(1)
  const topRated = await fetchTopRated(1)
  const allMovies = [...popular, ...topRated].filter(
    (m, i, arr) => arr.findIndex(x => x.id === m.id) === i
  ).slice(0, 16)
  return allMovies.map(mapToRecommendation)
}

export async function fetchProbeCards(): Promise<{ movie: Movie; category: 'exploit' | 'explore' }[]> {
  const popular = await fetchPopularMovies(1)
  const discover = await fetchDiscoverMovies()
  const allMovies = [...popular, ...discover].filter(
    (m, i, arr) => arr.findIndex(x => x.id === m.id) === i
  ).slice(0, 20)
  return allMovies.map((movie, i) => ({
    movie,
    category: i < 14 ? 'exploit' : 'explore',
  }))
}

export function getImageUrl(path: string | null, size: 'w500' | 'original' = 'w500'): string {
  if (!path) return ''
  return `https://image.tmdb.org/t/p/${size}${path}`
}

export { hasApiKey }
