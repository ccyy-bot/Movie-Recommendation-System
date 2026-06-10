import type { Movie, Recommendation } from '@/types'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { useProbeStore } from '@/contexts/ProbeStore'
import { movies as fallbackMovies } from '@/data/movies'
import { getWatchedIds, getMarks, getReviews, getCollaborativeRecommendations } from '@/services/userDataService'
import { useAuthStore } from '@/contexts/AuthProvider'

export function getAllMovies(): Movie[] {
  const tmdb = useTMDBStore.getState()
  if (tmdb.isTMDB && tmdb.isReady) return tmdb.popularMovies
  return fallbackMovies
}

export function getPersonalizedRecommendations(probeRecs: Recommendation[], allMovies: Movie[]): {
  personalFeatured: Recommendation[]
  personalGrid: Recommendation[]
} {
  const user = useAuthStore.getState().user
  const userEmail = user?.email || ''

  if (probeRecs.length === 0) {
    // 无探针数据时，尝试协同过滤推荐
    if (userEmail) {
      const collabResult = getCollaborativeRecommendations(userEmail, allMovies.map(m => m.id), 6)
      if (collabResult.length >= 3) {
        const collabMovies = collabResult
          .map(c => allMovies.find(m => m.id === c.movieId))
          .filter(Boolean) as Movie[]

        const sorted = [...allMovies].sort((a, b) => b.rating - a.rating)
        const seen = new Set<string>(collabMovies.map(m => m.id))
        const grid: Recommendation[] = []

        // 协同过滤推荐优先
        collabMovies.forEach(m => {
          grid.push({
            movie: m,
            reason: '与你品味相似的用户也喜欢',
            reasonType: 'collaborative',
            score: m.rating / 10,
          })
        })

        for (const m of sorted) {
          if (grid.length >= 30) break
          if (seen.has(m.id)) continue
          seen.add(m.id)
          grid.push({
            movie: m,
            reason: `${m.genres[0] || '热门'}推荐 · ${m.rating}`,
            reasonType: 'trending',
            score: m.rating / 10,
          })
        }

        return {
          personalFeatured: grid.filter(r => r.movie.rating >= 8.5).slice(0, 4),
          personalGrid: grid,
        }
      }
    }

    // 回退到评分排序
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

  // 有探针数据时的个性化推荐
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

  // 尝试协同过滤推荐加入
  let collabMovieIds = new Set<string>()
  if (userEmail) {
    const collab = getCollaborativeRecommendations(userEmail, allMovies.map(m => m.id), 6)
    collab.forEach(c => collabMovieIds.add(c.movieId))
  }

  const scored = restOfAll.map(m => {
    let score = m.rating * 2
    if (likedGenres.length > 0) {
      const match = m.genres.filter(g => likedGenres.includes(g)).length
      score += match * 5
    }
    // 协同过滤加分
    if (collabMovieIds.has(m.id)) score += 10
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
    const isCollab = collabMovieIds.has(movie.id)
    personalGrid.push({
      movie,
      reason: isCollab
        ? '与你品味相似的用户推荐'
        : isGenreMatch
          ? `基于你偏好的${likedGenres.slice(0, 1)}类型推荐 · 评分 ${movie.rating}`
          : `${movie.genres[0] || '热门'}推荐 · 评分 ${movie.rating}`,
      reasonType: isCollab ? 'collaborative' : isGenreMatch ? 'tag_match' : 'trending',
      score: movie.rating / 10,
    })
  }

  return { personalFeatured, personalGrid }
}

// 获取用户已观看/想看的电影
export function getMarkedMovies(): { watched: Movie[]; wantToWatch: Movie[] } {
  const allMovies = getAllMovies()
  const watchedIds = new Set(getWatchedIds())
  const marks = getMarks()
  const wantIds = new Set(marks.filter(m => m.status === 'want_to_watch').map(m => m.movieId))

  const watched = allMovies.filter(m => watchedIds.has(m.id))
  const wantToWatch = allMovies.filter(m => wantIds.has(m.id))

  return { watched, wantToWatch }
}

// 获取用户评论过的电影
export function getReviewedMovies(): { movie: Movie; rating: number; content: string; date: string }[] {
  const allMovies = getAllMovies()
  const reviews = getReviews()
  return reviews.map(r => {
    const movie = allMovies.find(m => m.id === r.movieId)
    return {
      movie: movie || {
        id: r.movieId, title: '未知电影', titleEn: '', year: 0, poster: '',
        rating: 0, duration: 0, genres: [], director: '', cast: [], synopsis: '',
        tags: [], popularity: 0,
      },
      rating: r.rating,
      content: r.content,
      date: r.createdAt,
    }
  })
}