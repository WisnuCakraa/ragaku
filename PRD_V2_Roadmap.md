# PRD V2 Roadmap — Ragaku Future Development

> **Konteks:** Dokumen ini berisi daftar fitur lanjutan (Phase 2) dan penyempurnaan yang direncanakan untuk iterasi RAGAKU berikutnya. Semua poin di sini didasarkan pada **hasil kuesioner pengguna** dan observasi pengembangan versi awal (V1).

---

## 1. Latar Belakang Pengembangan V2

Berdasarkan analisis hasil kuesioner pengguna RAGAKU, meskipun fitur inti (Chat AI dan Kuis Adaptif) sudah sangat menjawab kebutuhan pengguna, ada beberapa permintaan spesifik (seperti visualisasi dan gaya belajar khusus) yang belum terakomodasi sepenuhnya di V1. 

Dokumen ini berfungsi sebagai peta jalan (*roadmap*) pengembangan selanjutnya agar *flow process* pembuatan aplikasi terlihat jelas dan iteratif (V1 -> V2).

---

## 2. Penyempurnaan Fitur Saat Ini (Enhancements)

Fitur yang sudah ada di V1 namun perlu disempurnakan atau dihubungkan dengan data asli.

### 2.1 Visualisasi Data Progres (Recharts)
**Kondisi V1:** 
- Fitur visualisasi menggunakan library `recharts` sudah berjalan.
- **Score History** sudah menggunakan data aktual dari 10 kuis terakhir.
- **Cognitive Radar** (Taksonomi Bloom) masih menggunakan data *dummy* / *mock data*.

**Target V2:**
- Menghubungkan **Cognitive Radar** dengan data asli dari pengerjaan kuis pengguna.
- AI (saat meng-generate kuis) harus mampu memberi label soal berdasarkan level Taksonomi Bloom (C1-Mengingat sampai C6-Mencipta).
- Data ini disimpan di `quiz_history` dan diolah untuk disajikan ke dalam *Radar Chart* secara aktual.

---

## 3. Fitur Baru Berdasarkan Kuesioner (New Features)

Berikut adalah daftar fitur baru yang banyak diminta oleh responden dalam kuesioner, yang sebelumnya berstatus *Out of Scope* di PRD V1.

### 3.1 Tombol Bantuan Kuis (Quiz Hint)
**Problem (Kuesioner):** Pengguna ingin *"Dikasih semangat plus petunjuk kecil sebelum lihat jawaban benar"*.
**Spesifikasi V2:**
- Menambahkan tombol "Hint (💡)" pada komponen pertanyaan kuis yang sedang berjalan.
- Jika ditekan, sistem akan melakukan *fetch* singkat ke AI untuk meminta *clue* tanpa membocorkan kunci jawaban langsung.
- **Konsekuensi Gamifikasi:** Menggunakan *Hint* akan mengurangi *potential XP* atau nilai dari soal tersebut (misalnya dari +50 XP menjadi +25 XP) untuk menjaga tantangan.

### 3.2 Mode Flashcard
**Problem (Kuesioner):** Pengguna butuh *"fitur untuk menghapal... seperti flashcard"*.
**Spesifikasi V2:**
- Membuat mode belajar baru berdampingan dengan Kuis, yaitu **Mode Hafalan (Flashcard)**.
- Kartu akan menampilkan pertanyaan di sisi depan. Pengguna bisa mengklik kartu untuk membalik (animasi *flip* CSS) dan melihat jawabannya di belakang.
- Tidak dinilai dengan skor ketat seperti kuis, hanya mode santai (menggunakan metode *Spaced Repetition* ringan).

### 3.3 Soal Uraian Semantik (Level C5 - Mengevaluasi)
**Problem (Kuesioner):** Evaluasi materi (C5) pada pilihan ganda kurang merepresentasikan pemikiran analitis siswa secara bebas.
**Spesifikasi V2:**
- Level soal *Advanced* (C5) diubah formatnya dari pilihan ganda (A,B,C,D) menjadi kotak teks **Uraian (Essay)**.
- Sistem menggunakan *Semantic AI Grading* (menggunakan Gemini sebagai utama, Groq LLaMA sebagai fallback).
- AI akan mengabaikan bahasa gaul, singkatan, dan salah ketik, lalu murni fokus mengevaluasi poin substansi yang dijawab siswa.
- AI memberikan **Skor (0-100)** beserta *feedback* langsung (alasan kenapa benar/salah).
- Skor akan dikonversi menjadi **Poin XP** (contoh: Skor 85 = +85 XP atau memakai *multiplier* tertentu).

## 4. Perubahan Database (Jika V2 Diimplementasikan)

Untuk mendukung fitur V2 di atas, diperlukan penyesuaian/migrasi pada skema database:

1. **Tabel `quiz_history` (atau kolom JSON `questions`):** 
   - Perlu menyimpan *tag* level kognitif (Taksonomi Bloom) di setiap objek soal untuk keperluan *Radar Chart*.
   - Perlu mengakomodasi tipe soal baru (`type: 'multiple_choice' | 'essay'`) serta respons esai dan skor per soal.

---

## 5. Ringkasan Proses Iterasi

- **PRD.md (V1):** Fokus pada penyelesaian masalah utama pengguna (*pain points* besar) yaitu Upload PDF, RAG Chat, dan Kuis Adaptif Pilihan Ganda.
- **PRD_V2_Roadmap.md (V2):** Fokus pada penyempurnaan UI/UX berbasis visual (Grafik asli), penambahan opsi gaya belajar (Flashcard), bantuan kuis (Hint), dan **Penilaian Uraian Semantik (AI Essay Grading)**.
