import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { KeyRound, LogIn } from 'lucide-react'
import { authApi } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'

interface DemoAccount {
  label: string
  username: string
  password: string
  note: string
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    label: 'Akun Demo',
    username: 'demo',
    password: 'demo123',
    note: 'Coba semua fitur utama',
  },
  {
    label: 'Ilham Arifin',
    username: 'ilham_arifin',
    password: 'password',
    note: 'Akun ke-2 untuk tes chat & komentar',
  },
]

export function LoginPage() {
  const { setAuth } = useAuth()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [demoLoading, setDemoLoading] = useState<string | null>(null)

  const performLogin = async (loginIdentifier: string, loginPassword: string) => {
    setError('')
    const res = await authApi.login({
      identifier: loginIdentifier,
      password: loginPassword,
    })
    setAuth(res.token, res.user)
    navigate('/')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await performLogin(identifier, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal')
    } finally {
      setSubmitting(false)
    }
  }

  const handleFillDemo = (account: DemoAccount) => {
    setIdentifier(account.username)
    setPassword(account.password)
    setError('')
  }

  const handleQuickDemoLogin = async (account: DemoAccount) => {
    setIdentifier(account.username)
    setPassword(account.password)
    setDemoLoading(account.username)
    try {
      await performLogin(account.username, account.password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login akun demo gagal')
    } finally {
      setDemoLoading(null)
    }
  }

  const isBusy = submitting || demoLoading !== null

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
            disabled={isBusy}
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

      {/* Kartu Akun Demo */}
      <div className="mt-3 w-full max-w-[350px] border border-[#262626] bg-black px-5 py-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F5F5F5]">
            <KeyRound className="h-3.5 w-3.5 text-[#0095F6]" />
            <span>Akun Demo</span>
          </div>
          <span className="rounded-full bg-[#0095F6]/15 px-2 py-0.5 text-[10px] font-semibold text-[#0095F6]">
            Akses Cepat
          </span>
        </div>

        <div className="space-y-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <div
              key={acc.username}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#262626] bg-[#121212] px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#F5F5F5]">{acc.label}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[#A8A8A8]">
                  {acc.username} / {acc.password}
                </p>
                <p className="mt-0.5 truncate text-[10px] text-[#737373]">{acc.note}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleFillDemo(acc)}
                  className="rounded-md bg-[#262626] px-2.5 py-1.5 text-[11px] font-semibold text-[#F5F5F5] transition hover:bg-[#363636] disabled:opacity-50"
                >
                  Isi
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleQuickDemoLogin(acc)}
                  className="inline-flex items-center gap-1 rounded-md bg-[#0095F6] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#1877F2] disabled:opacity-50"
                >
                  <LogIn className="h-3 w-3" />
                  <span>{demoLoading === acc.username ? '...' : 'Masuk'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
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
