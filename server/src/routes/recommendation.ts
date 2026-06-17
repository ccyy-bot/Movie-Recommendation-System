/**
 * 推荐引擎路由 — 对接 Hadoop 协同过滤微服务
 * 微服务地址: http://localhost:8080/rec
 */
import { Router, Request, Response } from 'express'
import { getUserMarks, getUserReviews, getAllUsers } from '../store'

const router = Router()

// Hadoop 推荐微服务地址（可配置）
const REC_ENGINE = process.env.REC_ENGINE_URL || 'http://localhost:8080/rec'

/**
 * 导入所有用户评分数据到 HDFS
 * POST /api/rec/import
 */
router.post('/rec/import', async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = getAllUsers()
    const userRatings: { userId: string; ratings: { movieId: string; rating: number }[] }[] = []

    for (const user of users) {
      const reviews = getUserReviews(user.email)
      if (reviews.length > 0) {
        userRatings.push({
          userId: user.email,
          ratings: reviews.map(r => ({
            movieId: r.movieId,
            rating: r.rating,
          })),
        })
      }
    }

    if (userRatings.length === 0) {
      res.json({ success: false, message: '暂无评分数据可导入' })
      return
    }

    const result = await fetch(`${REC_ENGINE}/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userRatings),
    })

    const data = await result.json()
    res.json(data)
  } catch (err: any) {
    res.status(500).json({ success: false, error: '推荐引擎不可用: ' + err.message })
  }
})

/**
 * 触发 MapReduce 协同过滤计算
 * POST /api/rec/compute
 */
router.post('/rec/compute', async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await fetch(`${REC_ENGINE}/compute`, {
      method: 'POST',
    })
    const data = await result.json()
    res.json(data)
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'MapReduce 计算失败: ' + err.message })
  }
})

/**
 * 获取单个用户的协同过滤推荐
 * GET /api/rec/:userId
 */
router.get('/rec/:userId', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await fetch(`${REC_ENGINE}/${encodeURIComponent(req.params.userId)}`)
    const data = await result.json()
    res.json(data)
  } catch (err: any) {
    res.status(500).json({ success: false, error: '获取推荐失败: ' + err.message })
  }
})

/**
 * 批量获取推荐结果
 * POST /api/rec/recommend
 */
router.post('/rec/recommend', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await fetch(`${REC_ENGINE}/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    })
    const data = await result.json()
    res.json(data)
  } catch (err: any) {
    res.status(500).json({ success: false, error: '批量推荐失败: ' + err.message })
  }
})

/**
 * 健康检查
 * GET /api/rec/health
 */
router.get('/rec/health', async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await fetch(`${REC_ENGINE}/health`)
    const data = await result.json()
    res.json(data)
  } catch {
    res.json({ status: 'unreachable', hadoopMode: 'offline' })
  }
})

export default router
