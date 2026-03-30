# ragaku 📚

**ragaku** adalah AI Study Assistant berbasis RAG (Retrieval-Augmented Generation) yang dirancang khusus untuk membantu mahasiswa menguasai materi kuliah dengan lebih cerdas dan adaptif.

## ✨ Fitur Utama
- **Upload Materi**: Unggah materi kuliah dalam format PDF dan biarkan AI mempelajarinya.
- **Chat AI Pintar**: Bertanya langsung pada dokumenmu. AI akan menjawab berdasarkan konteks materi disertai referensi nomor halaman.
- **Sistem Kuis Adaptif**: Uji pemahaman dengan kuis yang skalabel (Beginner, Intermediate, Advanced) sesuai dengan progress belajarmu.
- **Progress Tracker**: Pantau statistik belajar, skor rata-rata, dan streak belajar harianmu.
- **Review Pembelajaran**: Tinjau kembali jawaban kuis beserta penjelasan mendalam dari AI.

## 🛠️ Tech Stack
- **Framework**: [Next.js 15+](https://nextjs.org/) (App Router)
- **Bahasa**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Database & Auth**: [Supabase](https://supabase.com/) (PostgreSQL + pgvector)
- **AI Model**: [LLaMA 3.3 70B via Groq](https://groq.com/)
- **Embeddings**: [HuggingFace (paraphrase-multilingual-MiniLM-L12-v2)](https://huggingface.co/)
- **Deployment**: [Vercel](https://vercel.com/)

## 🚀 Memulai (Setup Lokal)

### 1. Clone & Install
```bash
git clone https://github.com/[username]/ragaku
cd ragaku
npm install
```

### 2. Environment Variables
Salin `.env.local.example` menjadi `.env.local` dan lengkapi datanya:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GROQ_API_KEY=your_groq_api_key
HUGGINGFACE_API_KEY=your_huggingface_api_key
```

### 3. Setup Supabase
1. Buat proyek baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Pergi ke **SQL Editor** dan jalankan isi dari file `supabase/migrations/001_init.sql`.
3. Buat Storage bucket bernama `documents` (setel ke Public).
4. Aktifkan **Email Auth** di menu Authentication > Providers.

### 4. Jalankan Aplikasi
```bash
npm run dev
```
Buka `http://localhost:3000` di browsermu.

## 📝 Catatan Penting
- Pastikan ekstensi `vector` sudah aktif di database Supabase kamu (sudah termasuk dalam migrasi init).
- Aplikasi ini menggunakan **Groq API** untuk kecepatan ekstra dalam pengolahan bahasa alami.

## 📂 Struktur Proyek
- `src/app`: Routing dan halaman aplikasi.
- `src/components`: Komponen UI modular dan reusable.
- `src/hooks`: Logika stateful (Chat, Quiz, Progress).
- `src/lib`: Konfigurasi library (Supabase, RAG logic).
- `src/types`: Definisi tipe data TypeScript.

---
*Dibuat untuk keperluan Skripsi / Tugas Akhir.*
