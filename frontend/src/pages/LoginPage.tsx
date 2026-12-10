import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { setAuth } = useAuth()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await authApi.login({ identifier, password })
      setAuth(res.token, res.user)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-4 py-10">
      <div className="w-full max-w-[350px] border border-[#262626] bg-black px-9 py-10">
        <Link to="/" className="mb-8 block text-center">
          <span className="ig-wordmark text-[48px] leading-none text-white">HamGram</span>
        </Link>

        {error && (
          <div className="mb-4 rounded-md border border-[#FF3040]/40 bg-[#FF3040]/10 px-3 py-2 text-center text-xs text-[#FF6B76]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-2.5">
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Nama pengguna atau email"
            aria-label="Username atau Email"
            className="w-full rounded-[4px] border border-[#363636] bg-[#121212] px-3 py-2.5 text-xs text-[#F5F5F5] placeholder-[#8E8E8E] focus:border-[#A8A8A8] focus:outline-none"
          />

          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Kata sandi"
            aria-label="Kata sandi"
            className="w-full rounded-[4px] border border-[#363636] bg-[#121212] px-3 py-2.5 text-xs text-[#F5F5F5] placeholder-[#8E8E8E] focus:border-[#A8A8A8] focus:outline-none"
          />

          <button
            type="submit"
            disabled={submitting}
            className="!mt-4 w-full rounded-lg bg-[#0095F6] py-2 text-sm font-semibold text-white transition hover:bg-[#1877F2] disabled:opacity-50"
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-4">
          <div className="h-px flex-1 bg-[#262626]" />
          <span className="text-xs font-semibold text-[#A8A8A8]">ATAU</span>
          <div className="h-px flex-1 bg-[#262626]" />
        </div>

        <p className="text-center text-xs text-[#A8A8A8]">
          Lihat feed publik tanpa masuk?{' '}
          <Link to="/" className="font-semibold text-[#F5F5F5] hover:underline">
            Buka Beranda
          </Link>
        </p>
      </div>

      <div className="mt-3 w-full max-w-[350px] border border-[#262626] bg-black py-5 text-center text-sm text-[#F5F5F5]">
        Belum punya akun?{' '}
        <Link to="/register" className="font-semibold text-[#0095F6] hover:text-white">
          Buat akun
        </Link>
      </div>
    </div>
  )
}
