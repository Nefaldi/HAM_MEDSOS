import { useEffect, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { profileApi } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'

export function ProfilePage() {
  const { user, loading, updateUser } = useAuth()
  const [fullname, setFullname] = useState('')
  const [birthday, setBirthday] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [bio, setBio] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    setFullname(user.fullname ?? '')
    setBirthday(user.birthday ?? '')
    setAvatarUrl(user.avatar_url ?? '')
    setBio(user.bio ?? '')
    setAddress(user.address ?? '')
  }, [user])

  if (loading) return <p className="text-center text-sm text-slate-500">Memuat profil...</p>
  if (!user) return <Navigate to="/login" replace />

  const handleSubmit = async (e: FormEvent) => {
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
      setFeedback('Profil berhasil diperbarui.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui profil')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">
          {user.fullname.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">{user.fullname}</h1>
          <p className="text-sm text-slate-500">
            @{user.username} {user.email ? `· ${user.email}` : ''}
          </p>
        </div>
      </div>

      {feedback && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {feedback}
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Nama Lengkap</label>
          <input
            type="text"
            required
            value={fullname}
            onChange={(e) => setFullname(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Tanggal Lahir</label>
          <input
            type="date"
            value={birthday}
            onChange={(e) => setBirthday(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">URL Foto Profil</label>
          <input
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Alamat</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </form>
    </div>
  )
}
