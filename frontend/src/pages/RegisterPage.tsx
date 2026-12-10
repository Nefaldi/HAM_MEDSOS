import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'

export function RegisterPage() {
  const { setAuth } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [fullname, setFullname] = useState('')
  const [birthday, setBirthday] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await authApi.register({
        username,
        email,
        fullname,
        birthday: birthday || undefined,
        password,
      })
      setAuth(res.token, res.user)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registrasi gagal')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-4 py-10">
      <div className="w-full max-w-[350px] border border-[#262626] bg-black px-9 py-9">
        <Link to="/" className="block text-center">
          <span className="ig-wordmark text-[48px] leading-none text-white">HamGram</span>
        </Link>
        <p className="mt-3 mb-6 text-center text-sm font-semibold text-[#A8A8A8]">
          Daftar untuk melihat foto dan catatan dari teman Anda.
        </p>

        {error && (
          <div className="mb-4 rounded-md border border-[#FF3040]/40 bg-[#FF3040]/10 px-3 py-2 text-center text-xs text-[#FF6B76]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-2.5">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            aria-label="Email"
            className="w-full rounded-[4px] border border-[#363636] bg-[#121212] px-3 py-2.5 text-xs text-[#F5F5F5] placeholder-[#8E8E8E] focus:border-[#A8A8A8] focus:outline-none"
          />

          <input
            type="text"
            required
            value={fullname}
            onChange={(e) => setFullname(e.target.value)}
            placeholder="Nama Lengkap"
            aria-label="Nama Lengkap"
            className="w-full rounded-[4px] border border-[#363636] bg-[#121212] px-3 py-2.5 text-xs text-[#F5F5F5] placeholder-[#8E8E8E] focus:border-[#A8A8A8] focus:outline-none"
          />

          <input
            type="text"
            required
            minLength={3}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Nama pengguna"
            aria-label="Username"
            className="w-full rounded-[4px] border border-[#363636] bg-[#121212] px-3 py-2.5 text-xs text-[#F5F5F5] placeholder-[#8E8E8E] focus:border-[#A8A8A8] focus:outline-none"
          />

          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Kata sandi (min. 6 karakter)"
            aria-label="Password"
            className="w-full rounded-[4px] border border-[#363636] bg-[#121212] px-3 py-2.5 text-xs text-[#F5F5F5] placeholder-[#8E8E8E] focus:border-[#A8A8A8] focus:outline-none"
          />

          <div className="pt-1">
            <label className="mb-1 block text-[11px] text-[#A8A8A8]">
              Tanggal Lahir (opsional)
            </label>
            <input
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              className="w-full rounded-[4px] border border-[#363636] bg-[#121212] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#A8A8A8] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="!mt-4 w-full rounded-lg bg-[#0095F6] py-2 text-sm font-semibold text-white transition hover:bg-[#1877F2] disabled:opacity-50"
          >
            {submitting ? 'Mendaftar...' : 'Daftar'}
          </button>
        </form>
      </div>

      <div className="mt-3 w-full max-w-[350px] border border-[#262626] bg-black py-5 text-center text-sm text-[#F5F5F5]">
        Punya akun?{' '}
        <Link to="/login" className="font-semibold text-[#0095F6] hover:text-white">
          Masuk
        </Link>
      </div>
    </div>
  )
}
