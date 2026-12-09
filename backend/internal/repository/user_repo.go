package repository

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/go-sql-driver/mysql"
	"medsos-backend/internal/models"
)

var (
	ErrDuplicateEntry = errors.New("username atau email sudah terdaftar")
	ErrNotFound       = errors.New("data tidak ditemukan")
)

type UserRepository struct {
	db *sql.DB
}

func NewUserRepository(db *sql.DB) *UserRepository {
	return &UserRepository{db: db}
}

func isDuplicateKeyErr(err error) bool {
	var mysqlErr *mysql.MySQLError
	return errors.As(err, &mysqlErr) && mysqlErr.Number == 1062
}

// CreateWithProfile membuat baris pada tabel users dan profiles dalam satu transaksi ACID.
func (r *UserRepository) CreateWithProfile(ctx context.Context, user *models.User) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	var birthday any
	if user.Birthday != nil && *user.Birthday != "" {
		birthday = *user.Birthday
	}

	res, err := tx.ExecContext(ctx, `
		INSERT INTO users (username, email, fullname, birthday, password)
		VALUES (?, ?, ?, ?, ?)
	`, user.Username, user.Email, user.Fullname, birthday, user.Password)
	if err != nil {
		if isDuplicateKeyErr(err) {
			return ErrDuplicateEntry
		}
		return err
	}

	userID, err := res.LastInsertId()
	if err != nil {
		return err
	}
	user.ID = int(userID)

	if _, err := tx.ExecContext(ctx, `
		INSERT INTO profiles (user_id, avatar_url, bio, address)
		VALUES (?, '', '', '')
	`, user.ID); err != nil {
		return err
	}

	return tx.Commit()
}

func (r *UserRepository) FindByIdentifier(ctx context.Context, identifier string) (*models.User, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT id, username, email, fullname, birthday, password, created_at, updated_at
		FROM users
		WHERE username = ? OR email = ?
		LIMIT 1
	`, identifier, identifier)

	var u models.User
	var birthday sql.NullTime
	if err := row.Scan(
		&u.ID, &u.Username, &u.Email, &u.Fullname,
		&birthday, &u.Password, &u.CreatedAt, &u.UpdatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}

	if birthday.Valid {
		formatted := birthday.Time.Format(time.DateOnly)
		u.Birthday = &formatted
	}
	return &u, nil
}

func (r *UserRepository) GetProfileByID(ctx context.Context, userID int) (*models.UserProfileResponse, error) {
	return r.scanProfile(r.db.QueryRowContext(ctx, `
		SELECT
			u.id, u.username, u.email, u.fullname, u.birthday,
			COALESCE(p.avatar_url, ''), COALESCE(p.bio, ''), COALESCE(p.address, ''),
			u.created_at
		FROM users u
		LEFT JOIN profiles p ON p.user_id = u.id
		WHERE u.id = ?
		LIMIT 1
	`, userID), true)
}

func (r *UserRepository) GetProfileByUsername(ctx context.Context, username string) (*models.UserProfileResponse, error) {
	return r.scanProfile(r.db.QueryRowContext(ctx, `
		SELECT
			u.id, u.username, u.email, u.fullname, u.birthday,
			COALESCE(p.avatar_url, ''), COALESCE(p.bio, ''), COALESCE(p.address, ''),
			u.created_at
		FROM users u
		LEFT JOIN profiles p ON p.user_id = u.id
		WHERE u.username = ?
		LIMIT 1
	`, username), false)
}

func (r *UserRepository) scanProfile(row *sql.Row, includeEmail bool) (*models.UserProfileResponse, error) {
	var resp models.UserProfileResponse
	var email string
	var birthday sql.NullTime

	if err := row.Scan(
		&resp.ID, &resp.Username, &email, &resp.Fullname, &birthday,
		&resp.AvatarURL, &resp.Bio, &resp.Address, &resp.CreatedAt,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}

	if includeEmail {
		resp.Email = email
	}
	if birthday.Valid {
		formatted := birthday.Time.Format(time.DateOnly)
		resp.Birthday = &formatted
	}
	return &resp, nil
}

// UpdateProfile memperbarui data users dan melakukan UPSERT pada profiles dalam satu transaksi.
func (r *UserRepository) UpdateProfile(ctx context.Context, userID int, req models.UpdateProfileRequest) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	var birthday any
	if req.Birthday != nil && *req.Birthday != "" {
		birthday = *req.Birthday
	}

	if _, err := tx.ExecContext(ctx, `
		UPDATE users
		SET fullname = ?, birthday = ?
		WHERE id = ?
	`, req.Fullname, birthday, userID); err != nil {
		return err
	}

	if _, err := tx.ExecContext(ctx, `
		INSERT INTO profiles (user_id, avatar_url, bio, address)
		VALUES (?, ?, ?, ?)
		ON DUPLICATE KEY UPDATE
			avatar_url = VALUES(avatar_url),
			bio = VALUES(bio),
			address = VALUES(address)
	`, userID, req.AvatarURL, req.Bio, req.Address); err != nil {
		return err
	}

	return tx.Commit()
}

func (r *UserRepository) ListOtherUsers(ctx context.Context, excludeUserID int) ([]models.UserSummary, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT u.id, u.username, u.fullname, COALESCE(p.avatar_url, '')
		FROM users u
		LEFT JOIN profiles p ON p.user_id = u.id
		WHERE u.id <> ?
		ORDER BY u.fullname ASC
	`, excludeUserID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	users := make([]models.UserSummary, 0)
	for rows.Next() {
		var u models.UserSummary
		if err := rows.Scan(&u.ID, &u.Username, &u.Fullname, &u.AvatarURL); err != nil {
			return nil, err
		}
		users = append(users, u)
	}
	return users, rows.Err()
}
