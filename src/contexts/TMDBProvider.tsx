import { create } from 'zustand'
import type { Movie, Recommendation, ProbingCard } from '@/types'
import {
  fetchFullRecommendations,
  fetchProbeCards,
  fetchPopularMovies,
  fetchSearchMovies,
  fetchYearlyTrends,
  fetchGenreDistribution,
  fetchSimilarMovies,
  fetchMovieRecommendations,
  hasApiKey,
} from '@/services/tmdb'
import { recommendations as fallbackRecs, featuredRecommendations as fallbackFeatured } from '@/data/recommendations'
import { probingCards as fallbackProbes } from '@/data/probeCards'
import { movies as fallbackMovies, getMovieById as fallbackGetById } from '@/data/movies'

interface DashboardStats {
  totalMovies: number
  popularMoviesCount: number
  genresCount: number
  avgRating: number
  yearlyTrends: { year: number; count: number; avgRating: number }[]
  genreDistribution: { name: string; value: number }[]
  isLoaded: boolean
}

interface TMDBState {
  isReady: boolean
  isLoading: boolean
  isLoadingMore: boolean
  isTMDB: boolean
  currentPage: number

  popularMovies: Movie[]
  allMovies: Movie[]
  recommendations: Recommendation[]
  featuredRecommendations: Recommendation[]
  probingCards: ProbingCard[]

  dashboardStats: DashboardStats

  searchResults: Movie[]
  searchTotal: number
  isSearching: boolean

  loadAll: () => Promise<void>
  loadMore: () => Promise<void>
  loadDashboardData: () => Promise<void>
  searchByTMDB: (query: string) => Promise<void>
  loadSearchPage: (query: string, page: number) => Promise<void>
  getMovieById: (id: string) => Movie | undefined
  searchMovies: (query: string) => Movie[]
  getProbeRecommendations: (likedIds: string[]) => Promise<Recommendation[]>
}

export const useTMDBStore = create<TMDBState>((set, get) => ({
  isReady: false,
  isLoading: false,
  isLoadingMore: false,
  isTMDB: false,
  currentPage: 1,

  popularMovies: [],
  allMovies: [],
  recommendations: [],
  featuredRecommendations: fallbackFeatured,
  probingCards: fallbackProbes,

  dashboardStats: {
    totalMovies: 0,
    popularMoviesCount: 0,
    genresCount: 19,
    avgRating: 0,
    yearlyTrends: [],
    genreDistribution: [],
    isLoaded: false,
  },

  searchResults: [],
  searchTotal: 0,
  isSearching: false,

  loadAll: async () => {
    const state = get()
    if (state.isReady && !state.isTMDB) return
    if (state.isLoading) return

    if (!hasApiKey()) {
      set({
        isReady: true,
        isLoading: false,
        isTMDB: false,
        recommendations: fallbackRecs,
        featuredRecommendations: fallbackFeatured,
        probingCards: fallbackProbes,
        popularMovies: fallbackMovies,
        allMovies: fallbackMovies,
      })
      return
    }

    set({ isLoading: true })

    try {
      const [recs, probes, popular1, popular2, popular3] = await Promise.all([
        fetchFullRecommendations(),
        fetchProbeCards(),
        fetchPopularMovies(1),
        fetchPopularMovies(2),
        fetchPopularMovies(3),
      ])

      const allPopular = [...popular1, ...popular2, ...popular3]

      set({
        isReady: true,
        isLoading: false,
        isTMDB: true,
        currentPage: 3,
        recommendations: recs,
        featuredRecommendations: recs.slice(0, 4),
        probingCards: probes,
        popularMovies: allPopular,
        allMovies: allPopular,
      })
    } catch {
      console.warn('TMDB API 连接失败，回退到本地 Mock 数据')
      set({
        isReady: true,
        isLoading: false,
        isTMDB: false,
        recommendations: fallbackRecs,
        featuredRecommendations: fallbackFeatured,
        probingCards: fallbackProbes,
        popularMovies: fallbackMovies,
        allMovies: fallbackMovies,
      })
    }
  },

  loadMore: async () => {
    const state = get()
    if (state.isLoadingMore) return

    set({ isLoadingMore: true })

    if (!state.isTMDB) {
      ;(await new Promise(r => setTimeout(r, 300)))
      const shuffled = [...fallbackMovies].sort(() => Math.random() - 0.5)
      const extra = shuffled.slice(0, 4).map(m => ({ ...m, id: m.id + '_' + (state.currentPage + 1) }))
      set((s) => ({
        isLoadingMore: false,
        currentPage: s.currentPage + 1,
        popularMovies: [...s.popularMovies, ...extra],
        allMovies: [...s.allMovies, ...extra],
        recommendations: [
          ...s.recommendations,
          ...extra.map(m => ({
            movie: m,
            reason: `${m.genres[0] || '热门'} · 评分 ${m.rating}`,
            reasonType: 'trending' as const,
            score: m.rating / 10,
          })),
        ],
      }))
      return
    }

    const nextPage = state.currentPage + 1
    try {
      const more = await fetchPopularMovies(nextPage)
      set((s) => ({
        isLoadingMore: false,
        currentPage: nextPage,
        popularMovies: [...s.popularMovies, ...more],
        allMovies: [...s.allMovies, ...more],
      }))
    } catch {
      set({ isLoadingMore: false })
    }
  },

  loadDashboardData: async () => {
    const fallbackDashboard = {
      totalMovies: 12847,
      popularMoviesCount: 423,
      genresCount: 19,
      avgRating: 87,
      yearlyTrends: Array.from({ length: 11 }, (_, i) => ({
        year: 2015 + i,
        count: 400 + Math.floor(Math.random() * 1200),
        avgRating: 6.3 + Math.random() * 1.7,
      })),
      genreDistribution: [
        { name: '动作', value: 3200 }, { name: '剧情', value: 4100 },
        { name: '喜剧', value: 2800 }, { name: '科幻', value: 1800 },
        { name: '悬疑', value: 2100 }, { name: '动画', value: 1500 },
        { name: '爱情', value: 2400 }, { name: '恐怖', value: 1200 },
      ],
      isLoaded: true,
    }

    if (!hasApiKey()) {
      set({ dashboardStats: fallbackDashboard })
      return
    }

    try {
      const [yearlyTrends, genreDistribution] = await Promise.all([
        fetchYearlyTrends(2015, 2025),
        fetchGenreDistribution(),
      ])

      const totalMovies = yearlyTrends.reduce((s, y) => s + y.count, 0)
      const avgRating = yearlyTrends.length > 0
        ? Math.round((yearlyTrends.reduce((s, y) => s + y.avgRating, 0) / yearlyTrends.length) * 10) / 10
        : 0

      set({
        dashboardStats: {
          totalMovies,
          popularMoviesCount: yearlyTrends[yearlyTrends.length - 1]?.count || 0,
          genresCount: genreDistribution.length,
          avgRating,
          yearlyTrends,
          genreDistribution,
          isLoaded: true,
        },
      })
    } catch {
      console.warn('Dashboard TMDB 数据加载失败，使用本地数据')
      set({ dashboardStats: fallbackDashboard })
    }
  },

  searchByTMDB: async (query: string) => {
    if (!hasApiKey()) return
    set({ isSearching: true })
    try {
      const result = await fetchSearchMovies(query, 1)
      set({ searchResults: result.movies, searchTotal: result.totalResults, isSearching: false })
    } catch {
      set({ isSearching: false })
    }
  },

  loadSearchPage: async (query: string, page: number) => {
    set({ isSearching: true })
    if (!hasApiKey()) {
      const state = get()
      const q = query.toLowerCase()
      const source = state.allMovies.length > 0 ? state.allMovies : fallbackMovies
      const filtered = source.filter(m =>
        m.title.toLowerCase().includes(q) || m.titleEn.toLowerCase().includes(q)
      )
      set({ searchResults: filtered, searchTotal: filtered.length, isSearching: false })
      return
    }
    try {
      const result = await fetchSearchMovies(query, page)
      set({ searchResults: result.movies, searchTotal: result.totalResults, isSearching: false })
    } catch {
      set({ isSearching: false })
    }
  },

  getMovieById: (id: string) => {
    const state = get()
    if (state.isTMDB) {
      return state.allMovies.find(m => m.id === id)
    }
    return fallbackGetById(id)
  },

  searchMovies: (query: string) => {
    const state = get()
    const source = state.allMovies.length > 0 ? state.allMovies : fallbackMovies
    const unique = source.filter((m, i, arr) => arr.findIndex(x => x.id === m.id) === i)
    const q = query.toLowerCase()
    return unique.filter(m =>
      m.title.toLowerCase().includes(q) ||
      m.titleEn.toLowerCase().includes(q) ||
      m.director.toLowerCase().includes(q) ||
      m.genres.some(g => g.toLowerCase().includes(q)) ||
      m.tags.some(t => t.toLowerCase().includes(q))
    )
  },

  getProbeRecommendations: async (likedIds: string[]): Promise<Recommendation[]> => {
    const state = get()
    let sourceMovies = state.allMovies

    if (!state.isTMDB || likedIds.length === 0) {
      const fallback = state.isTMDB ? state.allMovies.slice(0, 12) : fallbackMovies
      return fallback.map((m, i) => {
        const reasonTypes: Recommendation['reasonType'][] = ['tag_match', 'collaborative', 'social', 'trending']
        return {
          movie: m,
          reason: `根据你的偏好为你推荐`,
          reasonType: reasonTypes[i % 4],
          score: m.rating / 10,
        }
      })
    }

    try {
      const primaryId = likedIds[0]
      const similar = await fetchSimilarMovies(Number(primaryId))
      const recommendation = await fetchMovieRecommendations(Number(primaryId))

      const combined = [...recommendation, ...similar.map(m => ({
        movie: m,
        reason: `${m.genres[0] || '热门'}类型 · 评分 ${m.rating}`,
        reasonType: 'collaborative' as Recommendation['reasonType'],
        score: m.rating / 10,
      }))].filter((r, i, arr) => arr.findIndex(x => x.movie.id === r.movie.id) === i).slice(0, 12)

      if (combined.length >= 6) return combined

      const rest = sourceMovies
        .filter(m => !combined.find(r => r.movie.id === m.id))
        .slice(0, 12 - combined.length)
        .map(m => ({
          movie: m,
          reason: `${m.genres[0] || '热门'}题材 · 你可能喜欢`,
          reasonType: 'trending' as Recommendation['reasonType'],
          score: m.rating / 10,
        }))

      return [...combined, ...rest].slice(0, 12)
    } catch {
      return sourceMovies.slice(0, 8).map((m, i) => ({
        movie: m,
        reason: '根据你的偏好为你推荐',
        reasonType: 'tag_match' as Recommendation['reasonType'],
        score: m.rating / 10,
      }))
    }
  },
}))
