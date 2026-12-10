package database

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"golang.org/x/crypto/bcrypt"
)

type demoAccount struct {
	Username string
	Email    string
	Fullname string
	Birthday string
	Password string
	Bio      string
	Address  string
}

var defaultDemoAccounts = []demoAccount{
	{
		Username: "demo",
		Email:    "demo@hamgram.dev",
		Fullname: "Akun Demo",
		Birthday: "2003-01-15",
		Password: "demo123",
		Bio:      "Akun demo HamGram untuk mencoba fitur feed, like, komentar, profil, dan chat.",
		Address:  "Jakarta, Indonesia",
	},
	{
		Username: "ilham_arifin",
		Email:    "ilham@example.com",
		Fullname: "Ilham Arifin",
		Birthday: "2004-05-12",
		Password: "password",
		Bio:      "Mahasiswa Informatika & penggemar basis data.",
		Address:  "Bandung, Indonesia",
	},
	{
		Username: "nefaldi",
		Email:    "nefaldi@example.com",
		Fullname: "Nefaldi",
		Birthday: "2004-08-21",
		Password: "password",
		Bio:      "Suka menulis kode Go dan React.",
		Address:  "Yogyakarta, Indonesia",
	},
}

// SeedDemoAccounts memastikan akun demo tersedia di database (idempotent).
func SeedDemoAccounts(db *sql.DB) error {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	for _, acc := range defaultDemoAccounts {
		var existingID int
		err := db.QueryRowContext(ctx, `
			SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1
		`, acc.Username, acc.Email).Scan(&existingID)

		if err == nil {
			_, _ = db.ExecContext(ctx, `
				INSERT IGNORE INTO profiles (user_id, avatar_url, bio, address)
				VALUES (?, '', ?, ?)
			`, existingID, acc.Bio, acc.Address)
			continue
		}
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("gagal memeriksa akun demo %s: %w", acc.Username, err)
		}

		hashed, err := bcrypt.GenerateFromPassword([]byte(acc.Password), bcrypt.DefaultCost)
		if err != nil {
			return fmt.Errorf("gagal hash password akun demo %s: %w", acc.Username, err)
		}

		tx, err := db.BeginTx(ctx, nil)
		if err != nil {
			return fmt.Errorf("gagal memulai transaksi seed %s: %w", acc.Username, err)
		}

		res, err := tx.ExecContext(ctx, `
			INSERT INTO users (username, email, fullname, birthday, password)
			VALUES (?, ?, ?, ?, ?)
		`, acc.Username, acc.Email, acc.Fullname, acc.Birthday, string(hashed))
		if err != nil {
			_ = tx.Rollback()
			return fmt.Errorf("gagal menambahkan akun demo %s: %w", acc.Username, err)
		}

		userID, err := res.LastInsertId()
		if err != nil {
			_ = tx.Rollback()
			return err
		}

		if _, err := tx.ExecContext(ctx, `
			INSERT INTO profiles (user_id, avatar_url, bio, address)
			VALUES (?, '', ?, ?)
		`, userID, acc.Bio, acc.Address); err != nil {
			_ = tx.Rollback()
			return fmt.Errorf("gagal menambahkan profil demo %s: %w", acc.Username, err)
		}

		if err := tx.Commit(); err != nil {
			return fmt.Errorf("gagal commit seed akun demo %s: %w", acc.Username, err)
		}
	}

	return nil
}
