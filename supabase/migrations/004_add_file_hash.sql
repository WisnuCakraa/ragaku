-- Migration: Add file_hash column to documents table
--
-- Tujuan: Deduplikasi upload PDF berbasis content hash (SHA-256).
-- Jika user mengupload file yang SAMA (byte-for-byte identical), sistem
-- akan melewati pipeline ingest (parse + embed) dan langsung mengembalikan
-- documentId yang sudah ada — hemat token dan waktu.
--
-- Cache bersifat PER AKUN (per user_id) untuk privacy:
--   SELECT id FROM documents WHERE file_hash = $1 AND user_id = $2

ALTER TABLE documents
  ADD COLUMN IF NOT EXISTS file_hash text;

-- Index untuk query lookup duplikat (cepat: hash + user_id)
CREATE INDEX IF NOT EXISTS documents_file_hash_user_idx
  ON documents (file_hash, user_id);