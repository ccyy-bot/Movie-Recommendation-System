/**
 * 评分评论路由
 */
import { Router, Request, Response } from 'express'
import {
  getUserReviews,
  addUserReview,
  deleteUserReview,
  getMyReviewForMovie,
  getMovieReviews as getAllMovieReviews,
} from '../store'

const router = Router()

// 获取当前用户的全部评论
router.get('/reviews/my', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }
  res.json(getUserReviews(email))
})

// 获取当前用户对某部电影的评论
router.get('/reviews/my/:movieId', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }
  const review = getMyReviewForMovie(email, req.params.movieId)
  res.json(review || null)
})

// 获取某部电影的所有评论（全局聚合）
router.get('/reviews/movie/:movieId', (req: Request, res: Response): void => {
  res.json(getAllMovieReviews(req.params.movieId))
})

// 提交评论
router.post('/reviews', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }

  const { movieId, rating, content, userName, userAvatar } = req.body
  if (!movieId || !rating || rating < 1 || rating > 10) {
    res.status(400).json({ error: '参数错误：请提供 movieId 和 rating(1-10)' })
    return
  }

  const review = addUserReview(
    email,
    userName || email,
    userAvatar || email.charAt(0).toUpperCase(),
    movieId,
    rating,
    content || '',
  )
  res.json(review)
})

// 删除评论
router.delete('/reviews/:reviewId', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }
  deleteUserReview(email, req.params.reviewId)
  res.json({ success: true })
})

export default router