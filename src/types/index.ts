export interface Movie {
  id: string
  title: string
  titleEn: string
  year: number
  poster: string
  rating: number
  duration: number
  genres: string[]
  director: string
  cast: string[]
  synopsis: string
  tags: string[]
  popularity: number
}

export interface Recommendation {
  movie: Movie
  reason: string
  reasonType: 'tag_match' | 'collaborative' | 'social' | 'trending'
  score: number
}

export interface Soundtrack {
  id: string
  title: string
  artist: string
  movieId: string
  scene: string
  source?: string
  duration: string
  coverUrl: string
  previewUrl?: string
}

export interface ScenePlaylist {
  id: string
  scene: string
  label: string
  soundtracks: Soundtrack[]
  accentColor: string
}

export interface FeedItem {
  id: string
  userId: string
  userName: string
  userAvatar: string
  type: 'checkin' | 'review' | 'list_share'
  movie?: Movie
  rating?: number
  content: string
  likes: number
  comments: number
  timestamp: string
}

export interface ProbingCard {
  movie: Movie
  category: 'exploit' | 'explore'
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  movies?: Movie[]
  timestamp: string
}

export interface User {
  username: string
  email: string
  avatar: string
  role: 'user' | 'admin'
}

// 用户电影标记状态
export type WatchStatus = 'want_to_watch' | 'watched'

export interface UserMovieMark {
  movieId: string
  status: WatchStatus
  markedAt: string
}

// 用户评分评论
export interface Review {
  id: string
  movieId: string
  userId: string
  userName: string
  userAvatar: string
  rating: number  // 1-10
  content: string
  likes: number
  createdAt: string
}

// 用户画像
export interface UserPortrait {
  favoriteGenres: { genre: string; count: number }[]
  avgRating: number
  totalWatched: number
  totalWantToWatch: number
  totalReviews: number
  watchHistory: string[]  // movieIds
  genreDistribution: { genre: string; percentage: number }[]
  activityLevel: '低' | '中' | '高'
  joinedDays: number
}

// 协同过滤推荐
export interface CollaborativeScore {
  userId: string
  movieId: string
  score: number
}

// 全局评分聚合
export interface MovieRatingAggregate {
  movieId: string
  averageRating: number
  totalRatings: number
  distribution: { [key: number]: number } // 1-10星分布
}

// 管理员数据
export interface AdminStats {
  totalUsers: number
  totalMovies: number
  totalReviews: number
  totalMarks: number
  activeUsersToday: number
  topRatedMovies: { movieId: string; title: string; avgRating: number; count: number }[]
  mostWantedMovies: { movieId: string; title: string; count: number }[]
  mostWatchedMovies: { movieId: string; title: string; count: number }[]
  recentReviews: Review[]
  genrePopularity: { genre: string; watchCount: number; wantCount: number }[]
}

// 用户会话（AI对话历史）
export interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: string
  updatedAt: string
}