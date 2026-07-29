-- Migration: Switch pgvector index from IVFFlat to HNSW
--
-- Alasan: Ragaku terus menerima upload PDF baru dari user. IVFFlat perlu
-- reindex secara berkala untuk akurasi, sedangkan HNSW mendukung dynamic
-- insert tanpa reindex — cocok untuk pola penggunaan Ragaku.
--
-- Referensi tuning:
--   m = 16              → default, bagus untuk dataset skala skripsi
--   ef_construction=64 → akurasi build (naikkan ke 128 untuk lebih akurat)

-- 1. Drop index IVFFlat lama
DROP INDEX IF EXISTS document_chunks_embedding_idx;

-- 2. Create index HNSW baru
CREATE INDEX document_chunks_embedding_hnsw
ON document_chunks
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- 3. (Opsional) Set query-time parameter untuk balance speed/accuracy
-- Jalankan per-session jika perlu tuning: SET hnsw.ef_search = 40;

-- Verifikasi index aktif (jalankan manual di SQL editor untuk cek):
-- SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'document_chunks';