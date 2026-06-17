/**
 * 影荐元 — 后端服务入口
 * 数据存储：JSON 文件 (server/data/)
 * 端口：3001
 */
import express from 'express'
import cors from 'cors'
import authRouter from './routes/auth'
import marksRouter from './routes/marks'
import reviewsRouter from './routes/reviews'
import chatRouter from './routes/chat'
import adminRouter from './routes/admin'
import recRouter from './routes/recommendation'

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json())

// 路由注册
app.use('/api/auth', authRouter)
app.use('/api', marksRouter)
app.use('/api', reviewsRouter)
app.use('/api', chatRouter)
app.use('/api/admin', adminRouter)
app.use('/api', recRouter)

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  影荐元后端服务已启动`)
  console.log(`  地址: http://localhost:${PORT}`)
  console.log(`  数据目录: server/data/\n`)
})