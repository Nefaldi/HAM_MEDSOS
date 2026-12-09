export interface UserProfile {
  id: number
  username: string
  email?: string
  fullname: string
  birthday?: string
  avatar_url: string
  bio: string
  address: string
  created_at: string
}

export interface UserSummary {
  id: number
  username: string
  fullname: string
  avatar_url: string
}

export interface Post {
  id: number
  user_id: number
  username: string
  fullname: string
  avatar_url: string
  description: string
  media_url?: string
  like_count: number
  comment_count: number
  is_liked: boolean
  created_at: string
  updated_at: string
}

export interface Comment {
  id: number
  user_id: number
  post_id: number
  username: string
  fullname: string
  avatar_url: string
  comment: string
  created_at: string
  updated_at: string
}

export interface ChatMessage {
  id: number
  sender_id: number
  recipient_id: number
  sender_username: string
  recipient_username: string
  message: string
  sent_at: string
}

export interface AuthResponse {
  token: string
  user: UserProfile
}
