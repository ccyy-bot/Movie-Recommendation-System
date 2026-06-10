import { useState, useEffect } from 'react'
import { Star, MessageSquare, Trash2, User } from 'lucide-react'
import { useReviewStore } from '@/contexts/ReviewStore'
import { useAuthStore } from '@/contexts/AuthProvider'
import type { Review } from '@/types'
import { motion, AnimatePresence } from 'framer-motion'

interface ReviewSectionProps {
  movieId: string
}

export default function ReviewSection({ movieId }: ReviewSectionProps) {
  const { isLoggedIn, user } = useAuthStore()
  const myReviewForMovie = useReviewStore(s => s.myReviewForMovie)
  const submitReview = useReviewStore(s => s.submitReview)
  const removeReview = useReviewStore(s => s.removeReview)
  const getMovieReviews = useReviewStore(s => s.getMovieReviews)
  const getRatingAggregate = useReviewStore(s => s.getRatingAggregate)

  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [content, setContent] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [reviews, setReviews] = useState<Review[]>([])
  const [aggregate, setAggregate] = useState(getRatingAggregate(movieId))

  useEffect(() => {
    setReviews(getMovieReviews(movieId))
    setAggregate(getRatingAggregate(movieId))
  }, [movieId])

  const myExistingReview = myReviewForMovie(movieId)

  useEffect(() => {
    if (myExistingReview) {
      setRating(myExistingReview.rating)
      setContent(myExistingReview.content)
    }
  }, [myExistingReview?.id])

  const refresh = () => {
    setReviews(getMovieReviews(movieId))
    setAggregate(getRatingAggregate(movieId))
  }

  const handleSubmit = async () => {
    if (rating === 0) return
    try {
      await submitReview(movieId, rating, content)
    } catch (e) {
      console.error('提交评论失败', e)
    }
    setShowForm(false)
    setRating(0)
    setContent('')
    refresh()
  }

  const handleDelete = async (reviewId: string) => {
    try {
      await removeReview(reviewId)
    } catch (e) {
      console.error('删除评论失败', e)
    }
    refresh()
  }

  return (
    <div className="space-y-4">
      {/* 评分总览 */}
      <div className="flex items-center gap-4">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-electric-purple">{aggregate.averageRating || '—'}</span>
          <span className="text-xs text-text-secondary">/ 10</span>
        </div>
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(s => (
            <Star
              key={s}
              className={`w-3 h-3 ${s <= Math.round(aggregate.averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/15'}`}
            />
          ))}
        </div>
        <span className="text-xs text-text-secondary">{aggregate.totalRatings} 条评分</span>

        {isLoggedIn && !myExistingReview && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-electric-purple/10 border border-electric-purple/30 text-electric-purple text-xs hover:bg-electric-purple/20 transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            写评论
          </button>
        )}
      </div>

      {/* 评分分布条 */}
      {aggregate.totalRatings > 0 && (
        <div className="flex items-end gap-1 h-10">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(s => {
            const pct = aggregate.totalRatings > 0 ? (aggregate.distribution[s] || 0) / aggregate.totalRatings * 100 : 0
            return (
              <div key={s} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-sm transition-all duration-300"
                  style={{
                    height: `${Math.max(pct, 2)}px`,
                    backgroundColor: pct > 0 ? (s >= 7 ? '#6C5CE7' : s >= 4 ? '#FFD93D' : '#FF6B6B') : 'transparent',
                    opacity: pct > 0 ? 0.6 + (pct / 200) : 0,
                  }}
                />
              </div>
            )
          })}
        </div>
      )}

      {/* 写评论表单 */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="glass rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-1">
                <span className="text-xs text-text-secondary mr-2">评分：</span>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(s => (
                  <button
                    key={s}
                    onClick={() => setRating(s)}
                    onMouseEnter={() => setHoverRating(s)}
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        s <= (hoverRating || rating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/15'
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && <span className="text-xs text-yellow-400 ml-2">{rating} 分</span>}
              </div>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="写下你对这部电影的看法..."
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 resize-none focus:outline-none focus:border-electric-purple/50 focus:ring-1 focus:ring-electric-purple/25 transition-colors"
                rows={3}
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSubmit}
                  disabled={rating === 0}
                  className="px-4 py-1.5 rounded-lg bg-electric-purple text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-electric-purple/80 transition-colors"
                >
                  发布评论
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="px-4 py-1.5 rounded-lg border border-white/10 text-sm text-text-secondary hover:text-text-primary transition-colors"
                >
                  取消
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 评论列表 */}
      <div className="space-y-3">
        {myExistingReview && (
          <div className="glass rounded-xl p-4 border border-electric-purple/20">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-electric-purple/30 flex items-center justify-center text-xs font-bold">
                  {user?.avatar || 'U'}
                </div>
                <div>
                  <p className="text-xs font-medium">{user?.username} <span className="text-text-secondary text-[10px]">(我的评论)</span></p>
                  <p className="text-[10px] text-text-secondary">{new Date(myExistingReview.createdAt).toLocaleDateString('zh-CN')}</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(myExistingReview.id)}
                className="text-text-secondary/50 hover:text-coral-red transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex gap-0.5 mb-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(s => (
                <Star
                  key={s}
                  className={`w-3 h-3 ${s <= myExistingReview.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/10'}`}
                />
              ))}
            </div>
            <p className="text-sm text-text-primary">{myExistingReview.content}</p>
          </div>
        )}

        {reviews
          .filter(r => r.userId !== user?.email)
          .slice(0, 10)
          .map(review => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-xl p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-neon-cyan/40 to-electric-purple/40 flex items-center justify-center text-xs font-bold">
                    {review.userAvatar || review.userName?.charAt(0) || '?'}
                  </div>
                  <div>
                    <p className="text-xs font-medium">{review.userName}</p>
                    <p className="text-[10px] text-text-secondary">{new Date(review.createdAt).toLocaleDateString('zh-CN')}</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-0.5 mb-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(s => (
                  <Star
                    key={s}
                    className={`w-3 h-3 ${s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/10'}`}
                  />
                ))}
              </div>
              <p className="text-sm text-text-primary">{review.content}</p>
            </motion.div>
          ))}
      </div>

      {reviews.length === 0 && !myExistingReview && (
        <p className="text-center text-xs text-text-secondary py-4">暂无评论，成为第一个评论的人吧</p>
      )}
    </div>
  )
}