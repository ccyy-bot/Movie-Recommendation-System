import { create } from 'zustand'
import type { ChatMessage, ChatSession, Movie } from '@/types'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import { movies as fallbackMovies } from '@/data/movies'
import { chatWithDeepSeek, hasDeepSeekKey } from '@/services/deepseek'
import { saveChatSessions, loadChatSessions, getUserPortrait } from '@/services/userDataService'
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

  const genreAliases: Record<string, string[]> = {
    '爱情': ['爱情', 'romance', '恋爱', '浪漫', 'lovestory'],
    '科幻': ['科幻', 'sci-fi', 'sciencefiction', 'scifi'],
    '动作': ['动作', 'action', '打斗', '武打', '功夫'],
    '喜剧': ['喜剧', 'comedy', '搞笑', '幽默'],
    '恐怖': ['恐怖', 'horror', '惊悚', '恐怖片'],
    '悬疑': ['悬疑', 'mystery', 'thriller', '推理', '侦探'],
    '动画': ['动画', 'animation', '动漫', 'animated', '卡通'],
    '剧情': ['剧情', 'drama', '故事'],
    '犯罪': ['犯罪', 'crime', '黑帮'],
    '战争': ['战争', 'war', '军事'],
    '奇幻': ['奇幻', 'fantasy', '魔幻', '魔法'],
    '冒险': ['冒险', 'adventure', '探险'],
    '历史': ['历史', 'history', '古装', '历史片'],
    '纪录': ['纪录', 'documentary', '纪录片'],
    '家庭': ['家庭', 'family', '亲情'],
    '音乐': ['音乐', 'music', '歌舞'],
    '西部': ['西部', 'western', '西部片'],
  }

  function findGenreHits(): string[] {
    const hits: string[] = []
    for (const [genreKey, aliases] of Object.entries(genreAliases)) {
      for (const alias of aliases) {
        if (q.includes(alias)) {
          hits.push(genreKey)
          break
        }
      }
    }
    return hits
  }

  const queriedGenres = findGenreHits()

  const matched = allMovies.map(movie => {
    let score = 0
    const titleMatch = movie.title.toLowerCase().includes(q) || movie.titleEn.toLowerCase().includes(q)
    const genreMatch = movie.genres.some(g =>
      queriedGenres.some(qg => g.toLowerCase() === qg.toLowerCase())
    )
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
  const { allMovies } = getMovieData()

  const seen = new Set<string>()
  const uniqueMovies = allMovies.filter(m => {
    if (seen.has(m.id)) return false
    seen.add(m.id)
    return true
  })

  const allGenres = new Set<string>()
  const genreMovies: Record<string, Movie[]> = {}
  uniqueMovies.forEach(m => {
    m.genres.forEach(g => {
      allGenres.add(g)
      if (!genreMovies[g]) genreMovies[g] = []
      genreMovies[g].push(m)
    })
  })

  const sampleLines: string[] = []
  for (const genre of allGenres) {
    const top = (genreMovies[genre] || []).sort((a, b) => b.rating - a.rating).slice(0, 3)
    top.forEach(m => {
      sampleLines.push(`-《${m.title}》(${m.year}) | 类型:${m.genres.join('/')} | 评分:${m.rating} | 导演:${m.director}`)
    })
  }

  const uniqueSampleLines = [...new Set(sampleLines)]
  const genreList = Array.from(allGenres).join('、')

  return `你是"影荐元"电影推荐平台的AI助手。你的任务是基于用户的问题和平台电影数据库，为用户提供精准的电影推荐。

【重要】当前平台通过 TMDB API 实时对接全球电影数据库，共收录 ${uniqueMovies.length} 部电影，覆盖以下全部类型：${genreList}。每种类型都有对应的电影，不存在任何类型缺失的情况。请勿声称"库里没有XX类型的电影"。

以下是各类型高分电影代表样本：
${uniqueSampleLines.join('\n')}

回复规则：
1. 用中文回复，语气热情专业
2. 推荐电影时务必使用《电影名》书名号格式，方便系统识别并展示电影卡片
3. 每次推荐3-5部电影，简述推荐理由
4. 回复控制在250字以内，简洁明了`
}

const greetings = `嗨！我是影荐元AI助手 🎬
我接入了 DeepSeek 大模型，可以读取平台所有电影数据，为你提供智能推荐！

你可以问我：
• "推荐科幻高分电影"
• "诺兰导演的作品有哪些"
• "有没有治愈系动画电影"
• "最近评分最高的悬疑片是什么"
• "分析我的观影偏好" — 获取你的专属品味分析`

function extractMovieTitlesFromReply(reply: string): string[] {
  const titles: string[] = []
  const regex = /《([^》]+)》/g
  let match
  while ((match = regex.exec(reply)) !== null) {
    const title = match[1].trim()
    if (title && !titles.includes(title)) {
      titles.push(title)
    }
  }
  return titles
}

function matchMoviesByTitles(titles: string[]): Movie[] {
  const { allMovies } = getMovieData()
  const result: Movie[] = []
  const seen = new Set<string>()

  for (const title of titles) {
    const titleLower = title.toLowerCase()
    const found = allMovies.find(m => {
      if (seen.has(m.id)) return false
      const mLower = m.title.toLowerCase()
      const mEnLower = (m.titleEn || '').toLowerCase()
      return mLower === titleLower || mEnLower === titleLower
        || mLower.includes(titleLower) || mEnLower.includes(titleLower)
        || titleLower.includes(mLower)
    })
    if (found) {
      seen.add(found.id)
      result.push(found)
    }
  }

  return result
}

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

function makeGreetingSession(): ChatSession {
  const now = new Date().toISOString()
  return {
    id: 'new',
    title: '新对话',
    messages: [{
      id: '0',
      role: 'assistant',
      content: greetings,
      timestamp: now,
    }],
    createdAt: now,
    updatedAt: now,
  }
}

function createSession(firstUserMsg: ChatMessage): ChatSession {
  const now = new Date().toISOString()
  const title = firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? '...' : '')
  return {
    id: Date.now().toString(),
    title,
    messages: [firstUserMsg],
    createdAt: now,
    updatedAt: now,
  }
}

interface AIState {
  isOpen: boolean
  sessions: ChatSession[]
  activeSessionId: string | null
  isThinking: boolean
  showHistory: boolean
  toggle: () => void
  open: () => void
  close: () => void
  sendMessage: (content: string) => Promise<void>
  newSession: () => void
  switchSession: (id: string) => void
  deleteSession: (id: string) => void
  toggleHistory: () => void
  loadSessions: () => Promise<void>
}

function persistSessions(sessions: ChatSession[]) {
  saveChatSessions(sessions).catch(() => {})
}

export const useAIStore = create<AIState>((set, get) => ({
  isOpen: false,
  sessions: [],
  activeSessionId: null,
  isThinking: false,
  showHistory: false,

  toggle: () => set((s) => {
    const next = !s.isOpen
    return { isOpen: next, showHistory: false }
  }),
  open: () => set({ isOpen: true, showHistory: false }),
  close: () => set({ isOpen: false, showHistory: false }),

  toggleHistory: () => set((s) => ({ showHistory: !s.showHistory })),

  loadSessions: async () => {
    try {
      const saved = await loadChatSessions()
      if (saved.length > 0) {
        set({ sessions: saved, activeSessionId: null })
      }
    } catch {
      // 后端不可用，保持空状态
    }
  },

  newSession: () => {
    const greeting = makeGreetingSession()
    set((s) => {
      const sessions = [...s.sessions, greeting]
      persistSessions(sessions)
      return { sessions, activeSessionId: greeting.id, showHistory: false }
    })
  },

  switchSession: (id: string) => {
    set({ activeSessionId: id, showHistory: false })
  },

  deleteSession: (id: string) => {
    set((s) => {
      const sessions = s.sessions.filter(ss => ss.id !== id)
      persistSessions(sessions)
      const activeId = s.activeSessionId === id ? null : s.activeSessionId
      return { sessions, activeSessionId: activeId }
    })
  },

  sendMessage: async (content: string) => {
    const state = get()
    const msgId = Date.now().toString()
    const userMsg: ChatMessage = {
      id: msgId,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }

    // 如果没有活跃会话，自动创建
    let session: ChatSession
    let sessions = [...state.sessions]

    if (state.activeSessionId && state.activeSessionId !== 'new') {
      const found = sessions.find(s => s.id === state.activeSessionId)
      if (found) {
        session = { ...found, messages: [...found.messages, userMsg], updatedAt: new Date().toISOString() }
        sessions = sessions.map(s => s.id === session.id ? session : s)
      } else {
        session = createSession(userMsg)
        sessions = [...sessions, session]
      }
    } else {
      // 创建新会话
      session = createSession(userMsg)
      sessions = [...sessions, session]
    }

    set({ sessions, activeSessionId: session.id, isThinking: true })

    const updatedMessages = session.messages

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

      const titleMatched = matchMoviesByTitles(extractMovieTitlesFromReply(replyText))
      const keywordMatched = matchMoviesByQuery(content)
      const titleIds = new Set(titleMatched.map(m => m.id))
      const mergedMovies = [
        ...titleMatched,
        ...keywordMatched.filter(m => !titleIds.has(m.id)),
      ].slice(0, 6)

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: replyText || '已为你分析，请查看推荐结果。',
        movies: !isPortraitQuery && mergedMovies.length > 0 ? mergedMovies : undefined,
        timestamp: new Date().toISOString(),
      }

      const now = new Date().toISOString()
      const finalMessages = [...updatedMessages, aiMsg]
      const currentState = get()
      const updatedSessions = currentState.sessions.map(s => {
        if (s.id === session.id) {
          return {
            ...s,
            title: s.title === '新对话' ? (content.slice(0, 30) + (content.length > 30 ? '...' : '')) : s.title,
            messages: finalMessages,
            updatedAt: now,
          }
        }
        return s
      })

      set({ sessions: updatedSessions, isThinking: false })

      persistSessions(updatedSessions)
    } catch {
      const respMovies = matchMoviesByQuery(content)

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'AI 服务暂时不可用，以下是通过本地数据为你匹配的结果：',
        movies: respMovies.length > 0 ? respMovies : undefined,
        timestamp: new Date().toISOString(),
      }

      const now = new Date().toISOString()
      const finalMessages = [...updatedMessages, aiMsg]
      const currentState = get()
      const updatedSessions = currentState.sessions.map(s => {
        if (s.id === session.id) {
          return { ...s, messages: finalMessages, updatedAt: now }
        }
        return s
      })

      set({ sessions: updatedSessions, isThinking: false })

      persistSessions(updatedSessions)
    }
  },
}))
