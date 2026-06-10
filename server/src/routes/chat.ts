/**
 * AI 对话历史路由
 */
import { Router, Request, Response } from 'express'
import { getUserChatSessions, saveUserChatHistory } from '../store'

const router = Router()

// 获取对话历史
router.get('/chat', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }

  const sessions = getUserChatSessions(email)
  res.json(sessions.length > 0 ? sessions[0].messages : [])
})

// 保存对话历史
router.post('/chat', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }

  const { messages } = req.body
  if (!Array.isArray(messages)) {
    res.status(400).json({ error: 'messages 必须是数组' })
    return
  }

  saveUserChatHistory(email, messages)
  res.json({ success: true })
})

// 清空对话历史
router.delete('/chat', (req: Request, res: Response): void => {
  const email = req.headers['x-user-email'] as string
  if (!email) { res.status(401).json({ error: '未登录' }); return }

  saveUserChatHistory(email, [])
  res.json({ success: true })
})

export default router