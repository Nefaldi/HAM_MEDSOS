import { useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { CreatePostModal } from './components/CreatePostModal'
import { Navbar } from './components/Navbar'
import { AuthProvider } from './context/AuthContext'
import { ChatPage } from './pages/ChatPage'
import { FeedPage } from './pages/FeedPage'
import { LoginPage } from './pages/LoginPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import type { Post } from './types'

function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const [createOpen, setCreateOpen] = useState(false)
  const [createdPost, setCreatedPost] = useState<Post | null>(null)

  const isAuthRoute = location.pathname === '/login' || location.pathname === '/register'

  const handlePostCreated = (post: Post) => {
    setCreatedPost(post)
    if (location.pathname !== '/' && !location.pathname.startsWith('/profile')) {
      navigate('/')
    }
  }

  if (isAuthRoute) {
    return (
      <div className="min-h-screen bg-black text-[#F5F5F5]">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-[#F5F5F5]">
      <Navbar onOpenCreate={() => setCreateOpen(true)} />

      <main className="min-h-screen pb-16 md:pl-[72px] md:pb-0 xl:pl-[244px]">
        <Routes>
          <Route
            path="/"
            element={
              <FeedPage
                newPost={createdPost}
                onNewPostConsumed={() => setCreatedPost(null)}
                onOpenCreate={() => setCreateOpen(true)}
              />
            }
          />
          <Route path="/profile" element={<ProfilePage newPost={createdPost} />} />
          <Route path="/u/:username" element={<ProfilePage newPost={createdPost} />} />
          <Route path="/chat" element={<ChatPage />} />
        </Routes>
      </main>

      <CreatePostModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handlePostCreated}
      />
    </div>
  )
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
