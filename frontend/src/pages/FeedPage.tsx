import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { postApi } from '../api/endpoints'
import { PostCard } from '../components/PostCard'
import { useAuth } from '../context/AuthContext'
import type { Post } from '../types'

export function FeedPage() {
  const { user } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [description, setDescription] = useState('')
  const [mediaUrl, setMediaUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)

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

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault()
    if (!description.trim()) return

    setSubmitting(true)
    setError('')
    try {
      const res = await postApi.create({
        description: description.trim(),
        media_url: mediaUrl.trim() || undefined,
      })
      setPosts((prev) => [res.post, ...prev])
      setDescription('')
      setMediaUrl('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat postingan')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {user ? (
        <form
          onSubmit={handleCreatePost}
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={`Apa yang sedang Anda pikirkan, ${user.fullname}?`}
            className="w-full resize-none rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="url"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="URL gambar (opsional)"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting || !description.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Mengirim...' : 'Posting'}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-900">
          Ingin membuat postingan, memberi like, atau chat?{' '}
          <Link to="/login" className="font-semibold underline">
            Masuk
          </Link>{' '}
          atau{' '}
          <Link to="/register" className="font-semibold underline">
            Daftar akun baru
          </Link>
          .
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-center text-sm text-slate-500">Memuat beranda...</p>
      ) : posts.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          Belum ada postingan. Jadilah yang pertama membuat postingan!
        </p>
      ) : (
        <div className="space-y-4">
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
    </div>
  )
}
