/**
 * 电影标记路由（想看/看过）
 */
import { Router, Request, Response } from 'express'
import { getUserMarks, setUserMark, removeUserMark } from '../store'

const router = Router()

// 获取当前用户的所有标记
router.get('/marks', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }
  res.json(getUserMarks(email))
})

// 获取某部电影的标记状态
router.get('/marks/:movieId', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }
  const mark = getUserMarks(email).find(m => m.movieId === req.params.movieId)
  res.json(mark || null)
})

// 设置标记
router.post('/marks', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }

  const { movieId, status } = req.body
  if (!movieId || !status || !['want_to_watch', 'watched'].includes(status)) {
    res.status(400).json({ error: '参数错误' })
    return
  }

  const marks = setUserMark(email, movieId, status)
  res.json(marks)
})

// 删除标记
router.delete('/marks/:movieId', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }

  const marks = removeUserMark(email, req.params.movieId)
  res.json(marks)
})

export default router