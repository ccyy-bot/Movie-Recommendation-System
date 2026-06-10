/**
 * 用户认证路由
 */
import { Router, Request, Response } from 'express'
import { getAllUsers, getUserByEmail, createUser } from '../store'

const router = Router()

// 注册
router.post('/register', (req: Request, res: Response): void => {
  const { username, email, password } = req.body

  if (!username || !email || !password) {
    res.status(400).json({ error: '请填写完整的注册信息' })
    return
  }

  if (password.length < 4) {
    res.status(400).json({ error: '密码至少需要4位' })
    return
  }

  const success = createUser({
    username,
    email,
    password,
    avatar: email.charAt(0).toUpperCase(),
    role: email.includes('admin') ? 'admin' : 'user',
    createdAt: new Date().toISOString(),
  })

  if (!success) {
    res.status(409).json({ error: '该邮箱已被注册' })
    return
  }

  res.json({
    user: { username, email, avatar: email.charAt(0).toUpperCase(), role: email.includes('admin') ? 'admin' : 'user' },
    message: '注册成功',
  })
})

// 登录
router.post('/login', (req: Request, res: Response): void => {
  const { email, password } = req.body

  if (!email || !password) {
    res.status(400).json({ error: '请填写邮箱和密码' })
    return
  }

  const user = getUserByEmail(email)
  if (!user || user.password !== password) {
    res.status(401).json({ error: '邮箱或密码错误' })
    return
  }

  res.json({
    user: {
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
    },
    message: '登录成功',
  })
})

export default router