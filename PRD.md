# PRD.md — Ragaku Product Requirements Document
# you can see PRD_V2_Roadmap.md for more details V2

> **Untuk AI Agent**: Baca dokumen ini sebelum mengerjakan fitur apapun. PRD ini adalah sumber kebenaran tentang **apa** yang harus dibangun, sedangkan `DESIGN.md` mendefinisikan **bagaimana** tampilan visualnya. Keduanya wajib dibaca sebelum membuat perubahan.

---

## 0. Ringkasan Produk

**Ragaku** adalah aplikasi web _AI Study Assistant_ berbasis RAG (Retrieval-Augmented Generation) yang membantu mahasiswa menguasai materi kuliah secara adaptif. Pengguna mengunggah file PDF materi kuliah, lalu dapat berinteraksi melalui tiga mode utama: **Chat AI**, **Kuis Adaptif**, dan **Review Pembelajaran**.

| Atribut | Nilai |
|---|---|
| **Tipe produk** | Web app (SaaS, single-tenant per user) |
| **Target pengguna** | Mahasiswa S1/S2 yang ingin belajar mandiri dari materi PDF |
| **Bahasa antarmuka** | Indonesia (UI), konten AI bisa bahasa Indonesia atau inggris sesuai dokumen |
| **Platform** | Desktop-first, mobile-responsive |
| **Konteks pengembangan** | Skripsi / Tugas Akhir — bukan produk komersial |

---

## 1. Tech Stack (Wajib, Tidak Boleh Diganti)

| Layer | Teknologi |
|---|---|
| Framework | Next.js 16+ (App Router, Turbopack) |
| Bahasa | TypeScript strict |
| Styling | Tailwind CSS v4 (`@theme` di `globals.css`) |
| Database | Supabase (PostgreSQL + pgvector extension) |
| Auth | Supabase Auth (email/password) |
| AI Model | Google Gemini (primary, multi-model cascade) + Groq LLaMA 3.3 70B (fallback) |
| Embeddings | HuggingFace `BAAI/bge-m3` (1024 dim, multilingual) |
| Storage | Supabase Storage bucket `documents` |
| Icons | Lucide React **saja** |
| Package manager | Yarn |
| Deployment | Vercel |

> ❌ Jangan mengganti stack tanpa persetujuan eksplisit pengguna. Jangan menambahkan library baru tanpa bertanya terlebih dahulu.

---

## 2. Arsitektur Routing

```
app/
├── (marketing)/           ← Landing page publik (belum login)
│   └── page.tsx           ← Homepage / hero
├── auth/                  ← Halaman auth Supabase callback
├── login/                 ← Form login / register
├── forgot-password/       ← Form lupa password
├── reset-password/        ← Form reset password
└── (dashboard)/           ← Route group terproteksi (harus login)
    ├── layout.tsx          ← Sidebar + layout utama dashboard
    ├── dashboard/          ← Halaman utama dashboard
    ├── upload/             ← Halaman upload PDF
    ├── chat/[docId]/       ← Halaman chat AI per dokumen
    ├── quiz/[docId]/       ← Halaman kuis per dokumen
    ├── flashcard/[docId]/  ← Halaman flashcard hafalan per dokumen (V2)
    ├── review/             ← Halaman review riwayat kuis
    └── progress/           ← Halaman progress keseluruhan
```

**Aturan routing:**
- Semua route di dalam `(dashboard)` wajib redirect ke `/` jika user tidak login
- Tidak boleh ada halaman baru di luar struktur folder di atas tanpa persetujuan
- Parameter dinamis: `[docId]` adalah UUID dari tabel `documents`

---

## 3. Database Schema

### Tabel `documents`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid (PK) | Auto-generated |
| `user_id` | uuid (FK → auth.users) | Pemilik dokumen |
| `title` | text | Nama file / judul materi |
| `file_url` | text | URL dari Supabase Storage |
| `page_count` | int | Jumlah halaman PDF |
| `created_at` | timestamptz | Waktu upload |

### Tabel `document_chunks`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid (PK) | Auto-generated |
| `doc_id` | uuid (FK → documents) | Dokumen asal |
| `content` | text | Potongan teks PDF |
| `embedding` | vector(1024) | Vektor embedding HuggingFace |
| `page_number` | int | Halaman sumber |

### Tabel `quiz_history`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid (PK) | Auto-generated |
| `doc_id` | uuid (FK → documents) | Dokumen yang dikuis |
| `user_id` | uuid (FK → auth.users) | Pengguna |
| `level` | text (enum) | `beginner` / `intermediate` / `advanced` |
| `score` | int (0–100) | Skor persentase |
| `xp_earned` | int | XP yang didapatkan dari sesi ini |
| `questions` | jsonb | Array soal + jawaban + penjelasan |
| `created_at` | timestamptz | Waktu kuis |

### Tabel `user_progress`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid (PK) | Auto-generated |
| `user_id` | uuid (FK → auth.users) | Pengguna |
| `doc_id` | uuid (FK → documents) | Dokumen |
| `current_level` | text | Level kuis aktif: `beginner` / `intermediate` / `advanced` |
| `total_quiz` | int | Jumlah kuis yang sudah dikerjakan |
| `avg_score` | float | Rata-rata skor |
| `xp` | int | Total XP kuis yang dimiliki untuk dokumen ini (menentukan level) |
| `flashcard_xp` | int | Total XP dari Flashcard (terpisah, tidak menaikkan level kuis) |
| `streak` | int | Streak belajar harian |
| `last_activity` | date | Tanggal terakhir aktivitas |
| UNIQUE | `(user_id, doc_id)` | Satu record per user per dokumen |

### Tabel `chat_messages`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid (PK) | Auto-generated |
| `user_id` | uuid (FK → auth.users) | Pengguna |
| `doc_id` | uuid (FK → documents) | Dokumen yang sedang dibahas |
| `role` | text | `'user'` atau `'assistant'` |
| `content` | text | Isi pesan |
| `source_pages` | int[] | Nomor halaman sumber (untuk pesan AI) |
| `created_at` | timestamptz | Waktu pesan dikirim |

> ❌ Jangan membuat tabel baru tanpa membuat file migration di `supabase/migrations/`. Ikuti format penamaan: `00N_deskripsi.sql`.

---

## 4. Fitur — Spesifikasi Detail

### 4.1 Autentikasi

**Cakupan:**
- Login dengan email + password (Supabase Email Auth)
- Register akun baru
- Lupa password (kirim email reset)
- Reset password dari link email
- Logout

**Aturan:**
- Tidak ada login sosial (Google, GitHub, dsb.) kecuali diminta eksplisit
- Setelah login sukses → redirect ke `/dashboard`
- Setelah logout → redirect ke `/`
- Session dikelola Supabase, tidak perlu custom JWT

---

### 4.2 Upload PDF (Ingest Dokumen)

**Alur:**
1. User memilih file PDF dari device
2. File diupload ke Supabase Storage bucket `documents`
3. Backend memproses PDF: ekstrak teks per halaman
4. Teks dibagi menjadi chunks (±500 karakter, overlap 50 karakter)
5. Setiap chunk dikirim ke HuggingFace untuk dibuat embedding (1024 dimensi)
6. Chunk + embedding disimpan ke tabel `document_chunks`
7. Record dokumen disimpan ke tabel `documents`

**Batasan:**
- Maksimum ukuran file: **20 MB**
- Format yang diterima: **PDF saja**
- Satu user tidak dibatasi jumlah dokumen (untuk konteks skripsi)

**API Route:** `POST /api/upload`

**Aturan UX:**
- Tampilkan progress upload yang jelas (loading state)
- Tampilkan pesan error jika file bukan PDF atau terlalu besar
- Setelah selesai → tampilkan notifikasi sukses, redirect ke dashboard

---

### 4.3 Chat AI per Dokumen

**Alur RAG:**
1. User mengetik pertanyaan
2. Pertanyaan di-embed menggunakan HuggingFace
3. Lakukan similarity search via `match_documents()` (top-5 chunks)
4. Susun prompt: `[system] + [konteks chunks] + [riwayat chat pendek] + [pertanyaan]`
5. Kirim ke Groq API (LLaMA 3.3 70B)
6. Tampilkan jawaban + nomor halaman sumber

**API Route:** `POST /api/chat`

**Request body:**
```ts
{ message: string, docId: string, history: ChatMessage[] }
```

**Response:**
```ts
{ reply: string, source_pages: number[] }
```

**Batasan:**
- Riwayat chat **disimpan ke database** (tabel `chat_messages`) sejak PRD V2 — lihat migration `005`. History dimuat saat user membuka halaman chat.
- Maksimum riwayat yang dikirim ke LLM: **6 pesan terakhir** (3 pasang user-AI)
- Jika tidak ada konteks relevan → tetap jawab, tapi informasikan bahwa jawaban mungkin di luar materi

**Aturan UX:**
- Tampilkan indikator "sedang mengetik" saat AI memproses
- Tampilkan nomor halaman sumber sebagai badge di bawah jawaban AI
- Pesan user di kanan, pesan AI di kiri

---

### 4.4 Kuis Adaptif

**Level kuis:**
| Level | Deskripsi | Jumlah Soal |
|---|---|---|
| `beginner` | Pemahaman dasar, recall fakta | 5 soal |
| `intermediate` | Analisis, penerapan konsep | 5 soal |
| `advanced` | Evaluasi, sintesis, skenario kompleks | 5 soal |

**Alur generasi soal:**
1. Ambil 8–10 chunk acak dari dokumen (sesuai distribusi halaman)
2. Buat prompt khusus per level ke Groq API
3. Parse response menjadi array `QuizQuestion[]`
4. Validasi format: setiap soal harus punya `question`, `options` (4 pilihan), `answer`, `explanation`

**API Routes:**
- `POST /api/quiz/generate` — generate soal baru
- `POST /api/quiz/save` — simpan hasil kuis

**Timer:**
- Setiap soal: **120 detik** per sesi (keseluruhan, bukan per soal)
- Jika waktu habis → kuis otomatis berakhir, simpan hasil dengan skor yang ada

**Sistem XP:**
| Kondisi | XP |
|---|---|
| Setiap jawaban benar | +50 XP |
| Perfect score (semua benar) | +50 XP bonus |
| Selesai dalam ≤ 30 detik sisa | +20 XP time bonus |

**Adaptive leveling:**
- Sistem level naik berdasarkan total `xp` di `user_progress` (XP-based progression)
- Threshold naik level (lihat `src/lib/xp.ts`):
  - Beginner → Intermediate: total XP ≥ 500
  - Intermediate → Advanced: total XP ≥ 1200
- Level tidak bisa turun otomatis — hanya bisa naik
- XP hanya didapat dari mengerjakan **Kuis**. Aktivitas lain (Chat, Ringkasan, Flashcard) **tidak menambah XP kuis** — Flashcard menggunakan kolom `flashcard_xp` yang terpisah dan tidak memengaruhi level.

> ⚠️ Logika adaptive leveling ada di `POST /api/quiz/save` — jangan duplikasi di frontend. Source of truth threshold ada di `src/lib/xp.ts` (`XP_THRESHOLDS`).

---

### 4.5 Review Pembelajaran

**Cakupan:**
- Tampilkan riwayat semua kuis yang pernah dikerjakan
- Per item: nama dokumen, tanggal, level, skor, XP earned
- User bisa membuka detail satu sesi kuis: lihat soal, jawaban yang dipilih, jawaban benar, penjelasan AI

**Data source:** tabel `quiz_history` (join dengan `documents.title`)

**Aturan:**
- Sort default: terbaru di atas
- Tidak ada fitur hapus riwayat (untuk skripsi)
- Penjelasan AI di tampilan review menggunakan komponen `AIExplanationCard` (indigo border-left)

---

### 4.6 Progress Dashboard

**Metrics yang ditampilkan:**
| Metrik | Sumber |
|---|---|
| Total PDF diunggah | `COUNT(documents)` |
| Total kuis dikerjakan | `SUM(user_progress.total_quiz)` |
| Rata-rata skor | `AVG(user_progress.avg_score)` |
| Total XP | `SUM(user_progress.xp)` (mock level sementara) |
| Streak belajar | `user_progress.streak` |

**Knowledge Base Cards:**
- Setiap dokumen ditampilkan sebagai card
- Menampilkan: judul, tanggal upload, level kuis aktif, progress bar avg_score, badge level
- Klik card → navigasi ke `/chat/[docId]`
- Tombol "Mulai Quiz" → navigasi ke `/quiz/[docId]`

---

## 5. API Routes — Ringkasan

| Method | Path | Fungsi |
|---|---|---|
| POST | `/api/upload` | Upload PDF + proses embedding |
| POST | `/api/chat` | RAG chat per dokumen + simpan history |
| POST | `/api/quiz/generate` | Generate soal kuis |
| POST | `/api/quiz/save` | Simpan hasil kuis + update progress |
| POST | `/api/quiz/grade-essay` | Nilai soal essay (AI Semantic Grading) |
| POST | `/api/flashcard/generate` | Generate flashcard hafalan (V2) |
| POST | `/api/flashcard/save` | Simpan flashcard XP ke `flashcard_xp` (V2) |
| GET | `/api/documents` | List semua dokumen user (jika diperlukan) |

> Semua API route menggunakan Supabase server client dan mengecek sesi user. Jika tidak ada sesi → return 401.

---

## 6. Komponen UI — Hierarki Atomic Design

Mengacu ke `DESIGN.md §12` untuk aturan folder dan naming. Daftar komponen yang sudah ada atau diperlukan:

### Atoms (`components/atoms/`)
- `Button` — primary, ghost, destructive, disabled, loading state
- `Badge` — success, danger, warning, bronze, silver, gold, ai
- `ProgressBar` — track + fill, value 0–100
- `Avatar` — inisial user sebagai fallback
- `Spinner` — loading indicator
- `Tag` — label kecil (misal: "15 halaman")

### Molecules (`components/molecules/`)
- `KnowledgeBaseCard` — thumbnail + judul + tag + progress bar + badge level
- `StatCard` — ikon + angka + label (Total PDF, Total Quiz, Avg Score, XP)
- `QuizAnswerOption` — opsi jawaban radio-style (default / correct / wrong)
- `AIExplanationCard` — indigo border-left + ikon ✦ + teks penjelasan
- `SearchBar` — input + ikon + clear button
- `DocumentListItem` — ikon + nama file + metadata + tombol aksi

### Organisms (`components/organisms/`)
- `Sidebar` — nav links, info user, XP bar
- `IngestCard` — card upload dokumen baru
- `RecentKnowledgeBases` — header + daftar KnowledgeBaseCard
- `QuizQuestion` — timer + teks soal + list QuizAnswerOption + AIExplanationCard
- `ChatMessage` — avatar + bubble pesan + timestamp + source pages
- `ProgressStats` — baris StatCard (dashboard stats)

### Templates (`components/templates/`)
- `DashboardLayout` — sidebar + main content area
- `QuizLayout` — full-screen quiz shell dengan header timer
- `AuthLayout` — split panel

---

## 7. State Management

Ragaku **tidak menggunakan** state management library (Redux, Zustand, Jotai, dsb.).

State dikelola dengan:
- **React hooks lokal** (`useState`, `useReducer`) per komponen
- **Custom hooks** di `src/hooks/` untuk logika yang dishare:
  - `useChat` — state pesan chat
  - `useQuiz` — state kuis (soal, timer, skor, XP)
  - `useProgress` — fetch data progress dari Supabase
  - `useReveal` — IntersectionObserver untuk animasi scroll
- **Server components** untuk data fetching awal (dashboard, review)

> ❌ Jangan tambahkan state management library baru.

---

## 8. Batasan & Hal yang Tidak Ada (Out of Scope)

Fitur-fitur berikut **sengaja tidak ada** dalam Ragaku v1 (skripsi). Jangan tambahkan tanpa persetujuan eksplisit:

| Fitur | Status |
|---|---|
| Login sosial (Google, GitHub) | ❌ Out of scope |
| Kolaborasi / sharing dokumen antar user | ❌ Out of scope |
| Export hasil kuis ke PDF | ❌ Out of scope |
| Notifikasi push / email reminder | ❌ Out of scope |
| Fitur pencarian global dokumen | ❌ Out of scope |
| Mode offline / PWA | ❌ Out of scope |
| Pembayaran / subscription | ❌ Out of scope |
| Admin panel | ❌ Out of scope |
| Multiple file format (Word, PPT, dll.) | ❌ Out of scope |
| Real-time collaboration | ❌ Out of scope |
| Leaderboard antar pengguna | ❌ Out of scope |
| Gamifikasi league (Bronze/Silver/Gold tier) | 🚧 Desain ada, implementasi opsional |
| Riwayat chat persisten (chat history) | ✅ Masuk scope V2 (tabel `chat_messages`, migration `005`) |
| Ringkasan materi prominent | ✅ Masuk scope V2 (quick action di halaman chat) |
| Mode Flashcard / hafalan | ✅ Masuk scope V2 (XP terpisah di `flashcard_xp`, tidak menaikkan level kuis) |

---

## 9. Behavior Rules untuk AI Agent

### Sebelum mengerjakan task apapun:
1. Baca `docs/PRD.md` ini (dokumen ini)
2. Baca `DESIGN.md` jika task melibatkan UI
3. Baca `AGENTS.md` untuk aturan coding dan konvensi

### Saat membuat komponen UI baru:
- Cek dulu apakah komponen sudah ada di `src/components/`
- Ikuti hierarki Atomic Design dari `DESIGN.md §12`
- Gunakan hanya design token dari `globals.css`
- Jangan tulis UI langsung di `page.tsx`

### Saat membuat API route baru:
- Selalu validasi sesi user dengan Supabase server client
- Return 401 jika tidak ada sesi
- Return JSON yang konsisten: `{ data: ... }` atau `{ error: string }`
- Tangani error dengan try/catch dan log error ke console

### Saat membuat perubahan database:
- Buat file migration baru di `supabase/migrations/`
- Format nama: `00N_deskripsi_singkat.sql`
- Jangan langsung modifikasi schema tanpa migration file

### Hal yang tidak boleh dilakukan:
- ❌ Menambahkan library npm baru tanpa bertanya
- ❌ Mengubah struktur folder yang sudah ada
- ❌ Mengimplementasikan fitur yang ada di "Out of Scope" (§8)
- ❌ Mengubah struktur tabel database tanpa migration
- ✅ Riwayat chat kini disimpan ke database (tabel `chat_messages`) — lihat PRD V2 §8
- ❌ Hardcode API keys atau secret di source code
- ❌ Menggunakan `any` type di TypeScript kecuali sangat terpaksa dengan komentar alasan

---

## 10. TypeScript Types — Canonical

Semua tipe data ada di `src/types/index.ts`. Jangan duplikasi tipe di file lain.

```ts
// Tipe utama yang wajib digunakan konsisten:
type QuizLevel = 'beginner' | 'intermediate' | 'advanced'

interface Document { id, user_id, title, file_url, page_count, created_at }
interface DocumentChunk { id, doc_id, content, embedding?, page_number }
interface QuizQuestion { question, options: string[], answer, explanation }
interface QuizHistory { id, doc_id, user_id, level, score, questions, created_at }
interface UserProgress { id, user_id, doc_id, current_level, total_quiz, avg_score, xp, streak, last_activity }
interface ChatMessage { id, role: 'user'|'assistant', content, source_pages? }
```

---

## 11. Environment Variables

| Variable | Scope | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Anon key Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Service role untuk API routes |
| `AI_PROVIDER` | Server only | `'google'` (default) atau `'groq'` |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Server only | API key Google AI (Gemini) |
| `GROQ_API_KEY` | Server only | API key Groq (LLaMA fallback) |
| `HUGGINGFACE_API_KEY` | Server only | API key HuggingFace (embeddings bge-m3) |

> ❌ Variabel server-only (`SUPABASE_SERVICE_ROLE_KEY`, `AI_PROVIDER`, `GOOGLE_GENERATIVE_AI_API_KEY`, `GROQ_API_KEY`, `HUGGINGFACE_API_KEY`) tidak boleh diawali `NEXT_PUBLIC_`. Tidak boleh diakses dari client component.

---

## 12. Referensi Dokumen

| Dokumen | Fungsi |
|---|---|
| `PRD.md` ← kamu di sini | Spesifikasi produk dan fitur |
| `DESIGN.md` | Sistem visual: warna, tipografi, spacing, komponen |
| `AGENTS.md` | Aturan coding, konvensi, checklist AI agent |
| `README.md` | Panduan setup dan instalasi |
| `supabase/migrations/` | Riwayat perubahan database schema |
| `src/types/index.ts` | Definisi TypeScript types |
| `src/app/globals.css` | CSS custom properties (design tokens) |
