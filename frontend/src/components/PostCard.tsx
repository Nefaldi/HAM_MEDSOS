import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
  Trash2,
} from 'lucide-react'
import { postApi } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'
import type { Comment, Post } from '../types'
import { formatRelativeTime, getTextCardGradient } from '../utils/formatTime'
import { Avatar } from './Avatar'

interface PostCardProps {
  post: Post
  onUpdated: (post: Post) => void
  onDeleted: (postId: number) => void
}

export function PostCard({ post, onUpdated, onDeleted }: PostCardProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const commentInputRef = useRef<HTMLInputElement>(null)

  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [heartBurst, setHeartBurst] = useState(false)
  const [saved, setSaved] = useState(false)
  const [imgFailed, setImgFailed] = useState(false)

  const hasImage = Boolean(post.media_url && post.media_url.trim() && !imgFailed)

  const handleToggleLike = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    try {
      const res = await postApi.toggleLike(post.id)
      onUpdated({ ...post, is_liked: res.liked, like_count: res.like_count })
    } catch {
      // ignore transient network errors
    }
  }

  const handleDoubleClickMedia = async () => {
    setHeartBurst(false)
    requestAnimationFrame(() => setHeartBurst(true))
    window.setTimeout(() => setHeartBurst(false), 850)

    if (!user) return
    if (!post.is_liked) {
      await handleToggleLike()
    }
  }

  const loadCommentsIfNeeded = async () => {
    if (comments.length > 0) return
    setLoadingComments(true)
    try {
      const res = await postApi.listComments(post.id)
      setComments(res.comments)
    } finally {
      setLoadingComments(false)
    }
  }

  const handleToggleComments = async () => {
    const next = !showComments
    setShowComments(next)
    if (next) {
      await loadCommentsIfNeeded()
    }
  }

  const handleCommentIconClick = async () => {
    if (!showComments) {
      setShowComments(true)
      await loadCommentsIfNeeded()
    }
    commentInputRef.current?.focus()
  }

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || !commentText.trim()) return

    setSubmittingComment(true)
    try {
      const res = await postApi.createComment(post.id, commentText.trim())
      setComments((prev) => [...prev, res.comment])
      setShowComments(true)
      setCommentText('')
      onUpdated({ ...post, comment_count: post.comment_count + 1 })
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleDelete = async () => {
    setMenuOpen(false)
    if (!confirm('Hapus postingan ini?')) return
    await postApi.remove(post.id)
    onDeleted(post.id)
  }

  const isOwner = Boolean(user && user.id === post.user_id)

  return (
    <article className="border-b border-[#262626] pb-4">
      {/* Header */}
      <div className="flex items-center justify-between py-3">
        <div className="flex items-center gap-3">
          <Link to={`/u/${post.username}`} aria-label={`Profil ${post.username}`}>
            <Avatar src={post.avatar_url} name={post.fullname} size="sm" ring />
          </Link>
          <div className="flex items-center gap-1.5 text-sm leading-tight">
            <Link
              to={`/u/${post.username}`}
              className="font-semibold text-[#F5F5F5] transition hover:text-[#A8A8A8]"
            >
              {post.username}
            </Link>
            <span className="text-[#A8A8A8]">•</span>
            <time
              dateTime={post.created_at}
              title={new Date(post.created_at).toLocaleString('id-ID')}
              className="text-xs text-[#A8A8A8]"
            >
              {formatRelativeTime(post.created_at)}
            </time>
          </div>
        </div>

        {isOwner && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="rounded-full p-1.5 text-[#F5F5F5] transition hover:bg-white/10"
              aria-label="Opsi postingan"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-[#363636] bg-[#262626] py-1 shadow-xl">
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium text-[#FF3040] transition hover:bg-white/5"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Hapus postingan</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Media / Typographic Visual Card */}
      <div
        onDoubleClick={handleDoubleClickMedia}
        className="relative cursor-pointer select-none overflow-hidden rounded-[4px] border border-[#262626] bg-[#0A0A0A]"
        title="Klik dua kali untuk menyukai"
      >
        {hasImage ? (
          <img
            src={post.media_url}
            alt={`Postingan ${post.username}`}
            onError={() => setImgFailed(true)}
            className="max-h-[585px] w-full bg-black object-cover"
          />
        ) : (
          <div
            className={`flex min-h-[290px] w-full flex-col justify-between bg-gradient-to-br ${getTextCardGradient(post.id)} px-7 py-8 sm:min-h-[340px]`}
          >
            <div className="text-[11px] font-medium tracking-widest text-[#A8A8A8]/70 uppercase">
              {post.fullname}
            </div>
            <p className="my-5 whitespace-pre-wrap text-lg leading-relaxed font-medium text-[#F5F5F5] sm:text-[21px]">
              {post.description}
            </p>
            <div className="flex items-center justify-between text-xs text-[#A8A8A8]/80">
              <span>@{post.username}</span>
              <span className="ig-wordmark text-lg text-white/40">HamGram</span>
            </div>
          </div>
        )}

        {/* Double-click heart burst overlay */}
        {heartBurst && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Heart
              className="animate-ig-heart h-24 w-24 fill-white text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]"
              strokeWidth={1.5}
            />
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleToggleLike}
            className={`transition active:scale-90 ${
              post.is_liked ? 'text-[#FF3040]' : 'text-[#F5F5F5] hover:text-[#A8A8A8]'
            }`}
            aria-label={post.is_liked ? 'Batal suka' : 'Suka'}
          >
            <Heart
              className={`h-6 w-6 ${post.is_liked ? 'fill-current' : ''}`}
              strokeWidth={1.9}
            />
          </button>

          <button
            type="button"
            onClick={handleCommentIconClick}
            className="text-[#F5F5F5] transition hover:text-[#A8A8A8] active:scale-90"
            aria-label="Komentar"
          >
            <MessageCircle className="h-6 w-6" strokeWidth={1.9} />
          </button>

          {user && user.id !== post.user_id && (
            <Link
              to={`/chat?user=${post.user_id}`}
              className="text-[#F5F5F5] transition hover:text-[#A8A8A8] active:scale-90"
              aria-label={`Kirim pesan ke ${post.username}`}
              title={`Kirim pesan ke @${post.username}`}
            >
              <Send className="h-[22px] w-[22px]" strokeWidth={1.9} />
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSaved((prev) => !prev)}
          className="text-[#F5F5F5] transition hover:text-[#A8A8A8] active:scale-90"
          aria-label={saved ? 'Hapus dari tersimpan' : 'Simpan'}
        >
          <Bookmark
            className={`h-6 w-6 ${saved ? 'fill-current' : ''}`}
            strokeWidth={1.9}
          />
        </button>
      </div>

      {/* Likes count */}
      <p className="mt-2.5 text-sm font-semibold text-[#F5F5F5]">
        {post.like_count.toLocaleString('id-ID')} suka
      </p>

      {/* Caption (shown below image posts to avoid repeating short text-only cards) */}
      {hasImage && (
        <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#F5F5F5]">
          <Link
            to={`/u/${post.username}`}
            className="mr-1.5 font-semibold text-[#F5F5F5] hover:underline"
          >
            {post.username}
          </Link>
          {post.description}
        </p>
      )}

      {/* View comments toggle */}
      {post.comment_count > 0 && (
        <button
          type="button"
          onClick={handleToggleComments}
          className="mt-1.5 block text-sm text-[#A8A8A8] transition hover:text-[#F5F5F5]"
        >
          {showComments
            ? 'Sembunyikan komentar'
            : `Lihat semua ${post.comment_count} komentar`}
        </button>
      )}

      {/* Comments list */}
      {showComments && (
        <div className="mt-2.5 space-y-2">
          {loadingComments ? (
            <p className="text-xs text-[#A8A8A8]">Memuat komentar...</p>
          ) : comments.length === 0 ? (
            <p className="text-xs text-[#A8A8A8]">Belum ada komentar.</p>
          ) : (
            <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {comments.map((c) => (
                <li key={c.id} className="flex items-start gap-2.5 text-sm">
                  <Link to={`/u/${c.username}`} className="mt-0.5 shrink-0">
                    <Avatar src={c.avatar_url} name={c.fullname} size="xs" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm text-[#F5F5F5]">
                      <Link
                        to={`/u/${c.username}`}
                        className="mr-1.5 font-semibold hover:underline"
                      >
                        {c.username}
                      </Link>
                      {c.comment}
                    </p>
                    <span className="text-[11px] text-[#A8A8A8]">
                      {formatRelativeTime(c.created_at)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Inline Add Comment Bar */}
      {user && (
        <form onSubmit={handleAddComment} className="mt-2.5 flex items-center gap-2">
          <input
            ref={commentInputRef}
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Tambahkan komentar..."
            className="flex-1 bg-transparent py-1 text-sm text-[#F5F5F5] placeholder-[#8E8E8E] focus:outline-none"
          />
          {commentText.trim() && (
            <button
              type="submit"
              disabled={submittingComment}
              className="text-sm font-semibold text-[#0095F6] transition hover:text-white disabled:opacity-40"
            >
              {submittingComment ? '...' : 'Kirim'}
            </button>
          )}
        </form>
      )}
    </article>
  )
}
