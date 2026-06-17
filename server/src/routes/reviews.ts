/**
 * 评分评论路由
 */
import { Router, Request, Response } from 'express'
import {
  getUserReviews,
  addUserReview,
  deleteUserReview,
  deleteAnyReview,
  getUserByEmail,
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

// 删除评论（管理员可删除所有用户的评论）
router.delete('/reviews/:reviewId', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }

  // 先尝试删除当前用户的评论
  const user = getUserByEmail(email)
  if (user && user.role === 'admin') {
    // 管理员：遍历所有用户查找并删除
    if (deleteAnyReview(req.params.reviewId)) {
      res.json({ success: true })
    } else {
      res.status(404).json({ error: '评论不存在' })
    }
    return
  }

  deleteUserReview(email, req.params.reviewId)
  res.json({ success: true })
})

export default router