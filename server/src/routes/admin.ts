/**
 * 管理员路由
 */
import { Router, Request, Response } from 'express'
import { getAllUsers, getUserByEmail, deleteUser, getAdminStatsData } from '../store'

const router = Router()

// 检查管理员权限的中间件
function adminOnly(req: Request, res: Response, next: () => void): void {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }

  const user = getUserByEmail(email)
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: '需要管理员权限' })
    return
  }
  next()
}

// 获取统计数据
router.get('/stats', adminOnly, (req: Request, res: Response): void => {
  res.json(getAdminStatsData())
})

// 获取用户列表
router.get('/users', adminOnly, (req: Request, res: Response): void => {
  const users = getAllUsers().map(u => ({
    username: u.username,
    email: u.email,
    avatar: u.avatar,
    role: u.role,
    createdAt: u.createdAt,
  }))
  res.json(users)
})

// 删除用户
router.delete('/users/:email', adminOnly, (req: Request, res: Response): void => {
  const targetUser = getUserByEmail(req.params.email)
  if (!targetUser) {
    res.status(404).json({ error: '用户不存在' })
    return
  }
  if (targetUser.role === 'admin' && !req.headers['x-force']) {
    res.status(403).json({ error: '不能删除管理员账户' })
    return
  }
  deleteUser(req.params.email)
  res.json({ success: true })
})

export default router