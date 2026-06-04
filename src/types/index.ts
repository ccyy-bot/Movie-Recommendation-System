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
}
