import { useState, type FormEvent } from 'react'
import { Heart, MessageSquare, Send, Trash2 } from 'lucide-react'
import { postApi } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'
import type { Comment, Post } from '../types'

interface PostCardProps {
  post: Post
  onUpdated: (post: Post) => void
  onDeleted: (postId: number) => void
}

export function PostCard({ post, onUpdated, onDeleted }: PostCardProps) {
  const { user } = useAuth()
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)

  const handleToggleLike = async () => {
    if (!user) return
    try {
      const res = await postApi.toggleLike(post.id)
      onUpdated({ ...post, is_liked: res.liked, like_count: res.like_count })
    } catch {
      // handled silently for starter template
    }
  }

  const handleToggleComments = async () => {
    const next = !showComments
    setShowComments(next)
    if (next && comments.length === 0) {
      setLoadingComments(true)
      try {
        const res = await postApi.listComments(post.id)
        setComments(res.comments)
      } finally {
        setLoadingComments(false)
      }
    }
  }

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || !commentText.trim()) return

    setSubmittingComment(true)
    try {
      const res = await postApi.createComment(post.id, commentText.trim())
      setComments((prev) => [...prev, res.comment])
      setCommentText('')
      onUpdated({ ...post, comment_count: post.comment_count + 1 })
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Hapus postingan ini?')) return
    await postApi.remove(post.id)
    onDeleted(post.id)
  }

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
            {post.fullname.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{post.fullname}</p>
            <p className="text-xs text-slate-500">
              @{post.username} · {new Date(post.created_at).toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        {user && user.id === post.user_id && (
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            title="Hapus postingan"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <p className="mt-3 whitespace-pre-wrap text-slate-800">{post.description}</p>

      {post.media_url && (
        <img
          src={post.media_url}
          alt="Media postingan"
          className="mt-3 max-h-96 w-full rounded-lg border border-slate-100 object-cover"
        />
      )}

      <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={handleToggleLike}
          disabled={!user}
          className={`inline-flex items-center gap-1.5 text-sm font-medium transition ${
            post.is_liked ? 'text-rose-600' : 'text-slate-600 hover:text-rose-600'
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <Heart className={`h-4 w-4 ${post.is_liked ? 'fill-current' : ''}`} />
          <span>{post.like_count}</span>
        </button>

        <button
          type="button"
          onClick={handleToggleComments}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <MessageSquare className="h-4 w-4" />
          <span>{post.comment_count} Komentar</span>
        </button>
      </div>

      {showComments && (
        <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
          {loadingComments ? (
            <p className="text-xs text-slate-500">Memuat komentar...</p>
          ) : comments.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada komentar.</p>
          ) : (
            <ul className="space-y-2">
              {comments.map((c) => (
                <li key={c.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">@{c.username}</span>
                    <span>{new Date(c.created_at).toLocaleString('id-ID')}</span>
                  </div>
                  <p className="mt-1 text-slate-800">{c.comment}</p>
                </li>
              ))}
            </ul>
          )}

          {user && (
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Tulis komentar..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingComment || !commentText.trim()}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Kirim</span>
              </button>
            </form>
          )}
        </div>
      )}
    </article>
  )
}
