import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Film, Crosshair, BarChart3, Users, Music, Search, LogOut, User, Shield, UserCircle } from 'lucide-react'
import { useAuthStore } from '@/contexts/AuthProvider'

const navItems = [
  { path: '/', label: '首页', icon: Film },
  { path: '/probe', label: '电影探针', icon: Crosshair },
  { path: '/dashboard', label: '数据洞察', icon: BarChart3 },
  { path: '/community', label: '社交社区', icon: Users },
  { path: '/soundtrack', label: '原声空间', icon: Music },
]

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isLoggedIn, logout } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    if (!trimmed) return
    navigate(`/search?q=${encodeURIComponent(trimmed)}`)
    setSearchQuery('')
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-electric-purple to-neon-cyan flex items-center justify-center">
            <Film className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold text-gradient">影荐元</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                  isActive
                    ? 'bg-electric-purple/20 text-electric-purple border border-electric-purple/30'
                    : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <form onSubmit={handleSearch} className="hidden sm:flex items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索电影..."
                className="w-44 lg:w-56 bg-white/5 border border-white/10 rounded-xl py-1.5 pl-9 pr-3 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:border-electric-purple/40 transition-colors"
              />
            </div>
          </form>

          {isLoggedIn && user ? (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-coral-red to-electric-purple flex items-center justify-center text-sm font-bold hover:ring-2 hover:ring-electric-purple/50 transition-all"
              >
                {user.avatar}
              </button>
              {showUserMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-48 glass rounded-xl border border-electric-purple/20 overflow-hidden z-20 shadow-xl">
                    <div className="px-4 py-3 border-b border-white/5">
                      <p className="text-sm font-medium">{user.username}</p>
                      <p className="text-xs text-text-secondary truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setShowUserMenu(false)}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-text-secondary hover:text-electric-purple hover:bg-white/5 transition-colors"
                    >
                      <UserCircle className="w-4 h-4" />
                      个人空间
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setShowUserMenu(false)}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-text-secondary hover:text-coral-red hover:bg-white/5 transition-colors"
                      >
                        <Shield className="w-4 h-4" />
                        管理后台
                      </Link>
                    )}
                    <button
                      onClick={() => { logout(); setShowUserMenu(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-text-secondary hover:text-coral-red hover:bg-white/5 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      退出登录
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm bg-electric-purple/20 text-electric-purple border border-electric-purple/30 hover:bg-electric-purple/30 transition-all"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">登录</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
