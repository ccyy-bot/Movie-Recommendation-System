import { create } from 'zustand'
import type { ChatMessage, Movie } from '@/types'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { movies as fallbackMovies, getMovieById as fallbackGetById } from '@/data/movies'
import { chatWithDeepSeek, hasDeepSeekKey } from '@/services/deepseek'
import { saveChatHistory, loadChatHistory, getUserPortrait } from '@/services/userDataService'
import { useAuthStore } from '@/contexts/AuthProvider'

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
• "最近评分最高的悬疑片是什么"
• "分析我的观影偏好" — 获取你的专属品味分析`

function buildPortraitPrompt(): string {
  const portrait = getUserPortrait()
  const user = useAuthStore.getState().user
  if (!user) return ''

  const genreStr = portrait.favoriteGenres.map(g => `${g.genre}(${g.count}次)`).join('、')
  return `[用户画像信息]
用户名: ${user.username}
看过电影: ${portrait.totalWatched} 部
想看: ${portrait.totalWantToWatch} 部
评论数: ${portrait.totalReviews} 篇
平均评分: ${portrait.avgRating}
活跃度: ${portrait.activityLevel}
偏好类型: ${genreStr || '暂无数据'}

请基于以上用户画像，分析用户的观影品味，并给出个性化推荐建议。`
}

interface AIState {
  isOpen: boolean
  messages: ChatMessage[]
  isThinking: boolean
  toggle: () => void
  open: () => void
  close: () => void
  sendMessage: (content: string) => void
  clearHistory: () => void
  loadHistoryFromServer: () => Promise<void>
}

function defaultMessages(): ChatMessage[] {
  return [{
    id: '0',
    role: 'assistant',
    content: greetings,
    timestamp: new Date().toISOString(),
  }]
}

export const useAIStore = create<AIState>((set, get) => ({
  isOpen: false,
  isThinking: false,
  messages: defaultMessages(),

  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),

  loadHistoryFromServer: async () => {
    try {
      const saved = await loadChatHistory()
      if (saved.length > 0) {
        const hasGreeting = saved.some(m => m.id === '0')
        if (!hasGreeting) {
          set({ messages: [...defaultMessages(), ...saved] })
        } else {
          set({ messages: saved })
        }
      }
    } catch {
      // 后端口不可用，保持默认消息
    }
  },

  clearHistory: async () => {
    const fresh = defaultMessages()
    set({ messages: fresh })
    await saveChatHistory(fresh)
  },

  sendMessage: async (content: string) => {
    const msgId = Date.now().toString()
    const userMsg: ChatMessage = {
      id: msgId,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }
    const updatedMessages = [...get().messages, userMsg]
    set({ messages: updatedMessages, isThinking: true })

    // 检测是否为用户画像分析请求
    const isPortraitQuery = content.includes('观影偏好') || content.includes('品味分析') || content.includes('分析我的')

    try {
      let replyText: string

      if (hasDeepSeekKey()) {
        const history = updatedMessages
          .filter(m => m.id !== '0')
          .slice(-10)
          .map(m => ({
            role: m.role as 'user' | 'assistant',
            content: m.content,
          }))

        if (isPortraitQuery) {
          const portraitPrompt = buildPortraitPrompt()
          const systemPrompt = buildSystemPrompt() + `\n\n${portraitPrompt}\n请根据以上用户画像，生成一份详细的观影品味分析报告，包括：1. 用户偏好类型总结 2. 观影风格分析 3. 个性化推荐方向。语气亲切专业，300字以内。`
          replyText = await chatWithDeepSeek([
            { role: 'system', content: systemPrompt },
            ...history,
          ])
        } else {
          const systemPrompt = buildSystemPrompt()
          replyText = await chatWithDeepSeek([
            { role: 'system', content: systemPrompt },
            ...history,
          ])
        }
      } else if (isPortraitQuery) {
        const portrait = getUserPortrait()
        const user = useAuthStore.getState().user
        if (portrait.favoriteGenres.length > 0) {
          replyText = `【你的观影品味分析】\n\n偏好类型：${portrait.favoriteGenres.map(g => g.genre).join('、')}\n看过：${portrait.totalWatched} 部 | 想看：${portrait.totalWantToWatch} 部\n评论：${portrait.totalReviews} 篇 | 平均评分：${portrait.avgRating}\n活跃度：${portrait.activityLevel}\n\n你偏好${portrait.favoriteGenres[0]?.genre || '多种'}类型电影，建议继续探索相关高分作品。去「个人空间」查看更多详细分析。`
        } else {
          replyText = '你还没有足够的观影数据来分析品味。建议：\n1. 去「电影探针」完成兴趣探测\n2. 标记看过的电影\n3. 给喜欢的电影评分评论\n\n完成这些后，我就能为你精准分析啦！'
        }
      } else {
        replyText = '已为你找到以下推荐电影，请查看下方卡片。'
      }

      const respMovies = matchMoviesByQuery(content)

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: replyText || '已为你分析，请查看推荐结果。',
        movies: !isPortraitQuery && respMovies.length > 0 ? respMovies : undefined,
        timestamp: new Date().toISOString(),
      }

      const finalMessages = [...updatedMessages, aiMsg]
      set({ messages: finalMessages, isThinking: false })

      // 持久化保存对话历史
      saveChatHistory(finalMessages)
    } catch {
      const respMovies = matchMoviesByQuery(content)

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'AI 服务暂时不可用，以下是通过本地数据为你匹配的结果：',
        movies: respMovies.length > 0 ? respMovies : undefined,
        timestamp: new Date().toISOString(),
      }

      const finalMessages = [...updatedMessages, aiMsg]
      set({ messages: finalMessages, isThinking: false })

      // 持久化保存对话历史
      saveChatHistory(finalMessages)
    }
  },
}))
