-- ============================================================
-- Contoh Data Awal (Opsional)
-- Kredensial login:
--   - demo         / demo123
--   - ilham_arifin / password
--   - nefaldi      / password
-- ============================================================

USE medsos_db;

INSERT IGNORE INTO users (id, username, email, fullname, birthday, password) VALUES
  (1, 'ilham_arifin', 'ilham@example.com', 'Ilham Arifin', '2004-05-12', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
  (2, 'nefaldi', 'nefaldi@example.com', 'Nefaldi', '2004-08-21', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
  (3, 'demo', 'demo@hamgram.dev', 'Akun Demo', '2003-01-15', '$2a$10$jktLu5FfWoQ9sCHLiPKiw.Q8WFHKIiROeqF/jFAfCMJkk051TJKZG');

INSERT IGNORE INTO profiles (user_id, avatar_url, bio, address) VALUES
  (1, '', 'Mahasiswa Informatika & penggemar basis data.', 'Bandung, Indonesia'),
  (2, '', 'Suka menulis kode Go dan React.', 'Yogyakarta, Indonesia'),
  (3, '', 'Akun demo HamGram untuk mencoba fitur feed, like, komentar, profil, dan chat.', 'Jakarta, Indonesia');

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
  (1, 2, 'Halo Nefaldi, coba tes fitur chat ya!'),
  (2, 1, 'Halo Ilham, pesannya sudah masuk ke tabel chats.');
