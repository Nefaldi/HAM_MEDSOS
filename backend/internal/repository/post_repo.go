package repository

import (
	"context"
	"database/sql"
	"errors"

	"medsos-backend/internal/models"
)

type PostRepository struct {
	db *sql.DB
}

func NewPostRepository(db *sql.DB) *PostRepository {
	return &PostRepository{db: db}
}

func (r *PostRepository) ListFeed(ctx context.Context, currentUserID, limit, offset int) ([]models.Post, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT
			p.id,
			p.user_id,
			u.username,
			u.fullname,
			COALESCE(pr.avatar_url, ''),
			p.description,
			p.media_url,
			(SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
			(SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count,
			EXISTS(SELECT 1 FROM likes l2 WHERE l2.post_id = p.id AND l2.user_id = ?) AS is_liked,
			p.created_at,
			p.updated_at
		FROM posts p
		JOIN users u ON u.id = p.user_id
		LEFT JOIN profiles pr ON pr.user_id = u.id
		WHERE p.deleted_at IS NULL
		ORDER BY p.created_at DESC, p.id DESC
		LIMIT ? OFFSET ?
	`, currentUserID, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	posts := make([]models.Post, 0)
	for rows.Next() {
		var item models.Post
		var mediaURL sql.NullString
		if err := rows.Scan(
			&item.ID, &item.UserID, &item.Username, &item.Fullname, &item.AvatarURL,
			&item.Description, &mediaURL, &item.LikeCount, &item.CommentCount,
			&item.IsLiked, &item.CreatedAt, &item.UpdatedAt,
		); err != nil {
			return nil, err
		}
		if mediaURL.Valid && mediaURL.String != "" {
			val := mediaURL.String
			item.MediaURL = &val
		}
		posts = append(posts, item)
	}
	return posts, rows.Err()
}

func (r *PostRepository) FindActiveByID(ctx context.Context, postID, currentUserID int) (*models.Post, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT
			p.id,
			p.user_id,
			u.username,
			u.fullname,
			COALESCE(pr.avatar_url, ''),
			p.description,
			p.media_url,
			(SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
			(SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count,
			EXISTS(SELECT 1 FROM likes l2 WHERE l2.post_id = p.id AND l2.user_id = ?) AS is_liked,
			p.created_at,
			p.updated_at
		FROM posts p
		JOIN users u ON u.id = p.user_id
		LEFT JOIN profiles pr ON pr.user_id = u.id
		WHERE p.id = ? AND p.deleted_at IS NULL
		LIMIT 1
	`, currentUserID, postID)

	var item models.Post
	var mediaURL sql.NullString
	if err := row.Scan(
		&item.ID, &item.UserID, &item.Username, &item.Fullname, &item.AvatarURL,
		&item.Description, &mediaURL, &item.LikeCount, &item.CommentCount,
		&item.IsLiked, &item.CreatedAt, &item.UpdatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	if mediaURL.Valid && mediaURL.String != "" {
		val := mediaURL.String
		item.MediaURL = &val
	}
	return &item, nil
}

func (r *PostRepository) Create(ctx context.Context, userID int, description string, mediaURL *string) (*models.Post, error) {
	var media any
	if mediaURL != nil && *mediaURL != "" {
		media = *mediaURL
	}

	res, err := r.db.ExecContext(ctx, `
		INSERT INTO posts (user_id, description, media_url)
		VALUES (?, ?, ?)
	`, userID, description, media)
	if err != nil {
		return nil, err
	}

	postID, err := res.LastInsertId()
	if err != nil {
		return nil, err
	}
	return r.FindActiveByID(ctx, int(postID), userID)
}

func (r *PostRepository) SoftDelete(ctx context.Context, postID, userID int) error {
	res, err := r.db.ExecContext(ctx, `
		UPDATE posts
		SET deleted_at = CURRENT_TIMESTAMP
		WHERE id = ? AND user_id = ? AND deleted_at IS NULL
	`, postID, userID)
	if err != nil {
		return err
	}

	affected, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if affected == 0 {
		return ErrNotFound
	}
	return nil
}

// ToggleLike menghapus like jika sudah ada, atau menambahkannya jika belum ada.
func (r *PostRepository) ToggleLike(ctx context.Context, userID, postID int) (liked bool, likeCount int, err error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return false, 0, err
	}
	defer tx.Rollback()

	var exists int
	if err := tx.QueryRowContext(ctx, `
		SELECT 1 FROM posts WHERE id = ? AND deleted_at IS NULL LIMIT 1
	`, postID).Scan(&exists); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, 0, ErrNotFound
		}
		return false, 0, err
	}

	delRes, err := tx.ExecContext(ctx, `
		DELETE FROM likes WHERE user_id = ? AND post_id = ?
	`, userID, postID)
	if err != nil {
		return false, 0, err
	}

	deletedRows, err := delRes.RowsAffected()
	if err != nil {
		return false, 0, err
	}

	if deletedRows == 0 {
		if _, err := tx.ExecContext(ctx, `
			INSERT INTO likes (user_id, post_id) VALUES (?, ?)
		`, userID, postID); err != nil {
			return false, 0, err
		}
		liked = true
	} else {
		liked = false
	}

	if err := tx.QueryRowContext(ctx, `
		SELECT COUNT(*) FROM likes WHERE post_id = ?
	`, postID).Scan(&likeCount); err != nil {
		return false, 0, err
	}

	if err := tx.Commit(); err != nil {
		return false, 0, err
	}
	return liked, likeCount, nil
}

func (r *PostRepository) ListComments(ctx context.Context, postID int) ([]models.Comment, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT
			c.id, c.user_id, c.post_id,
			u.username, u.fullname, COALESCE(pr.avatar_url, ''),
			c.comment, c.created_at, c.updated_at
		FROM comments c
		JOIN users u ON u.id = c.user_id
		LEFT JOIN profiles pr ON pr.user_id = u.id
		WHERE c.post_id = ?
		ORDER BY c.created_at ASC, c.id ASC
	`, postID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	comments := make([]models.Comment, 0)
	for rows.Next() {
		var c models.Comment
		if err := rows.Scan(
			&c.ID, &c.UserID, &c.PostID,
			&c.Username, &c.Fullname, &c.AvatarURL,
			&c.Comment, &c.CreatedAt, &c.UpdatedAt,
		); err != nil {
			return nil, err
		}
		comments = append(comments, c)
	}
	return comments, rows.Err()
}

func (r *PostRepository) CreateComment(ctx context.Context, userID, postID int, text string) (*models.Comment, error) {
	var exists int
	if err := r.db.QueryRowContext(ctx, `
		SELECT 1 FROM posts WHERE id = ? AND deleted_at IS NULL LIMIT 1
	`, postID).Scan(&exists); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}

	res, err := r.db.ExecContext(ctx, `
		INSERT INTO comments (user_id, post_id, comment)
		VALUES (?, ?, ?)
	`, userID, postID, text)
	if err != nil {
		return nil, err
	}

	commentID, err := res.LastInsertId()
	if err != nil {
		return nil, err
	}

	var c models.Comment
	err = r.db.QueryRowContext(ctx, `
		SELECT
			c.id, c.user_id, c.post_id,
			u.username, u.fullname, COALESCE(pr.avatar_url, ''),
			c.comment, c.created_at, c.updated_at
		FROM comments c
		JOIN users u ON u.id = c.user_id
		LEFT JOIN profiles pr ON pr.user_id = u.id
		WHERE c.id = ?
		LIMIT 1
	`, commentID).Scan(
		&c.ID, &c.UserID, &c.PostID,
		&c.Username, &c.Fullname, &c.AvatarURL,
		&c.Comment, &c.CreatedAt, &c.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &c, nil
}
