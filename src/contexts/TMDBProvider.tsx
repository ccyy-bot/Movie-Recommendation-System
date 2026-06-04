import { create } from 'zustand'
import type { Movie, Recommendation, ProbingCard } from '@/types'
import {
  fetchFullRecommendations,
  fetchProbeCards,
  fetchPopularMovies,
  fetchMovieDetail,
  fetchMovieRecommendations,
  hasApiKey,
} from '@/services/tmdb'
import { recommendations as fallbackRecs, featuredRecommendations as fallbackFeatured } from '@/data/recommendations'
import { probingCards as fallbackProbes } from '@/data/probeCards'
import { movies as fallbackMovies, getMovieById as fallbackGetById } from '@/data/movies'

interface TMDBState {
  isReady: boolean
  isLoading: boolean
  isTMDB: boolean

  popularMovies: Movie[]
  recommendations: Recommendation[]
  featuredRecommendations: Recommendation[]
  probingCards: ProbingCard[]

  loadAll: () => Promise<void>
  getMovieById: (id: string) => Movie | undefined
  searchMovies: (query: string) => Movie[]
}

export const useTMDBStore = create<TMDBState>((set, get) => ({
  isReady: false,
  isLoading: false,
  isTMDB: false,

  popularMovies: [],
  recommendations: [],
  featuredRecommendations: fallbackFeatured,
  probingCards: fallbackProbes,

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
      })
      return
    }

    set({ isLoading: true })

    try {
      const [recs, probes, popular] = await Promise.all([
        fetchFullRecommendations(),
        fetchProbeCards(),
        fetchPopularMovies(1),
      ])

      set({
        isReady: true,
        isLoading: false,
        isTMDB: true,
        recommendations: recs,
        featuredRecommendations: recs.slice(0, 4),
        probingCards: probes,
        popularMovies: popular,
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
      })
    }
  },

  getMovieById: (id: string) => {
    const state = get()
    if (state.isTMDB) {
      const allMovies = [
        ...state.popularMovies,
        ...state.recommendations.map(r => r.movie),
        ...state.probingCards.map(p => p.movie),
      ]
      return allMovies.find(m => m.id === id)
    }
    return fallbackGetById(id)
  },

  searchMovies: (query: string) => {
    const state = get()
    const source = state.isTMDB
      ? [
        ...state.popularMovies,
        ...state.recommendations.map(r => r.movie),
        ...state.probingCards.map(p => p.movie),
      ]
      : fallbackMovies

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
}))
