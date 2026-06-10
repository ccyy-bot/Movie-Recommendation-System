import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '@/contexts/AuthProvider'
import { Film, Mail, Lock, User, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, register, isLoggedIn, user } = useAuthStore()

  const [isRegister, setIsRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (isLoggedIn) {
      if (user?.role === 'admin') {
        navigate('/admin', { replace: true })
      } else {
        navigate('/probe', { replace: true })
      }
    }
  }, [isLoggedIn, navigate, user?.role])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email || !password || (isRegister && !username)) {
      setError('请填写所有字段')
      return
    }

    if (isRegister) {
      const result = await register(username, email, password)
      if (!result.success) {
        setError(result.error || '注册失败')
        return
      }
      setTimeout(() => navigate('/probe', { replace: true }), 50)
    } else {
      const result = await login(email, password)
      if (!result.success) {
        setError(result.error || '登录失败')
        return
      }
      // 延迟跳转，确保 Zustand 状态已提交到 React
      setTimeout(() => {
        if (email === 'admin@qq.com') {
          navigate('/admin', { replace: true })
        } else {
          navigate('/probe', { replace: true })
        }
      }, 100)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="absolute inset-0 gradient-bg" />
      <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-electric-purple/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-neon-cyan/10 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient">影荐元</span>
          </Link>
        </div>

        <div className="glass rounded-2xl p-8 border-electric-purple/10">
          <h2 className="text-xl font-bold mb-1 text-center">
            {isRegister ? '创建账号' : '欢迎回来'}
          </h2>
          <p className="text-text-secondary text-sm text-center mb-6">
            {isRegister ? '注册后将进入电影探针，发现你的电影品味' : '登录后将自动跳转至个性化推荐'}
          </p>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-coral-red/10 border border-coral-red/20 text-coral-red text-sm mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="text-xs text-text-secondary mb-1.5 block">用户名</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-electric-purple/40"
                    placeholder="输入用户名"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs text-text-secondary mb-1.5 block">邮箱</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-electric-purple/40"
                  placeholder="输入邮箱地址"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-text-secondary mb-1.5 block">密码</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-electric-purple/40"
                  placeholder="输入密码"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-electric-purple to-neon-cyan text-white font-medium hover:shadow-lg hover:shadow-electric-purple/25 transition-all"
            >
              {isRegister ? '注册并开始偏好测试' : '登录'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsRegister(!isRegister); setError('') }}
              className="text-sm text-text-secondary hover:text-electric-purple transition-colors"
            >
              {isRegister ? '已有账号？立即登录' : '没有账号？立即注册'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
