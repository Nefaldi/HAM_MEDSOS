-- ============================================================
-- Contoh Data Awal (Opsional)
-- Catatan: password di bawah adalah hash bcrypt untuk "password"
-- ============================================================

USE medsos_db;

INSERT IGNORE INTO users (id, username, email, fullname, birthday, password) VALUES
  (1, 'ilham', 'ilham@example.com', 'Ilham Pratama', '2004-05-12', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
  (2, 'yusfi', 'yusfi@example.com', 'Yusfi Rahma', '2004-08-21', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

INSERT IGNORE INTO profiles (user_id, avatar_url, bio, address) VALUES
  (1, '', 'Mahasiswa Informatika & penggemar basis data.', 'Bandung, Indonesia'),
  (2, '', 'Suka menulis kode Go dan React.', 'Yogyakarta, Indonesia');

INSERT IGNORE INTO posts (id, user_id, description, media_url) VALUES
  (1, 1, 'Halo semuanya! Ini postingan pertama di aplikasi media sosial tugas akhir Basis Data.', NULL),
  (2, 2, 'Backend memakai Go + Gin + raw SQL (database/sql) dan MySQL, frontend memakai React + Tailwind CSS!', NULL);

INSERT IGNORE INTO likes (user_id, post_id) VALUES
  (2, 1),
  (1, 2);

INSERT IGNORE INTO comments (user_id, post_id, comment) VALUES
  (2, 1, 'Mantap, struktur databasenya sudah rapi!'),
  (1, 2, 'Siap lanjut pengembangan fitur chat dan profil.');

INSERT IGNORE INTO chats (sender_id, recipient_id, message) VALUES
  (1, 2, 'Halo Yusfi, coba tes fitur chat ya!'),
  (2, 1, 'Halo Ilham, pesannya sudah masuk ke tabel chats.');
