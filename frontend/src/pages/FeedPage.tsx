import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PlusSquare } from 'lucide-react'
import { postApi, profileApi } from '../api/endpoints'
import { Avatar } from '../components/Avatar'
import { PostCard } from '../components/PostCard'
import { useAuth } from '../context/AuthContext'
import type { Post, UserSummary } from '../types'

interface FeedPageProps {
  newPost?: Post | null
  onNewPostConsumed?: () => void
  onOpenCreate?: () => void
}

export function FeedPage({ newPost, onNewPostConsumed, onOpenCreate }: FeedPageProps) {
  const { user } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [suggestedUsers, setSuggestedUsers] = useState<UserSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadFeed = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await postApi.listFeed()
      setPosts(res.posts)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat postingan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFeed()
  }, [user?.id])

  useEffect(() => {
    if (!user) {
      setSuggestedUsers([])
      return
    }
    profileApi
      .listUsers()
      .then((res) => setSuggestedUsers(res.users.slice(0, 5)))
      .catch(() => setSuggestedUsers([]))
  }, [user?.id])

  useEffect(() => {
    if (!newPost) return
    setPosts((prev) => (prev.some((p) => p.id === newPost.id) ? prev : [newPost, ...prev]))
    onNewPostConsumed?.()
  }, [newPost, onNewPostConsumed])

  return (
    <div className="mx-auto flex max-w-[935px] justify-center gap-14 px-4 pt-5 pb-12">
      {/* Center Feed Column */}
      <section className="w-full max-w-[470px]">
        {!user && (
          <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#262626] bg-[#121212] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[#F5F5F5]">
                Bergabung di HamGram
              </p>
              <p className="mt-0.5 text-xs text-[#A8A8A8]">
                Masuk untuk membuat postingan, memberi suka, berkomentar, dan berkirim pesan.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg bg-[#0095F6] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1877F2]"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[#262626] px-4 py-1.5 text-xs font-semibold text-[#F5F5F5] transition hover:bg-[#363636]"
              >
                Daftar
              </Link>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-[#FF3040]/40 bg-[#FF3040]/10 px-4 py-3 text-sm text-[#FF6B76]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-6">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse border-b border-[#262626] pb-5">
                <div className="flex items-center gap-3 py-3">
                  <div className="h-8 w-8 rounded-full bg-[#262626]" />
                  <div className="h-3.5 w-28 rounded bg-[#262626]" />
                </div>
                <div className="h-80 w-full rounded bg-[#121212]" />
                <div className="mt-3 h-3.5 w-20 rounded bg-[#262626]" />
                <div className="mt-2 h-3 w-3/4 rounded bg-[#1c1c1c]" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#262626] bg-[#121212] px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#363636] text-[#A8A8A8]">
              <PlusSquare className="h-7 w-7 stroke-[1.5]" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#F5F5F5]">
              Belum ada postingan
            </h2>
            <p className="mt-1 max-w-xs text-sm text-[#A8A8A8]">
              Bagikan momen atau catatan pertama Anda di HamGram.
            </p>
            {user && onOpenCreate && (
              <button
                type="button"
                onClick={onOpenCreate}
                className="mt-5 rounded-lg bg-[#0095F6] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1877F2]"
              >
                Buat postingan pertama
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onUpdated={(updated) =>
                  setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
                }
                onDeleted={(postId) => setPosts((prev) => prev.filter((p) => p.id !== postId))}
              />
            ))}
          </div>
        )}
      </section>

      {/* Right Sidebar (Desktop) */}
      <aside className="hidden w-[319px] shrink-0 pt-3 lg:block">
        <div className="sticky top-8 space-y-6">
          {user && (
            <div className="flex items-center justify-between gap-3">
              <Link to="/profile" className="flex min-w-0 items-center gap-3">
                <Avatar src={user.avatar_url} name={user.fullname} size="md" ring />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#F5F5F5]">
                    {user.username}
                  </p>
                  <p className="truncate text-xs text-[#A8A8A8]">{user.fullname}</p>
                </div>
              </Link>
              <Link
                to="/profile"
                className="shrink-0 text-xs font-semibold text-[#0095F6] transition hover:text-white"
              >
                Profil
              </Link>
            </div>
          )}

          {user && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#A8A8A8]">
                  Pengguna di HamGram
                </span>
                <Link
                  to="/chat"
                  className="text-xs font-semibold text-[#F5F5F5] transition hover:text-[#A8A8A8]"
                >
                  Lihat Pesan
                </Link>
              </div>

              {suggestedUsers.length === 0 ? (
                <p className="text-xs text-[#737373]">
                  Belum ada pengguna lain yang terdaftar.
                </p>
              ) : (
                <ul className="space-y-3">
                  {suggestedUsers.map((u) => (
                    <li key={u.id} className="flex items-center justify-between gap-3">
                      <Link
                        to={`/u/${u.username}`}
                        className="flex min-w-0 items-center gap-3"
                      >
                        <Avatar src={u.avatar_url} name={u.fullname} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#F5F5F5] hover:underline">
                            {u.username}
                          </p>
                          <p className="truncate text-xs text-[#A8A8A8]">{u.fullname}</p>
                        </div>
                      </Link>
                      <Link
                        to={`/chat?user=${u.id}`}
                        className="shrink-0 text-xs font-semibold text-[#0095F6] transition hover:text-white"
                      >
                        Pesan
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <footer className="pt-2 text-[11px] leading-relaxed text-[#737373]">
            <p>HamGram · Instagram Lite Dark Mode</p>
            <p className="mt-1">© 2026 Tugas Akhir Basis Data</p>
          </footer>
        </div>
      </aside>
    </div>
  )
}
