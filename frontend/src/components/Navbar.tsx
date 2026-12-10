import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Camera,
  Home,
  LogIn,
  LogOut,
  PlusSquare,
  Send,
  User,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Avatar } from './Avatar'

interface NavbarProps {
  onOpenCreate: () => void
}

export function Navbar({ onOpenCreate }: NavbarProps) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleCreateClick = () => {
    if (!user) {
      navigate('/login')
      return
    }
    onOpenCreate()
  }

  const isHome = location.pathname === '/'
  const isChat = location.pathname === '/chat'
  const isProfile =
    location.pathname === '/profile' ||
    (user ? location.pathname === `/u/${user.username}` : false)

  const sidebarItemClass = (active: boolean) =>
    `group flex w-full items-center justify-center xl:justify-start gap-4 rounded-lg px-3 py-3 text-[15px] transition hover:bg-white/[0.08] ${
      active ? 'font-bold text-white' : 'font-normal text-[#F5F5F5]'
    }`

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col justify-between border-r border-[#262626] bg-black px-3 pt-6 pb-5 md:flex xl:w-[244px]">
        <div>
          {/* Brand Logo */}
          <Link
            to="/"
            className="mb-7 flex items-center justify-center rounded-lg px-3 py-2 transition hover:bg-white/[0.06] xl:justify-start"
            aria-label="HamGram Beranda"
          >
            <span className="ig-wordmark hidden text-[32px] leading-none text-white xl:inline">
              HamGram
            </span>
            <Camera className="h-6 w-6 text-white xl:hidden" strokeWidth={2} />
          </Link>

          {/* Primary Navigation */}
          <nav className="space-y-1.5" aria-label="Navigasi utama">
            <Link to="/" className={sidebarItemClass(isHome)} title="Beranda">
              <Home
                className="h-6 w-6 shrink-0 transition group-hover:scale-105"
                strokeWidth={isHome ? 2.5 : 1.8}
              />
              <span className="hidden xl:inline">Beranda</span>
            </Link>

            {user && (
              <Link to="/chat" className={sidebarItemClass(isChat)} title="Pesan">
                <Send
                  className="h-6 w-6 shrink-0 transition group-hover:scale-105"
                  strokeWidth={isChat ? 2.5 : 1.8}
                />
                <span className="hidden xl:inline">Pesan</span>
              </Link>
            )}

            <button
              type="button"
              onClick={handleCreateClick}
              className={sidebarItemClass(false)}
              title="Buat postingan"
            >
              <PlusSquare
                className="h-6 w-6 shrink-0 transition group-hover:scale-105"
                strokeWidth={1.8}
              />
              <span className="hidden xl:inline">Buat</span>
            </button>

            {user ? (
              <Link to="/profile" className={sidebarItemClass(isProfile)} title="Profil">
                <div
                  className={`rounded-full p-[1.5px] transition group-hover:scale-105 ${
                    isProfile ? 'ring-2 ring-white' : ''
                  }`}
                >
                  <Avatar src={user.avatar_url} name={user.fullname} size="xs" />
                </div>
                <span className="hidden truncate xl:inline">Profil</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className={sidebarItemClass(location.pathname === '/login')}
                title="Masuk"
              >
                <LogIn className="h-6 w-6 shrink-0" strokeWidth={1.8} />
                <span className="hidden xl:inline">Masuk</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-1 border-t border-[#262626] pt-3">
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="group flex w-full items-center justify-center gap-4 rounded-lg px-3 py-3 text-[15px] text-[#A8A8A8] transition hover:bg-white/[0.08] hover:text-[#FF3040] xl:justify-start"
              title="Keluar"
            >
              <LogOut className="h-6 w-6 shrink-0" strokeWidth={1.8} />
              <span className="hidden xl:inline">Keluar</span>
            </button>
          ) : (
            <Link
              to="/register"
              className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#0095F6] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1877F2]"
            >
              <User className="h-5 w-5 xl:hidden" />
              <span className="hidden xl:inline">Daftar Akun</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#262626] bg-black/95 px-4 backdrop-blur md:hidden">
        <Link to="/" className="ig-wordmark text-[28px] leading-none text-white">
          HamGram
        </Link>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/chat"
                className="rounded-lg p-1.5 text-white transition hover:bg-white/10"
                aria-label="Pesan"
              >
                <Send className="h-6 w-6" strokeWidth={isChat ? 2.5 : 1.8} />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg p-1.5 text-[#A8A8A8] transition hover:bg-white/10 hover:text-[#FF3040]"
                aria-label="Keluar"
              >
                <LogOut className="h-5 w-5" strokeWidth={1.8} />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-[#0095F6] px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              Masuk
            </Link>
          )}
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-around border-t border-[#262626] bg-black/95 px-2 backdrop-blur md:hidden"
        aria-label="Navigasi bawah"
      >
        <Link to="/" className="p-2 text-white" aria-label="Beranda">
          <Home className="h-6 w-6" strokeWidth={isHome ? 2.5 : 1.8} />
        </Link>

        <button
          type="button"
          onClick={handleCreateClick}
          className="p-2 text-white"
          aria-label="Buat postingan"
        >
          <PlusSquare className="h-6 w-6" strokeWidth={1.8} />
        </button>

        {user && (
          <Link to="/chat" className="p-2 text-white" aria-label="Pesan">
            <Send className="h-6 w-6" strokeWidth={isChat ? 2.5 : 1.8} />
          </Link>
        )}

        {user ? (
          <Link to="/profile" className="p-2" aria-label="Profil">
            <div className={`rounded-full p-[1.5px] ${isProfile ? 'ring-2 ring-white' : ''}`}>
              <Avatar src={user.avatar_url} name={user.fullname} size="xs" />
            </div>
          </Link>
        ) : (
          <Link to="/login" className="p-2 text-white" aria-label="Masuk">
            <LogIn className="h-6 w-6" strokeWidth={1.8} />
          </Link>
        )}
      </nav>
    </>
  )
}
