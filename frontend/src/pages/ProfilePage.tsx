import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  Calendar,
  Camera,
  Grid3X3,
  Heart,
  MapPin,
  MessageCircle,
  Send,
  X,
} from 'lucide-react'
import { postApi, profileApi } from '../api/endpoints'
import { Avatar } from '../components/Avatar'
import { PostCard } from '../components/PostCard'
import { useAuth } from '../context/AuthContext'
import type { Post, UserProfile } from '../types'
import { getTextCardGradient } from '../utils/formatTime'

interface ProfilePageProps {
  newPost?: Post | null
}

export function ProfilePage({ newPost }: ProfilePageProps) {
  const { username: routeUsername } = useParams<{ username?: string }>()
  const { user, loading: authLoading, updateUser } = useAuth()

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Modals
  const [editOpen, setEditOpen] = useState(false)
  const [activePost, setActivePost] = useState<Post | null>(null)

  // Edit form state
  const [fullname, setFullname] = useState('')
  const [birthday, setBirthday] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [bio, setBio] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  const isOwnProfile = Boolean(
    user && (!routeUsername || routeUsername.toLowerCase() === user.username.toLowerCase())
  )

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoadingProfile(true)
      setNotFound(false)

      try {
        let targetProfile: UserProfile | null = null
        if (routeUsername && (!user || routeUsername.toLowerCase() !== user.username.toLowerCase())) {
          const res = await profileApi.getByUsername(routeUsername)
          targetProfile = res.profile
        } else if (user) {
          targetProfile = user
        }

        if (cancelled) return
        setProfile(targetProfile)

        if (targetProfile) {
          const feedRes = await postApi.listFeed(100, 0)
          if (!cancelled) {
            setPosts(feedRes.posts.filter((p) => p.user_id === targetProfile!.id))
          }
        }
      } catch {
        if (!cancelled) {
          setNotFound(true)
          setProfile(null)
        }
      } finally {
        if (!cancelled) setLoadingProfile(false)
      }
    }

    if (!authLoading) {
      load()
    }

    return () => {
      cancelled = true
    }
  }, [routeUsername, user, authLoading])

  useEffect(() => {
    if (!newPost || !profile || newPost.user_id !== profile.id) return
    setPosts((prev) => (prev.some((p) => p.id === newPost.id) ? prev : [newPost, ...prev]))
  }, [newPost, profile])

  const openEditModal = () => {
    if (!user) return
    setFullname(user.fullname ?? '')
    setBirthday(user.birthday ?? '')
    setAvatarUrl(user.avatar_url ?? '')
    setBio(user.bio ?? '')
    setAddress(user.address ?? '')
    setFeedback('')
    setError('')
    setEditOpen(true)
  }

  const totalLikes = useMemo(
    () => posts.reduce((acc, p) => acc + p.like_count, 0),
    [posts]
  )

  if (authLoading || loadingProfile) {
    return (
      <div className="mx-auto max-w-[935px] px-4 py-10">
        <div className="flex animate-pulse flex-col items-center gap-8 sm:flex-row sm:items-start">
          <div className="h-28 w-28 rounded-full bg-[#262626] sm:h-36 sm:w-36" />
          <div className="flex-1 space-y-3">
            <div className="h-6 w-40 rounded bg-[#262626]" />
            <div className="h-4 w-56 rounded bg-[#1c1c1c]" />
            <div className="h-4 w-72 rounded bg-[#1c1c1c]" />
          </div>
        </div>
      </div>
    )
  }

  if (!routeUsername && !user) {
    return <Navigate to="/login" replace />
  }

  if (notFound || !profile) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-xl font-semibold text-[#F5F5F5]">Pengguna tidak ditemukan</h1>
        <p className="mt-2 text-sm text-[#A8A8A8]">
          Profil @{routeUsername} tidak tersedia atau tautan mungkin salah.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-[#0095F6] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1877F2]"
        >
          Kembali ke Beranda
        </Link>
      </div>
    )
  }

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback('')
    setError('')
    try {
      const res = await profileApi.updateMe({
        fullname,
        birthday: birthday || undefined,
        avatar_url: avatarUrl,
        bio,
        address,
      })
      updateUser(res.user)
      setProfile(res.user)
      setFeedback('Profil berhasil diperbarui.')
      window.setTimeout(() => setEditOpen(false), 600)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui profil')
    } finally {
      setSaving(false)
    }
  }

  const handlePostUpdated = (updated: Post) => {
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    setActivePost((prev) => (prev && prev.id === updated.id ? updated : prev))
  }

  const handlePostDeleted = (postId: number) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId))
    setActivePost(null)
  }

  return (
    <div className="mx-auto max-w-[935px] px-4 pt-8 pb-16">
      {/* Instagram Profile Header */}
      <header className="flex flex-col items-center gap-6 pb-8 sm:flex-row sm:items-start sm:gap-14 sm:px-6">
        <Avatar src={profile.avatar_url} name={profile.fullname} size="xl" ring />

        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <h1 className="text-xl font-normal text-[#F5F5F5]">{profile.username}</h1>

            {isOwnProfile ? (
              <button
                type="button"
                onClick={openEditModal}
                className="rounded-lg bg-[#363636] px-4 py-1.5 text-sm font-semibold text-[#F5F5F5] transition hover:bg-[#474747]"
              >
                Edit profil
              </button>
            ) : user ? (
              <Link
                to={`/chat?user=${profile.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0095F6] px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-[#1877F2]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Kirim pesan</span>
              </Link>
            ) : null}
          </div>

          {/* Stats row */}
          <div className="mt-5 flex items-center justify-center gap-7 text-sm sm:justify-start">
            <div>
              <span className="font-semibold text-[#F5F5F5]">{posts.length}</span>{' '}
              <span className="text-[#A8A8A8]">kiriman</span>
            </div>
            <div>
              <span className="font-semibold text-[#F5F5F5]">
                {totalLikes.toLocaleString('id-ID')}
              </span>{' '}
              <span className="text-[#A8A8A8]">suka</span>
            </div>
          </div>

          {/* Bio & metadata */}
          <div className="mt-4 space-y-1 text-sm">
            <p className="font-semibold text-[#F5F5F5]">{profile.fullname}</p>
            {profile.bio && (
              <p className="whitespace-pre-wrap text-[#F5F5F5]/90">{profile.bio}</p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1 text-xs text-[#A8A8A8] sm:justify-start">
              {profile.address && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.address}
                </span>
              )}
              {profile.birthday && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(profile.birthday).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Tab Divider */}
      <div className="border-t border-[#262626]">
        <div className="flex justify-center">
          <div className="-mt-px inline-flex items-center gap-1.5 border-t border-white px-4 py-3 text-xs font-semibold tracking-widest text-white uppercase">
            <Grid3X3 className="h-3.5 w-3.5" />
            <span>Postingan</span>
          </div>
        </div>
      </div>

      {/* 3-Column Post Grid */}
      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F5F5F5] text-[#F5F5F5]">
            <Camera className="h-7 w-7 stroke-[1.5]" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-[#F5F5F5]">Belum Ada Postingan</h2>
          <p className="mt-1 text-sm text-[#A8A8A8]">
            {isOwnProfile
              ? 'Klik tombol Buat di menu untuk membagikan postingan pertama Anda.'
              : `@${profile.username} belum membagikan postingan.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
          {posts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => setActivePost(post)}
              className="group relative aspect-square overflow-hidden bg-[#121212] text-left focus:outline-none"
            >
              {post.media_url ? (
                <img
                  src={post.media_url}
                  alt={post.description}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : (
                <div
                  className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${getTextCardGradient(post.id)} p-3 sm:p-5`}
                >
                  <p className="line-clamp-4 text-center text-xs leading-snug font-medium text-[#F5F5F5] sm:text-sm">
                    {post.description}
                  </p>
                </div>
              )}

              {/* Instagram Hover Overlay */}
              <div className="absolute inset-0 flex items-center justify-center gap-5 bg-black/55 opacity-0 transition group-hover:opacity-100">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                  <Heart className="h-4 w-4 fill-white" />
                  {post.like_count}
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                  <MessageCircle className="h-4 w-4 fill-white" />
                  {post.comment_count}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Post Detail Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setActivePost(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Detail postingan"
        >
          <button
            type="button"
            onClick={() => setActivePost(null)}
            className="fixed top-4 right-4 rounded-full p-2 text-white transition hover:bg-white/10"
            aria-label="Tutup"
          >
            <X className="h-6 w-6" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-ig-modal max-h-[90vh] w-full max-w-[500px] overflow-y-auto rounded-xl border border-[#262626] bg-black px-4 py-2 shadow-2xl"
          >
            <PostCard
              post={activePost}
              onUpdated={handlePostUpdated}
              onDeleted={handlePostDeleted}
            />
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editOpen && isOwnProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setEditOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Edit profil"
        >
          <form
            onSubmit={handleSaveProfile}
            onClick={(e) => e.stopPropagation()}
            className="animate-ig-modal max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#363636] bg-[#262626] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#363636] px-4 py-3">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="text-sm text-[#A8A8A8] transition hover:text-white"
              >
                Batal
              </button>
              <h2 className="text-base font-semibold text-[#F5F5F5]">Edit profil</h2>
              <button
                type="submit"
                disabled={saving}
                className="text-sm font-semibold text-[#0095F6] transition hover:text-white disabled:opacity-40"
              >
                {saving ? 'Menyimpan...' : 'Selesai'}
              </button>
            </div>

            <div className="space-y-4 p-5">
              {/* Mini Avatar Preview */}
              <div className="flex items-center gap-4 rounded-xl bg-[#121212] p-3.5">
                <Avatar src={avatarUrl} name={fullname || profile.fullname} size="lg" ring />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#F5F5F5]">
                    {profile.username}
                  </p>
                  <p className="truncate text-xs text-[#A8A8A8]">{profile.email}</p>
                </div>
              </div>

              {feedback && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                  {feedback}
                </div>
              )}
              {error && (
                <div className="rounded-lg border border-[#FF3040]/40 bg-[#FF3040]/10 px-3 py-2 text-xs text-[#FF6B76]">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A8A8A8]">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  className="w-full rounded-lg border border-[#363636] bg-[#121212] px-3 py-2 text-sm text-[#F5F5F5] focus:border-[#A8A8A8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A8A8A8]">
                  URL Foto Profil
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-[#363636] bg-[#121212] px-3 py-2 text-sm text-[#F5F5F5] placeholder-[#737373] focus:border-[#A8A8A8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#A8A8A8]">Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Ceritakan singkat tentang diri Anda..."
                  className="w-full resize-none rounded-lg border border-[#363636] bg-[#121212] px-3 py-2 text-sm text-[#F5F5F5] placeholder-[#737373] focus:border-[#A8A8A8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#A8A8A8]">
                    Alamat
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Kota, Negara"
                    className="w-full rounded-lg border border-[#363636] bg-[#121212] px-3 py-2 text-sm text-[#F5F5F5] placeholder-[#737373] focus:border-[#A8A8A8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#A8A8A8]">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                    className="w-full rounded-lg border border-[#363636] bg-[#121212] px-3 py-2 text-sm text-[#F5F5F5] focus:border-[#A8A8A8] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
