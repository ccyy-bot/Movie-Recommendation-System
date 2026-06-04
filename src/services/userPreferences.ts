import type { Movie, Recommendation } from '@/types'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { useProbeStore } from '@/contexts/ProbeStore'
import { movies as fallbackMovies } from '@/data/movies'

export function getAllMovies(): Movie[] {
  const tmdb = useTMDBStore.getState()
  if (tmdb.isTMDB && tmdb.isReady) return tmdb.popularMovies
  return fallbackMovies
}

export function getPersonalizedRecommendations(probeRecs: Recommendation[], allMovies: Movie[]): {
  personalFeatured: Recommendation[]
  personalGrid: Recommendation[]
} {
  if (probeRecs.length === 0) {
    const sorted = [...allMovies].sort((a, b) => b.rating - a.rating)
    const seen = new Set<string>()
    const grid: Recommendation[] = []
    for (const m of sorted) {
      const gk = [...m.genres].sort().join('_')
      if (seen.has(gk)) continue
      seen.add(gk)
      grid.push({ movie: m, reason: `${m.genres[0] || '热门'}高分 · ${m.rating}`, reasonType: 'tag_match', score: m.rating / 10 })
    }
    for (const m of sorted) {
      if (grid.length >= 30) break
      if (grid.some(r => r.movie.id === m.id)) continue
      grid.push({ movie: m, reason: `${m.genres[0] || '热门'}推荐 · ${m.rating}`, reasonType: 'trending', score: m.rating / 10 })
    }
    return {
      personalFeatured: grid.filter(r => r.movie.rating >= 8.5).slice(0, 4),
      personalGrid: grid,
    }
  }

  const probeRec = [...probeRecs].sort((a, b) => b.movie.rating - a.movie.rating)
  const usedIds = new Set<string>(probeRec.map(r => r.movie.id))

  const personalFeatured = probeRec
    .filter(r => r.movie.rating >= 8.0)
    .slice(0, 4)

  const restOfAll = allMovies
    .filter(m => !usedIds.has(m.id))
    .sort((a, b) => b.rating - a.rating)

  const preferences = useProbeStore.getState().preferences
  const likedGenres = preferences.likedGenres

  const scored = restOfAll.map(m => {
    let score = m.rating * 2
    if (likedGenres.length > 0) {
      const match = m.genres.filter(g => likedGenres.includes(g)).length
      score += match * 5
    }
    score += Math.min(m.popularity / 10, 5)
    return { movie: m, score }
  })
  scored.sort((a, b) => b.score - a.score)

  const personalGrid: Recommendation[] = [...probeRec]

  const seenIds = new Set(personalGrid.map(r => r.movie.id))
  for (const { movie } of scored) {
    if (personalGrid.length >= 30) break
    if (seenIds.has(movie.id)) continue
    seenIds.add(movie.id)
    const isGenreMatch = likedGenres.some(g => movie.genres.includes(g))
    personalGrid.push({
      movie,
      reason: isGenreMatch ? `基于你偏好的${likedGenres.slice(0, 1)}类型推荐 · 评分 ${movie.rating}` : `${movie.genres[0] || '热门'}推荐 · 评分 ${movie.rating}`,
      reasonType: isGenreMatch ? 'tag_match' : 'trending',
      score: movie.rating / 10,
    })
  }

  return { personalFeatured, personalGrid }
}
