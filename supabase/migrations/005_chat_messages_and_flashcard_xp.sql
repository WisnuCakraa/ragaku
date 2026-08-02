-- 005_chat_messages_and_flashcard_xp.sql
-- P1: Tambah tabel chat_messages (riwayat chat persisten) + kolom flashcard_xp
--
-- Latar belakang:
-- - Responden kuesioner meminta chat tidak hilang saat refresh/halaman ditutup.
-- - PRD V1 §8 awalnya melarang simpan chat ke DB karena asumsi beban/cost.
--   Namun di Supabase free tier, text rows kecil sangat ringan, dan fitur ini
--   menjadi nilai plus untuk user. PRD V2 memindahkan ini dari out-of-scope.
-- - Kolom `flashcard_xp` dipisah dari `xp` agar aktivitas Flashcard TIDAK
--   menaikkan level kuis (level kuis murni dari XP quiz).

-- =====================================================================
-- 1. Tabel chat_messages
-- =====================================================================
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  doc_id uuid NOT NULL REFERENCES documents (id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  source_pages int[],
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Index untuk query history per dokumen (diurutkan waktu terlama → terbaru)
CREATE INDEX IF NOT EXISTS idx_chat_messages_doc_user
  ON chat_messages (doc_id, user_id, created_at);

-- RLS: user hanya bisa akses/mengubah pesannya sendiri
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own chat messages"
  ON chat_messages FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat messages"
  ON chat_messages FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own chat messages"
  ON chat_messages FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================================
-- 2. Kolom flashcard_xp di tabel user_progress
-- =====================================================================
-- Terpisah dari kolom `xp` (XP kuis) agar Flashcard tidak menaikkan level kuis.
-- Default 0 untuk record yang sudah ada.
ALTER TABLE user_progress
  ADD COLUMN IF NOT EXISTS flashcard_xp int NOT NULL DEFAULT 0;