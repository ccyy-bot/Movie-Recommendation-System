import { create } from 'zustand'
import type { ChatMessage, Movie } from '@/types'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { movies as fallbackMovies, getMovieById as fallbackGetById } from '@/data/movies'

function getMovieData() {
  const tmdb = useTMDBStore.getState()
  if (tmdb.isTMDB && tmdb.isReady) {
    return {
      allMovies: [
        ...tmdb.popularMovies,
        ...tmdb.recommendations.map(r => r.movie),
        ...tmdb.probingCards.map(p => p.movie),
      ],
      getById: (id: string) => tmdb.getMovieById(id),
    }
  }
  return {
    allMovies: fallbackMovies,
    getById: (id: string) => fallbackGetById(id),
  }
}

interface AIState {
  isOpen: boolean
  messages: ChatMessage[]
  toggle: () => void
  open: () => void
  close: () => void
  sendMessage: (content: string) => void
}

const greetings = [
  '嗨！我是影荐元AI助手 🎬\n你可以问我任何电影相关的问题！\n\n比如：\n• "推荐类似《星际穿越》的电影"\n• "诺兰最好看的5部电影"\n• "有没有反转结局的悬疑片"\n• "介绍一部你最喜欢的动画电影"',
]

const mockResponses: Record<string, { text: string; movieIds: string[] }> = {
  '星际穿越': {
    text: '如果你喜欢《星际穿越》，这些科幻大片你一定也会爱上：',
    movieIds: ['2', '3', '8', '12'],
  },
  '悬疑': {
    text: '这几部悬疑神作，结局绝对让你意想不到！',
    movieIds: ['3', '4', '11', '16'],
  },
  '诺兰': {
    text: '诺兰导演的经典作品，每一部都值得反复观看：',
    movieIds: ['1', '2', '3', '7'],
  },
  '反转': {
    text: '结局反转的电影，这几部绝对是巅峰之作：',
    movieIds: ['3', '4', '11', '16'],
  },
  '动画': {
    text: '这些动画电影不仅适合孩子，成年人也能从中感悟良多：',
    movieIds: ['5', '13'],
  },
  '推荐': {
    text: '为你精选了几部高分电影，涵盖不同类型：',
    movieIds: ['1', '6', '8', '10'],
  },
  '科幻': {
    text: '科幻迷必看的经典之作，每一部都改变了电影史：',
    movieIds: ['1', '3', '9', '12'],
  },
  '经典': {
    text: '这些影史经典，历经时间考验依然光芒不减：',
    movieIds: ['1', '2', '6', '14'],
  },
}

function findBestMatch(input: string): { text: string; movieIds: string[] } | null {
  for (const [keyword, response] of Object.entries(mockResponses)) {
    if (input.includes(keyword)) return response
  }
  if (input.length > 2) {
    const { allMovies } = getMovieData()
    const randomIds = allMovies
      .sort(() => Math.random() - 0.5)
      .slice(0, 4)
      .map(m => m.id)
    return {
      text: '根据你的描述，我找到了一些可能符合你口味的电影：',
      movieIds: randomIds,
    }
  }
  return null
}

export const useAIStore = create<AIState>((set, get) => ({
  isOpen: false,
  messages: [
    {
      id: '0',
      role: 'assistant',
      content: greetings[0],
      timestamp: new Date().toISOString(),
    },
  ],
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  sendMessage: (content: string) => {
    const msgId = Date.now().toString()
    const userMsg: ChatMessage = {
      id: msgId,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }
    set((s) => ({ messages: [...s.messages, userMsg] }))

    setTimeout(() => {
      const response = findBestMatch(content)
      const { getById } = getMovieData()
      const respMovies: Movie[] = []
      if (response) {
        response.movieIds.forEach((id) => {
          const m = getById(id)
          if (m) respMovies.push(m)
        })
      }
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response?.text || '抱歉，我不太理解你的问题。试试问我关于电影推荐的问题吧！',
        movies: respMovies.length > 0 ? respMovies : undefined,
        timestamp: new Date().toISOString(),
      }
      set((s) => ({ messages: [...s.messages, aiMsg] }))
    }, 800)
  },
}))
