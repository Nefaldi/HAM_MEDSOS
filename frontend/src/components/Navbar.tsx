import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Home, LogIn, LogOut, MessageCircle, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navLinkClass = (path: string) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold tracking-tight text-indigo-600">
          Medsos
        </Link>

        <nav className="flex items-center gap-1">
          <Link to="/" className={navLinkClass('/')}>
            <Home className="h-4 w-4" />
            <span>Beranda</span>
          </Link>

          {user ? (
            <>
              <Link to="/chat" className={navLinkClass('/chat')}>
                <MessageCircle className="h-4 w-4" />
                <span>Chat</span>
              </Link>
              <Link to="/profile" className={navLinkClass('/profile')}>
                <User className="h-4 w-4" />
                <span>@{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="ml-1 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar</span>
              </button>
            </>
          ) : (
            <Link to="/login" className={navLinkClass('/login')}>
              <LogIn className="h-4 w-4" />
              <span>Masuk</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
