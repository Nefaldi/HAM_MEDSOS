import { useEffect, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { Send } from 'lucide-react'
import { chatApi, profileApi } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'
import type { ChatMessage, UserSummary } from '../types'

export function ChatPage() {
  const { user, loading } = useAuth()
  const [users, setUsers] = useState<UserSummary[]>([])
  const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (!user) return
    profileApi.listUsers().then((res) => {
      setUsers(res.users)
      if (res.users.length > 0) {
        setSelectedUser((prev) => prev ?? res.users[0])
      }
    })
  }, [user])

  useEffect(() => {
    if (!user || !selectedUser) return
    chatApi.listConversation(selectedUser.id).then((res) => setMessages(res.chats))
  }, [user, selectedUser])

  if (loading) return <p className="text-center text-sm text-slate-500">Memuat...</p>
  if (!user) return <Navigate to="/login" replace />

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
    <div className="grid min-h-[480px] grid-cols-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs sm:grid-cols-3">
      <aside className="border-b border-slate-200 sm:border-r sm:border-b-0">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-800">
          Pengguna
        </div>
        {users.length === 0 ? (
          <p className="p-4 text-xs text-slate-500">Belum ada pengguna lain.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {users.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  onClick={() => setSelectedUser(u)}
                  className={`w-full px-4 py-3 text-left transition ${
                    selectedUser?.id === u.id ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50'
                  }`}
                >
                  <p className="text-sm font-semibold">{u.fullname}</p>
                  <p className="text-xs text-slate-500">@{u.username}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>

      <section className="flex flex-col sm:col-span-2">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-800">
          {selectedUser ? `Chat dengan @${selectedUser.username}` : 'Pilih pengguna'}
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {!selectedUser ? (
            <p className="text-sm text-slate-500">Pilih pengguna di samping untuk memulai chat.</p>
          ) : messages.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada pesan. Mulai percakapan!</p>
          ) : (
            messages.map((m) => {
              const isMine = m.sender_id === user.id
              return (
                <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[75%] rounded-xl px-3.5 py-2 text-sm ${
                      isMine ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    <p>{m.message}</p>
                    <p
                      className={`mt-1 text-[10px] ${
                        isMine ? 'text-indigo-200' : 'text-slate-400'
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
        </div>

        {selectedUser && (
          <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-200 p-3">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tulis pesan..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !text.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>Kirim</span>
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
