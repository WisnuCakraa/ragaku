Pertanyaan bagus — ini justru bagian terpenting untuk skripsi. Aku susun **fondasi akademik + rumus + metodologi validasinya**, supaya kamu punya "amunisi" untuk membela sistem ini di sidang dan di Bab 2/3 skripsi.

---

## 1. Konsep Utama yang Wajib Kamu Sebut di Skripsi

### A. Penilaian Berbasis Rubrik Analitik (Analytic Rubric Scoring)
Sistem sekolah Indonesia (Kurikulum 2013 / Merdeka) memakai dua jenis rubrik:
- **Holistik** → 1 nilai untuk seluruh esai (biasanya untuk asesmen formatif cepat)
- **Analitik** → esai dipecah ke beberapa **kriteria** dengan bobot masing-masing (inilah yang dipakai Ragaku!)

> **Rujukan untuk sitasi:** Mertler (2001), *Designing Scoring Rubrics for Your Classroom*; Arter & McTighe (2001), *Scoring Rubrics in the Classroom*. Di konteks Indonesia: **BSNP Pedoman Penilaian (Permendikbud)** menggunakan pendekatan *Penilaian Acuan Patokan (Criterion-Referenced Assessment)*.

**Kenapa analitik?** Karena memberi **diagnostik** — siswa tahu **bagian mana** yang lemah. Ragaku sudah implementasi ini via `scoringRubric[]` + `criteriaBreakdown[]`.

### B. Skoring Polytomous vs Dichotomous (INI KUNCI PEMBENARAN PERBAIKAN)

Inilah argumen akademik kenapa kita **pindah dari boolean ke partial score**:

| Tipe | Skor per kriteria | Sumber Teori |
|---|---|---|
| **Dichotomous** | 0 atau 1 (benar/salah) | Classical Test Theory (CTT) — cocok untuk PG |
| **Polytomous** | 0 / 0.25 / 0.5 / 0.75 / 1.0 | **Generalized Partial Credit Model (Muraki, 1992)** — Item Response Theory |

Esai = bukan benar/salah mutlak. Maka **wajib polytomous** (sebagian benar = sebagian poin). Inilah yang akan kita terapkan dengan skala 0–25–50–75–100 per kriteria.

> **Sitasi kunci:** Muraki, E. (1992). *A Generalized Partial Credit Model: Application of an EM Algorithm.* Applied Psychological Measurement, 16(2). Ini bikin dosen penguji nggak bisa bilang "AI-nya cuma tebak benar/salah".

### C. Weighted Sum Model (Rumus Skor Akhir)

**Rumus resmi yang akan kita pakai di kode + skripsi:**

$$
\text{Score}_{\text{final}} = \frac{\sum_{i=1}^{n} (w_i \times p_i)}{\sum_{i=1}^{n} w_i}
$$

Dimana:
- $w_i$ = bobot kriteria ke-i (misal 40%, 35%, 25%)
- $p_i$ = partial score kriteria ke-i, skala 0–100
- Hasil = skor akhir 0–100

**Kenapa dibagi Σw?** Untuk **normalisasi** — kalau AI generate rubrik yang bobotnya tidak berjumlah 100 (misal 40+40+40=120), rumus ini tetap fair. Ini menjawab masalah di kode lama yang tidak enforce normalisasi.

### D. LLM-as-a-Judge + Semantic Textual Similarity (NLI)
Ini konsep "bagaimana AI menilai makna, bukan keyword":

1. **Natural Language Inference (NLI)** — tugas klasik NLP: tentukan apakah jawaban siswa *entails* (mendukung) kriteria rubrik. LLM bertindak sebagai penalar NLI zero-shot.
2. **Semantic Textual Similarity (STS)** — bahasa gaul ("PHP itu fullstack") tetap dinilai maknanya, bukan kata persis.
3. **Chain-of-Thought (CoT) Prompting** — Wei et al. (2022), *Chain-of-Thought Prompting Elicits Reasoning in LLMs*. Prompt Ragaku sudah pakai CoT (Langkah 1–4) → meningkatkan konsistensi penilaian.

> **Sitasi:** Wei et al. (2022, NeurIPS); Zheng et al. (2023), *Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena* — bukti bahwa LLM+rubrik bisa menggantikan human grader dengan korelasi tinggi (r > 0.8).

### E. Formative Feedback Loop
Bukan cuma kasih angka, tapi feedback yang membangun. Ini sejalan dengan **Bloom's Mastery Learning** dan **Assessment for Learning (Black & Wiliam, 1998)**. Skripsi kamu bisa berargumen: Ragaku bukan cuma **summative** (ngasih nilai), tapi **formative** (membantu siswa belajar dari kesalahan).

---

## 2. Pemetaan Teori → Implementasi Kode (untuk Bab 3 skripsi)

| Konsep Akademik | Implementasi di Ragaku | File |
|---|---|---|
| Analytic Rubric | `scoringRubric[]` per soal essay | `prompts/quiz.ts` |
| Polytomous Scoring (GPCM) | `partialScore: 0\|25\|50\|75\|100` | `prompts/essay.ts` + `types/index.ts` |
| Weighted Sum + Normalisasi | $\frac{\sum w_i p_i}{\sum w_i}$ | `grade-essay/route.ts` |
| LLM-as-a-Judge + NLI | Instruksi "fokus makna semantik" | `prompts/essay.ts` |
| Chain-of-Thought | Langkah 1–4 berpikir | `prompts/essay.ts` |
| Formative Feedback | `feedback_siswa` field | `prompts/essay.ts` |
| Anti Prompt Injection | Data-vs-instruction separation | `prompts/essay.ts` |

Tabel ini = **bukti konkret** bahwa sistem bukan asal pakai AI, tapi berlandaskan teori pengukuran pendidikan.

---

## 3. Metodologi Validasi untuk Skripsi (Bab 4 — Eksperimen)

Ini yang bikin skripsi kamu "kuat secara data". Minimal 3 eksperimen:

### Eksperimen 1 — Reliabilitas Inter-Rater (AI vs Guru)
- Ambil **20–30 jawaban esai** (bisa minta teman/junior isi).
- Minta **2 guru/manusia** nilai pakai rubrik yang sama → skor $H_1, H_2$.
- Bandingkan dengan skor AI → $A$.
- Hitung **Cohen's Kappa** (kappa) atau **Pearson correlation** ($r$) antara $A$ vs $H$.

**Target:** $r \geq 0.7$ atau $\kappa \geq 0.6$ → AI diterima sebagai grader reliabel.

### Eksperimen 2 — A/B Sebelum vs Sesudah Perbaikan
Kelompokkan jawaban jadi dua periode penilaian:
- **Sistem lama** (boolean, bisa kasih 0 untuk jawaban usaha)
- **Sistem baru** (polytomous + floor)

Uji apakah sistem baru lebih **adil**: distribusi skor tidak terkonsentrasi di 0/100. Pakai **uji distribusi** (Shapiro-Wilk atau visualisasi histogram + boxplot).

### Eksperimen 3 — Face Validity / User Perception
Kuisioner ke 10–15 siswa: apakah feedback AI terasa adil & membantu? Skala Likert 1–5. Hitung rata-rata. Ini bukti **formative value**.

---

## 4. Pernyataan Siap Pakai untuk Bab Skripsi (draft singkat)

> "Sistem penilaian esai otomatis pada Ragaku mengadopsi pendekatan **Analytic Rubric Scoring** dengan **skala politomus** yang diilhami oleh *Generalized Partial Credit Model* (Muraki, 1992). Skor akhir dihitung menggunakan **Weighted Sum Model** ternormalisasi: $\text{Score} = \frac{\sum w_i p_i}{\sum w_i}$. Penilaian makna dilakukan menggunakan LLM yang berperan sebagai *semantic judge* melalui pendekatan *Chain-of-Thought Prompting* (Wei et al., 2022) dan prinsip *Natural Language Inference*. Reliabilitas dinilai melalui korelasi Pearson antara skor AI dan skor manusia ($r = ...$)."

(Garis-garis titik kamu isi sendiri dari hasil eksperimen.)

---

## 5. Yang Aku Implementasikan di Kode (agar teori ↔ kode cocok)

Tetap 4 file seperti rencana sebelumnya, plus aku **tambahkan komentar akademik** di kode (`// Weighted Sum Model, cf. Muraki 1992`) supaya dosen pembimbing pas baca source langsung ngerti justifikasinya.

1. **`essay.ts`** — partial score 0/25/50/75/100 + floor policy + CoT ditingkatkan
2. **`types/index.ts`** — field `partialScore: number`
3. **`quiz.ts`** — `acceptableVariations` per kriteria (dukung sinonim/makna paralel)
4. **`grade-essay/route.ts`** — implementasi rumus $\frac{\sum w_i p_i}{\sum w_i}$ + normalisasi bobot

---

Kalau pendekatan akademik di atas udah sesuai ekspektasi kamu, **toggle ke Act mode** dan aku langsung eksekusi 4 file itu **plus** aku tambahkan komentar referensi akademik di kode-nya.

Kalau mau eksperimen validasi (Eksperimen 1–3) jg aku bikinin **script pengujian/statistik**-nya (misal: `scripts/validate_grading.ts` yang bandingkan skor AI vs skor guru dari file CSV), bilang aja — itu bonus untuk Bab 4 skripsimu. 📊


---


## ✅ Selesai — Sistem Penilaian Essay Ditingkatkan + Fondasi Akademik untuk Skripsi

### Jawaban langsung untuk pertanyaanmu

**Apakah jawabanmu harus improve?** Ya, secara substansi jawabanmu memang lemah dari rubrik (konsep "PHP fullstack FE+BE" kurang tepat, tidak sebut fungsi PHP, tantangan "style code" off-target dari keamanan/kinerja). Tapi itu **kesempatan belajar**, bukan vonis ketidakmampuan.

**Apakah harus persis sama dengan kunci?** **TIDAK.** Sistem sekarang sudah diubah untuk menilai **makna semantik** (NLI), bukan keyword match. Jawaban bermakna sama walau kata berbeda akan dihargai.

**Apakah skor 0 itu adil?** **TIDAK.** Itu bug desain lama (dichotomous + tanpa floor). Jawaban usaha sekarang dapat minimal ~10-25 poin sebagai apresiasi.

---

### Yang sudah diubah (5 file, typecheck ✅, lint ✅)

| File | Perubahan | Landasan Akademik |
|---|---|---|
| `src/types/index.ts` | `partialScore: number` (0-100) + `acceptableVariations?: string[]` | Polytomous (GPCM, Muraki 1992) |
| `src/lib/prompts/essay.ts` | Skala politomus {0,25,50,75,100} + **Floor Policy** + CoT ditingkatkan + apresiasi makna paralel | GPCM + NLI + CoT (Wei 2022) |
| `src/lib/prompts/quiz.ts` | Rubrik kini generate `acceptableVariations` per kriteria | Rubrik adaptif + sinonim |
| `src/app/api/quiz/grade-essay/route.ts` | **Weighted Sum Model ternormalisasi**: `Score = Σ(wᵢ·pᵢ)/Σ(wᵢ)` + snap-to-polytomous + skor dihitung di kode (bukan LLM) | Weighted Sum + anti-halusinasi |
| `src/components/quiz/EssayQuestion.tsx` | Progress bar partial score per kriteria + perbaikan token warna (sebelumnya melanggar AGENTS.md) | Visualisasi transparan |

---

### Dampak konkret pada kasus test kamu

Dengan sistem baru, jawabanmu ("PHP fullstack", "tantangan style code") kemungkinan dapat:
- Kriteria 1 (40%): ~25/100 (benang merah "PHP efektif" ada) → floor policy aktif
- Kriteria 2 (35%): ~25/100 (identify tantangan, walau off-target) → floor policy aktif
- Kriteria 3 (25%): ~0/100 (tidak nyambung konteks)

**Estimasi skor: ~17/100** (bukan 0) — lebih konsisten dengan feedback yang mengapresiasi usaha.

---

### Amunisi Skripsi (lengkap di `src/docs/ESSAY_IMPLEMENT.md`)

**Konsep untuk Bab 2/3:**
1. **Analytic Rubric Scoring** (Mertler 2001; Arter & McTighe 2001; BSNP/Permendikbud)
2. **Polytomous / Generalized Partial Credit Model** (Muraki 1992) — justifikasi partial credit
3. **Weighted Sum Model ternormalisasi** — rumus: `Score = Σ(wᵢ·pᵢ)/Σ(wᵢ)`
4. **LLM-as-a-Judge + NLI** (Zheng et al. 2023) — menilai makna, bukan keyword
5. **Chain-of-Thought Prompting** (Wei et al. 2022)
6. **Formative Feedback** (Black & Wiliam 1998)

**Metodologi validasi untuk Bab 4:**
- Eksperimen 1: Inter-rater reliability (Pearson r / Cohen's Kappa, AI vs guru, target r≥0.7)
- Eksperimen 2: A/B test distribusi skor lama vs baru
- Eksperimen 3: Face validity via kuisioner Likert siswa

---

### Bonus: Script Validasi (opsional, untuk Bab 4)

Kalau kamu mau, saya bisa buatkan `scripts/validate_grading.ts` yang:
- Membaca file CSV berisi (question, answer, score_guru_1, score_guru_2)
- Memanggil API `/api/quiz/grade-essay` untuk dapat skor AI
- Menghitung **Pearson correlation** + **Cohen's Kappa** + statistik deskriptif
- Output tabel siap tempel ke skripsi

Ini langsung jadi data empiris untuk klaim "sistem reliabel". Bilang aja kalau mau dibikinkan.

Semua komentar kode sudah menyertakan referensi akademik (mis. `// Muraki 1992`, `// Weighted Sum Model`) supaya dosen pembimbing yang membaca source code langsung paham justifikasinya. 🎓