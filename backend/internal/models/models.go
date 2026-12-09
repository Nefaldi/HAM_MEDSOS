package models

import "time"

type User struct {
	ID        int        `json:"id"`
	Username  string     `json:"username"`
	Email     string     `json:"email"`
	Fullname  string     `json:"fullname"`
	Birthday  *string    `json:"birthday,omitempty"`
	Password  string     `json:"-"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
}

type Profile struct {
	ID        int       `json:"id"`
	UserID    int       `json:"user_id"`
	AvatarURL string    `json:"avatar_url"`
	Bio       string    `json:"bio"`
	Address   string    `json:"address"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type UserProfileResponse struct {
	ID        int       `json:"id"`
	Username  string    `json:"username"`
	Email     string    `json:"email,omitempty"`
	Fullname  string    `json:"fullname"`
	Birthday  *string   `json:"birthday,omitempty"`
	AvatarURL string    `json:"avatar_url"`
	Bio       string    `json:"bio"`
	Address   string    `json:"address"`
	CreatedAt time.Time `json:"created_at"`
}

type UserSummary struct {
	ID        int    `json:"id"`
	Username  string `json:"username"`
	Fullname  string `json:"fullname"`
	AvatarURL string `json:"avatar_url"`
}

type Post struct {
	ID           int       `json:"id"`
	UserID       int       `json:"user_id"`
	Username     string    `json:"username"`
	Fullname     string    `json:"fullname"`
	AvatarURL    string    `json:"avatar_url"`
	Description  string    `json:"description"`
	MediaURL     *string   `json:"media_url,omitempty"`
	LikeCount    int       `json:"like_count"`
	CommentCount int       `json:"comment_count"`
	IsLiked      bool      `json:"is_liked"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Comment struct {
	ID        int       `json:"id"`
	UserID    int       `json:"user_id"`
	PostID    int       `json:"post_id"`
	Username  string    `json:"username"`
	Fullname  string    `json:"fullname"`
	AvatarURL string    `json:"avatar_url"`
	Comment   string    `json:"comment"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type Chat struct {
	ID                int       `json:"id"`
	SenderID          int       `json:"sender_id"`
	RecipientID       int       `json:"recipient_id"`
	SenderUsername    string    `json:"sender_username"`
	RecipientUsername string    `json:"recipient_username"`
	Message           string    `json:"message"`
	SentAt            time.Time `json:"sent_at"`
}

// --- Request DTOs ---

type RegisterRequest struct {
	Username string  `json:"username" binding:"required,min=3,max=100"`
	Email    string  `json:"email" binding:"required,email,max=150"`
	Fullname string  `json:"fullname" binding:"required,min=2,max=100"`
	Birthday *string `json:"birthday"`
	Password string  `json:"password" binding:"required,min=6,max=100"`
}

type LoginRequest struct {
	Identifier string `json:"identifier" binding:"required"`
	Password   string `json:"password" binding:"required"`
}

type UpdateProfileRequest struct {
	Fullname  string  `json:"fullname" binding:"required,min=2,max=100"`
	Birthday  *string `json:"birthday"`
	AvatarURL string  `json:"avatar_url" binding:"max=255"`
	Bio       string  `json:"bio"`
	Address   string  `json:"address" binding:"max=255"`
}

type CreatePostRequest struct {
	Description string  `json:"description" binding:"required,min=1"`
	MediaURL    *string `json:"media_url"`
}

type CreateCommentRequest struct {
	Comment string `json:"comment" binding:"required,min=1"`
}

type SendChatRequest struct {
	RecipientID int    `json:"recipient_id" binding:"required,gt=0"`
	Message     string `json:"message" binding:"required,min=1"`
}
