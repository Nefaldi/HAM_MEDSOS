package repository

import (
	"context"
	"database/sql"
	"errors"

	"medsos-backend/internal/models"
)

type ChatRepository struct {
	db *sql.DB
}

func NewChatRepository(db *sql.DB) *ChatRepository {
	return &ChatRepository{db: db}
}

func (r *ChatRepository) ListConversation(ctx context.Context, userID, partnerID int) ([]models.Chat, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT
			c.id,
			c.sender_id,
			c.recipient_id,
			s.username AS sender_username,
			rec.username AS recipient_username,
			c.message,
			c.sent_at
		FROM chats c
		JOIN users s ON s.id = c.sender_id
		JOIN users rec ON rec.id = c.recipient_id
		WHERE (c.sender_id = ? AND c.recipient_id = ?)
		   OR (c.sender_id = ? AND c.recipient_id = ?)
		ORDER BY c.sent_at ASC, c.id ASC
	`, userID, partnerID, partnerID, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	chats := make([]models.Chat, 0)
	for rows.Next() {
		var item models.Chat
		if err := rows.Scan(
			&item.ID, &item.SenderID, &item.RecipientID,
			&item.SenderUsername, &item.RecipientUsername,
			&item.Message, &item.SentAt,
		); err != nil {
			return nil, err
		}
		chats = append(chats, item)
	}
	return chats, rows.Err()
}

func (r *ChatRepository) SendMessage(ctx context.Context, senderID, recipientID int, message string) (*models.Chat, error) {
	var exists int
	if err := r.db.QueryRowContext(ctx, `
		SELECT 1 FROM users WHERE id = ? LIMIT 1
	`, recipientID).Scan(&exists); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}

	res, err := r.db.ExecContext(ctx, `
		INSERT INTO chats (sender_id, recipient_id, message)
		VALUES (?, ?, ?)
	`, senderID, recipientID, message)
	if err != nil {
		return nil, err
	}

	chatID, err := res.LastInsertId()
	if err != nil {
		return nil, err
	}

	var item models.Chat
	err = r.db.QueryRowContext(ctx, `
		SELECT
			c.id, c.sender_id, c.recipient_id,
			s.username, rec.username, c.message, c.sent_at
		FROM chats c
		JOIN users s ON s.id = c.sender_id
		JOIN users rec ON rec.id = c.recipient_id
		WHERE c.id = ?
		LIMIT 1
	`, chatID).Scan(
		&item.ID, &item.SenderID, &item.RecipientID,
		&item.SenderUsername, &item.RecipientUsername,
		&item.Message, &item.SentAt,
	)
	if err != nil {
		return nil, err
	}
	return &item, nil
}
