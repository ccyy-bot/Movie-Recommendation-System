import { create } from 'zustand'
import type { ChatMessage, Movie } from '@/types'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { movies as fallbackMovies, getMovieById as fallbackGetById } from '@/data/movies'
import { chatWithDeepSeek, hasDeepSeekKey } from '@/services/deepseek'

function getMovieData() {
  const tmdb = useTMDBStore.getState()
  if (tmdb.isTMDB && tmdb.isReady) {
    return {
      allMovies: [
        ...tmdb.popularMovies,
        ...tmdb.recommendations.map(r => r.movie),
        ...tmdb.probingCards.map(p => p.movie),
      ],
    }
  }
  return { allMovies: fallbackMovies }
}

function matchMoviesByQuery(query: string): Movie[] {
  const { allMovies } = getMovieData()
  const q = query.toLowerCase()

  const matched = allMovies.map(movie => {
    let score = 0
    const titleMatch = movie.title.toLowerCase().includes(q) || movie.titleEn.toLowerCase().includes(q)
    const genreMatch = movie.genres.some(g => q.includes(g.toLowerCase()))
    const directorMatch = movie.director.toLowerCase().includes(q)
    const tagMatch = movie.tags.some(t => q.includes(t.toLowerCase()))
    const yearMatch = movie.year && q.includes(String(movie.year))

    if (titleMatch) score += 20
    if (genreMatch) score += 15
    if (directorMatch) score += 15
    if (tagMatch) score += 10
    if (yearMatch) score += 10

    if (q.includes('高') || q.includes('高分')) {
      score += movie.rating >= 8.5 ? 8 : movie.rating >= 8.0 ? 4 : 0
    }
    if (q.includes('经典')) score += movie.rating >= 8.5 ? 5 : 0
    if (q.includes('推荐') || q.includes('好看')) score += 3

    score += movie.rating * 2
    score += Math.min(movie.popularity / 10, 5)

    return { movie, score }
  })

  matched.sort((a, b) => b.score - a.score)

  const seen = new Set<string>()
  const result: Movie[] = []
  for (const { movie } of matched) {
    if (result.length >= 6) break
    if (seen.has(movie.id)) continue
    seen.add(movie.id)
    result.push(movie)
  }

  return result
}

function buildSystemPrompt(): string {
  const tmdb = useTMDBStore.getState()
  const movies = tmdb.isTMDB && tmdb.isReady ? tmdb.popularMovies : fallbackMovies

  const topMovies = [...movies].sort((a, b) => b.rating - a.rating).slice(0, 30)

  const movieLines = topMovies.map(m =>
    `-《${m.title}》(${m.year}) | 类型:${m.genres.join('/')} | 评分:${m.rating} | 导演:${m.director}`
  ).join('\n')

  const distinctTypes = new Set<string>()
  topMovies.forEach(m => m.genres.forEach(g => distinctTypes.add(g)))

  return `你是"影荐元"电影推荐平台的AI助手。你的任务是基于用户的问题和平台电影数据，为用户提供精准的电影推荐。

当前平台数据库中共有 ${movies.length} 部电影，覆盖 ${distinctTypes.size} 种类型。以下是评分最高的电影：
${movieLines}

回复规则：
1. 用中文回复，语气热情专业
2. 直接说出电影名即可，不需要任何标记或特殊格式
3. 回复控制在200字以内，简洁明了`
}

const greetings = `嗨！我是影荐元AI助手 🎬
我接入了 DeepSeek 大模型，可以读取平台所有电影数据，为你提供智能推荐！

你可以问我：
• "推荐科幻高分电影"
• "诺兰导演的作品有哪些"
• "有没有治愈系动画电影"
• "最近评分最高的悬疑片是什么"`

interface AIState {
  isOpen: boolean
  messages: ChatMessage[]
  isThinking: boolean
  toggle: () => void
  open: () => void
  close: () => void
  sendMessage: (content: string) => void
}

export const useAIStore = create<AIState>((set, get) => ({
  isOpen: false,
  isThinking: false,
  messages: [
    {
      id: '0',
      role: 'assistant',
      content: greetings,
      timestamp: new Date().toISOString(),
    },
  ],

  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),

  sendMessage: async (content: string) => {
    const msgId = Date.now().toString()
    const userMsg: ChatMessage = {
      id: msgId,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }
    set((s) => ({
      messages: [...s.messages, userMsg],
      isThinking: true,
    }))

    try {
      let replyText: string

      if (hasDeepSeekKey()) {
        const history = get().messages
          .filter(m => m.id !== '0')
          .slice(-10)
          .map(m => ({
            role: m.role as 'user' | 'assistant',
            content: m.content,
          }))

        const systemPrompt = buildSystemPrompt()
        replyText = await chatWithDeepSeek([
          { role: 'system', content: systemPrompt },
          ...history,
        ])
      } else {
        replyText = '已为你找到以下推荐电影，请查看下方卡片。'
      }

      const respMovies = matchMoviesByQuery(content)

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: replyText || '已为你分析，请查看推荐结果。',
        movies: respMovies.length > 0 ? respMovies : undefined,
        timestamp: new Date().toISOString(),
      }

      set((s) => ({
        messages: [...s.messages, aiMsg],
        isThinking: false,
      }))
    } catch {
      const respMovies = matchMoviesByQuery(content)

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'AI 服务暂时不可用，以下是通过本地数据为你匹配的结果：',
        movies: respMovies.length > 0 ? respMovies : undefined,
        timestamp: new Date().toISOString(),
      }

      set((s) => ({
        messages: [...s.messages, aiMsg],
        isThinking: false,
      }))
    }
  },
}))
