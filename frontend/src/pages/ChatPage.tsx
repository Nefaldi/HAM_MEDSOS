import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Send } from 'lucide-react'
import { chatApi, profileApi } from '../api/endpoints'
import { Avatar } from '../components/Avatar'
import { useAuth } from '../context/AuthContext'
import type { ChatMessage, UserSummary } from '../types'

export function ChatPage() {
  const { user, loading } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [users, setUsers] = useState<UserSummary[]>([])
  const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null)
  const [mobileShowThread, setMobileShowThread] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const requestedUserId = Number(searchParams.get('user') || 0)

  useEffect(() => {
    if (!user) return
    profileApi.listUsers().then((res) => {
      setUsers(res.users)
      if (res.users.length === 0) return

      if (requestedUserId > 0) {
        const match = res.users.find((u) => u.id === requestedUserId)
        if (match) {
          setSelectedUser(match)
          setMobileShowThread(true)
          return
        }
      }
      setSelectedUser((prev) => prev ?? res.users[0])
    })
  }, [user, requestedUserId])

  useEffect(() => {
    if (!user || !selectedUser) return
    chatApi.listConversation(selectedUser.id).then((res) => setMessages(res.chats))
  }, [user, selectedUser])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, selectedUser?.id])

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-sm text-[#A8A8A8]">
        Memuat pesan...
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />

  const handleSelectUser = (u: UserSummary) => {
    setSelectedUser(u)
    setMobileShowThread(true)
    setSearchParams({ user: String(u.id) }, { replace: true })
  }

  const handleSend = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedUser || !text.trim()) return

    setSending(true)
    try {
      const res = await chatApi.send(selectedUser.id, text.trim())
      setMessages((prev) => [...prev, res.chat])
      setText('')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-7rem)] bg-black md:h-screen">
      {/* Left Conversations List */}
      <aside
        className={`w-full shrink-0 flex-col border-r border-[#262626] md:flex md:w-[320px] xl:w-[360px] ${
          mobileShowThread ? 'hidden' : 'flex'
        }`}
      >
        <div className="border-b border-[#262626] px-5 py-4">
          <h1 className="text-lg font-bold text-[#F5F5F5]">{user.username}</h1>
          <p className="mt-0.5 text-xs font-semibold text-[#A8A8A8]">Pesan</p>
        </div>

        {users.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center text-sm text-[#A8A8A8]">
            Belum ada pengguna lain untuk diajak chat.
          </div>
        ) : (
          <ul className="flex-1 overflow-y-auto py-1">
            {users.map((u) => {
              const active = selectedUser?.id === u.id
              return (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectUser(u)}
                    className={`flex w-full items-center gap-3 px-5 py-3 text-left transition ${
                      active ? 'bg-[#1A1A1A]' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <Avatar src={u.avatar_url} name={u.fullname} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#F5F5F5]">
                        {u.fullname}
                      </p>
                      <p className="truncate text-xs text-[#A8A8A8]">@{u.username}</p>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </aside>

      {/* Right Chat Thread */}
      <section
        className={`flex-1 flex-col bg-black ${
          mobileShowThread ? 'flex' : 'hidden md:flex'
        }`}
      >
        {selectedUser ? (
          <>
            {/* Thread Header */}
            <div className="flex items-center justify-between border-b border-[#262626] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileShowThread(false)}
                  className="rounded-full p-1.5 text-[#F5F5F5] transition hover:bg-white/10 md:hidden"
                  aria-label="Kembali ke daftar pesan"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <Link
                  to={`/u/${selectedUser.username}`}
                  className="flex items-center gap-3"
                >
                  <Avatar src={selectedUser.avatar_url} name={selectedUser.fullname} size="sm" ring />
                  <div>
                    <p className="text-sm font-semibold text-[#F5F5F5] hover:underline">
                      {selectedUser.fullname}
                    </p>
                    <p className="text-xs text-[#A8A8A8]">@{selectedUser.username}</p>
                  </div>
                </Link>
              </div>

              <Link
                to={`/u/${selectedUser.username}`}
                className="rounded-lg bg-[#262626] px-3 py-1.5 text-xs font-semibold text-[#F5F5F5] transition hover:bg-[#363636]"
              >
                Lihat profil
              </Link>
            </div>

            {/* Messages Area */}
            <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-5 sm:px-6">
              {/* Partner mini intro */}
              <div className="mb-6 flex flex-col items-center py-4 text-center">
                <Avatar src={selectedUser.avatar_url} name={selectedUser.fullname} size="lg" ring />
                <p className="mt-3 text-base font-semibold text-[#F5F5F5]">
                  {selectedUser.fullname}
                </p>
                <p className="text-xs text-[#A8A8A8]">@{selectedUser.username} · HamGram</p>
              </div>

              {messages.length === 0 ? (
                <p className="text-center text-xs text-[#A8A8A8]">
                  Belum ada pesan. Mulailah percakapan dengan @{selectedUser.username}!
                </p>
              ) : (
                messages.map((m) => {
                  const isMine = m.sender_id === user.id
                  return (
                    <div
                      key={m.id}
                      className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMine && (
                        <Avatar
                          src={selectedUser.avatar_url}
                          name={selectedUser.fullname}
                          size="xs"
                        />
                      )}
                      <div
                        className={`max-w-[75%] rounded-[20px] px-4 py-2 text-sm leading-relaxed ${
                          isMine
                            ? 'rounded-br-md bg-[#3797F0] text-white'
                            : 'rounded-bl-md bg-[#262626] text-[#F5F5F5]'
                        }`}
                      >
                        <p className="break-words whitespace-pre-wrap">{m.message}</p>
                        <p
                          className={`mt-1 text-right text-[10px] ${
                            isMine ? 'text-white/75' : 'text-[#A8A8A8]'
                          }`}
                        >
                          {new Date(m.sent_at).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Pill Input Bar */}
            <form onSubmit={handleSend} className="border-t border-[#262626] p-3 sm:px-5 sm:py-4">
              <div className="flex items-center gap-2 rounded-full border border-[#363636] bg-black px-4 py-2 focus-within:border-[#737373]">
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Kirim pesan..."
                  className="flex-1 bg-transparent text-sm text-[#F5F5F5] placeholder-[#8E8E8E] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#0095F6] transition hover:text-white disabled:opacity-35"
                >
                  <Send className="h-4 w-4 sm:hidden" />
                  <span className="hidden sm:inline">{sending ? '...' : 'Kirim'}</span>
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#F5F5F5] text-[#F5F5F5]">
              <MessageCircle className="h-10 w-10 stroke-[1.5]" />
            </div>
            <h2 className="mt-4 text-lg font-medium text-[#F5F5F5]">Pesan Anda</h2>
            <p className="mt-1 text-sm text-[#A8A8A8]">
              Pilih pengguna di sebelah kiri untuk mulai berkirim pesan pribadi.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
