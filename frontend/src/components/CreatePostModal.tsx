import { useEffect, useState, type FormEvent } from 'react'
import { ImagePlus, Link2, Sparkles, X } from 'lucide-react'
import { postApi } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'
import type { Post } from '../types'
import { Avatar } from './Avatar'

interface CreatePostModalProps {
  open: boolean
  onClose: () => void
  onCreated: (post: Post) => void
}

export function CreatePostModal({ open, onClose, onCreated }: CreatePostModalProps) {
  const { user } = useAuth()
  const [description, setDescription] = useState('')
  const [mediaUrl, setMediaUrl] = useState('')
  const [imgError, setImgError] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  useEffect(() => {
    setImgError(false)
  }, [mediaUrl])

  if (!open || !user) return null

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!description.trim()) return

    setSubmitting(true)
    setError('')
    try {
      const res = await postApi.create({
        description: description.trim(),
        media_url: mediaUrl.trim() || undefined,
      })
      onCreated(res.post)
      setDescription('')
      setMediaUrl('')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat postingan')
    } finally {
      setSubmitting(false)
    }
  }

  const hasValidPreview = Boolean(mediaUrl.trim() && !imgError)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Buat postingan baru"
    >
      <button
        type="button"
        onClick={onClose}
        className="fixed top-4 right-4 rounded-full p-2 text-[#F5F5F5] transition hover:bg-white/10"
        aria-label="Tutup modal"
      >
        <X className="h-6 w-6" />
      </button>

      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-ig-modal w-full max-w-3xl overflow-hidden rounded-xl border border-[#363636] bg-[#262626] shadow-2xl"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#363636] px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-[#A8A8A8] transition hover:text-white"
          >
            Batal
          </button>
          <h2 className="text-base font-semibold text-[#F5F5F5]">Buat postingan baru</h2>
          <button
            type="submit"
            disabled={submitting || !description.trim()}
            className="text-sm font-semibold text-[#0095F6] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting ? 'Membagikan...' : 'Bagikan'}
          </button>
        </div>

        {error && (
          <div className="border-b border-[#363636] bg-[#FF3040]/15 px-4 py-2.5 text-sm text-[#FF6B76]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left preview pane */}
          <div className="flex min-h-[260px] items-center justify-center border-b border-[#363636] bg-black md:col-span-7 md:min-h-[420px] md:border-r md:border-b-0">
            {hasValidPreview ? (
              <img
                src={mediaUrl.trim()}
                alt="Preview media"
                onError={() => setImgError(true)}
                className="max-h-[420px] w-full object-contain"
              />
            ) : description.trim() ? (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1c1324] via-[#13131a] to-[#0c1622] p-8 text-center">
                <Sparkles className="mb-3 h-5 w-5 text-[#A8A8A8]/70" />
                <p className="line-clamp-6 max-w-sm whitespace-pre-wrap text-lg leading-relaxed font-medium text-[#F5F5F5]">
                  {description}
                </p>
                <span className="mt-4 text-xs text-[#A8A8A8]">@{user.username}</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 p-8 text-center text-[#A8A8A8]">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#363636] bg-[#121212]">
                  <ImagePlus className="h-8 w-8 stroke-[1.5]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#F5F5F5]">
                    Tulis caption atau tempel URL gambar
                  </p>
                  <p className="mt-1 text-xs text-[#A8A8A8]">
                    Tanpa gambar, postingan tampil sebagai kartu tipografi gelap.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right composer pane */}
          <div className="flex flex-col justify-between bg-[#262626] p-4 md:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Avatar src={user.avatar_url} name={user.fullname} size="sm" />
                <span className="text-sm font-semibold text-[#F5F5F5]">{user.username}</span>
              </div>

              <textarea
                rows={7}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tulis keterangan..."
                maxLength={2200}
                autoFocus
                className="w-full resize-none bg-transparent text-sm leading-relaxed text-[#F5F5F5] placeholder-[#8E8E8E] focus:outline-none"
              />

              <div className="flex items-center justify-between border-t border-[#363636] pt-3 text-xs text-[#8E8E8E]">
                <span>Keterangan</span>
                <span>{description.length}/2.200</span>
              </div>

              <div className="space-y-1.5 border-t border-[#363636] pt-3">
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#A8A8A8]">
                  <Link2 className="h-3.5 w-3.5" />
                  <span>URL Gambar (opsional)</span>
                </label>
                <input
                  type="url"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-lg border border-[#363636] bg-[#121212] px-3 py-2 text-xs text-[#F5F5F5] placeholder-[#737373] focus:border-[#A8A8A8] focus:outline-none"
                />
                {imgError && mediaUrl.trim() && (
                  <p className="text-[11px] text-[#FF6B76]">
                    Gambar gagal dimuat. Pastikan URL mengarah langsung ke file gambar.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 md:hidden">
              <button
                type="submit"
                disabled={submitting || !description.trim()}
                className="w-full rounded-lg bg-[#0095F6] py-2.5 text-sm font-semibold text-white transition hover:bg-[#1877F2] disabled:opacity-40"
              >
                {submitting ? 'Membagikan...' : 'Bagikan'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
