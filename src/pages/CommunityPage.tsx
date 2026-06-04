import { feeds } from '@/data/feeds'
import FeedCard from '@/components/community/FeedCard'
import { Hash, UserPlus } from 'lucide-react'

const hotTopics = [
  { tag: '诺兰电影宇宙', count: 2300 },
  { tag: '结局反转神作', count: 1800 },
  { tag: '冷门宝藏电影', count: 956 },
  { tag: '奥斯卡获奖', count: 1420 },
  { tag: '国产佳片', count: 870 },
  { tag: '科幻天花板', count: 1100 },
]

const friends = [
  { name: '影迷小王', match: 92 },
  { name: '诺兰铁粉', match: 88 },
  { name: '悬疑控', match: 85 },
  { name: '动漫达人', match: 78 },
]

export default function CommunityPage() {
  return (
    <div className="min-h-screen py-8 px-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">影荐社区</h1>
        <p className="text-text-secondary text-sm">与影迷一起分享电影热爱</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          {feeds.map((feed, i) => (
            <FeedCard key={feed.id} feed={feed} index={i} />
          ))}
        </div>

        <div className="lg:w-72 space-y-6 flex-shrink-0">
          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Hash className="w-4 h-4 text-coral-red" />
              热门话题
            </h3>
            <div className="space-y-2">
              {hotTopics.map((t) => (
                <div
                  key={t.tag}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group"
                >
                  <span className="text-xs text-text-secondary group-hover:text-electric-purple transition-colors">
                    #{t.tag}
                  </span>
                  <span className="text-xs text-text-secondary">{t.count.toLocaleString()} 讨论</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-neon-cyan" />
              推荐好友
            </h3>
            <div className="space-y-3">
              {friends.map((f) => (
                <div key={f.name} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-electric-purple/50 to-neon-cyan/50 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                    {f.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm truncate">{f.name}</p>
                    <div className="flex items-center gap-1">
                      <div className="h-1 flex-1 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-electric-purple to-neon-cyan rounded-full"
                          style={{ width: `${f.match}%` }}
                        />
                      </div>
                      <span className="text-xs text-electric-purple">{f.match}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
