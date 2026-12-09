import { apiRequest } from './client'
import type { AuthResponse, ChatMessage, Comment, Post, UserProfile, UserSummary } from '../types'

export const authApi = {
  register: (payload: {
    username: string
    email: string
    fullname: string
    birthday?: string
    password: string
  }) =>
    apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { identifier: string; password: string }) =>
    apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => apiRequest<{ user: UserProfile }>('/auth/me'),
}

export const profileApi = {
  getByUsername: (username: string) =>
    apiRequest<{ profile: UserProfile }>(`/profiles/${encodeURIComponent(username)}`),

  updateMe: (payload: {
    fullname: string
    birthday?: string
    avatar_url: string
    bio: string
    address: string
  }) =>
    apiRequest<{ user: UserProfile }>('/profiles/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  listUsers: () => apiRequest<{ users: UserSummary[] }>('/users'),
}

export const postApi = {
  listFeed: (limit = 20, offset = 0) =>
    apiRequest<{ posts: Post[] }>(`/posts?limit=${limit}&offset=${offset}`),

  create: (payload: { description: string; media_url?: string }) =>
    apiRequest<{ post: Post }>('/posts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  remove: (postId: number) =>
    apiRequest<{ message: string }>(`/posts/${postId}`, {
      method: 'DELETE',
    }),

  toggleLike: (postId: number) =>
    apiRequest<{ liked: boolean; like_count: number }>(`/posts/${postId}/like`, {
      method: 'POST',
    }),

  listComments: (postId: number) =>
    apiRequest<{ comments: Comment[] }>(`/posts/${postId}/comments`),

  createComment: (postId: number, comment: string) =>
    apiRequest<{ comment: Comment }>(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ comment }),
    }),
}

export const chatApi = {
  listConversation: (partnerId: number) =>
    apiRequest<{ chats: ChatMessage[] }>(`/chats/${partnerId}`),

  send: (recipientId: number, message: string) =>
    apiRequest<{ chat: ChatMessage }>('/chats', {
      method: 'POST',
      body: JSON.stringify({ recipient_id: recipientId, message }),
    }),
}
