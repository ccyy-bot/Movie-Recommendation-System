import { useState, useRef, useEffect } from 'react'
import { useAIStore } from '@/contexts/AIProvider'
import { motion, AnimatePresence } from 'framer-motion'
import type { Movie } from '@/types'
import { Star, Loader2 } from 'lucide-react'
import MovieDetailModal from '@/components/shared/MovieDetailModal'

export default function AIChatPanel() {
  const { isOpen, messages, close, isThinking, loadHistoryFromServer } = useAIStore()
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null)

  // 面板打开时从后端加载对话历史
  useEffect(() => {
    if (isOpen) {
      loadHistoryFromServer()
    }
  }, [isOpen])

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 md:hidden"
              onClick={close}
            />
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-[420px] glass border-l border-electric-purple/20 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center text-sm">
                    🤖
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">影荐元AI助手</h3>
                    <p className="text-xs text-text-secondary">电影推荐 · 知识问答</p>
                  </div>
                </div>
                <button onClick={close} className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-white/5 transition-colors">
                  ✕
                </button>
              </div>
              <ChatMessages messages={messages} isThinking={isThinking} onMovieClick={setSelectedMovie} />
              <ChatInput />
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {selectedMovie && (
        <MovieDetailModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
      )}
    </>
  )
}

function ChatMessages({ messages, isThinking, onMovieClick }: {
  messages: { id: string; role: string; content: string; movies?: Movie[]; timestamp: string }[]
  isThinking: boolean
  onMovieClick: (m: Movie) => void
}) {
  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
      {messages.map((msg) => (
        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          {msg.role === 'assistant' ? (
            <div className="flex items-start gap-2 max-w-[85%]">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                🤖
              </div>
              <div className="min-w-0">
                <div className="bg-card-bg border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3">
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
                {msg.movies && msg.movies.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {msg.movies.map((movie) => (
                      <button
                        key={movie.id}
                        onClick={() => onMovieClick(movie)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-electric-purple/10 hover:border-electric-purple/30 transition-all cursor-pointer group text-left"
                      >
                        <div className="w-9 h-13 rounded-lg overflow-hidden flex-shrink-0 bg-gradient-to-br from-electric-purple/30 to-neon-cyan/30">
                          <img
                            src={movie.poster}
                            alt={movie.title}
                            className="w-full h-full object-cover"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                          />
                        </div>
                        <div className="min-w-0 max-w-[120px]">
                          <p className="text-sm font-medium truncate group-hover:text-electric-purple transition-colors">{movie.title}</p>
                          <p className="text-xs text-text-secondary truncate">{movie.year}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <Star className="w-3 h-3 fill-coral-red text-coral-red flex-shrink-0" />
                            <span className="text-xs text-coral-red font-medium">{movie.rating}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="max-w-[80%]">
              <div className="bg-electric-purple/20 border border-electric-purple/30 rounded-2xl rounded-tr-sm px-4 py-3">
                <p className="text-sm">{msg.content}</p>
              </div>
            </div>
          )}
        </div>
      ))}
      {isThinking && (
        <div className="flex items-start gap-2 max-w-[85%]">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center text-xs flex-shrink-0">
            🤖
          </div>
          <div className="bg-card-bg border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
            <Loader2 className="w-4 h-4 text-electric-purple animate-spin" />
            <span className="text-sm text-text-secondary">思考中...</span>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  )
}

function ChatInput() {
  const [value, setValue] = useState('')
  const { sendMessage, isThinking } = useAIStore()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed || isThinking) return
    sendMessage(trimmed)
    setValue('')
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t border-white/5">
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="输入电影问题，如：推荐科幻大片..."
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-electric-purple/40 transition-colors"
        />
        <button
          type="submit"
          className="px-4 py-2.5 bg-electric-purple rounded-xl text-sm font-medium hover:bg-electric-purple/80 transition-colors flex-shrink-0"
          disabled={!value.trim() || isThinking}
        >
          {isThinking ? '思考中...' : '发送'}
        </button>
      </div>
    </form>
  )
}
