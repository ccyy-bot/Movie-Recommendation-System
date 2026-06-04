import type { FeedItem } from '@/types'
import { Heart, MessageCircle, Share2, Star, Clock } from 'lucide-react'
import { motion } from 'framer-motion'

interface FeedCardProps {
  feed: FeedItem
  index: number
}

export default function FeedCard({ feed, index }: FeedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="glass rounded-2xl p-5 card-hover"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-electric-purple/50 to-neon-cyan/50 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
          {feed.userName.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{feed.userName}</p>
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <Clock className="w-3 h-3" />
            <span>{feed.timestamp}</span>
            {feed.type === 'checkin' && <span className="text-neon-cyan">· 观影打卡</span>}
            {feed.type === 'review' && <span className="text-coral-red">· 影评</span>}
            {feed.type === 'list_share' && <span className="text-electric-purple">· 片单分享</span>}
          </div>
        </div>
      </div>

      {/* movie card inside feed */}
      {feed.movie && (
        <div className="flex gap-3 mb-4 p-3 rounded-xl bg-white/[0.02] border border-white/5">
          <div className="w-14 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gradient-to-br from-electric-purple/30 to-neon-cyan/30">
            <img
              src={feed.movie.poster}
              alt={feed.movie.title}
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{feed.movie.title}</p>
            <p className="text-xs text-text-secondary">{feed.movie.year} · {feed.movie.director}</p>
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 fill-coral-red text-coral-red" />
              <span className="text-xs text-coral-red font-medium">{feed.movie.rating}</span>
            </div>
          </div>
        </div>
      )}

      <p className="text-sm text-text-secondary leading-relaxed mb-4">{feed.content}</p>

      <div className="flex items-center gap-6 text-text-secondary">
        <button className="flex items-center gap-1.5 text-xs hover:text-coral-red transition-colors group">
          <Heart className="w-4 h-4 group-hover:fill-coral-red transition-all" />
          <span>{feed.likes}</span>
        </button>
        <button className="flex items-center gap-1.5 text-xs hover:text-neon-cyan transition-colors">
          <MessageCircle className="w-4 h-4" />
          <span>{feed.comments}</span>
        </button>
        <button className="flex items-center gap-1.5 text-xs hover:text-electric-purple transition-colors ml-auto">
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  )
}
