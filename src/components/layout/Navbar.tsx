import { Link, useLocation } from 'react-router-dom'
import { Film, Crosshair, BarChart3, Users, Music, Search } from 'lucide-react'

const navItems = [
  { path: '/', label: '首页', icon: Film },
  { path: '/probe', label: '电影探针', icon: Crosshair },
  { path: '/dashboard', label: '数据洞察', icon: BarChart3 },
  { path: '/community', label: '社交社区', icon: Users },
  { path: '/soundtrack', label: '原声空间', icon: Music },
]

export default function Navbar() {
  const location = useLocation()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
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
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm transition-all duration-300 ${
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

        <div className="flex items-center gap-3">
          <button className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-white/5 transition-colors">
            <Search className="w-5 h-5" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-coral-red to-electric-purple flex items-center justify-center text-sm font-bold">
            U
          </div>
        </div>
      </div>
    </nav>
  )
}
