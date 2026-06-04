import { useAIStore } from '@/contexts/AIProvider'
import { MessageCircle, X } from 'lucide-react'

export default function AIFloatingButton() {
  const { isOpen, toggle } = useAIStore()

  return (
    <button
      onClick={toggle}
      className="fixed right-6 bottom-24 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center shadow-lg shadow-electric-purple/25 hover:shadow-electric-purple/50 hover:scale-110 transition-all duration-300 pulse-ring"
      aria-label={isOpen ? '关闭AI助手' : '打开AI助手'}
    >
      {isOpen ? (
        <X className="w-6 h-6 text-white" />
      ) : (
        <MessageCircle className="w-6 h-6 text-white" />
      )}
    </button>
  )
}
