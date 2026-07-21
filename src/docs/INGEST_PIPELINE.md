# Ragaku — Vision RAG Ingest Pipeline
## Step-by-step penambahan ke pipeline yang sudah ada

---

## Gambaran perubahan

```
SEBELUM:
PDF (Supabase Storage)
  → download buffer
  → pdf-parse (extract teks)
  → chunk teks
  → BGE M3 embed
  → simpan ke pgvector

SESUDAH:
PDF (Supabase Storage)
  → download buffer
  → render tiap halaman → image (pdfjs-dist)   ← BARU
  → Gemini Vision describe tiap halaman         ← BARU
  → chunk descriptions
  → BGE M3 embed
  → simpan ke pgvector (dengan metadata page + type)
```

Hanya 2 step baru di depan. BGE M3 dan pgvector tidak berubah.

---

## Dependencies yang perlu ditambah

```bash
npm install pdfjs-dist canvas
```

- `pdfjs-dist` — render PDF halaman per halaman jadi image
- `canvas` — Node.js canvas implementation, dibutuhkan pdfjs-dist di server

---

## Struktur file

```
lib/rag/
├── pdf-to-images.ts      ← BARU: render PDF → array of base64 images
├── vision-describer.ts   ← BARU: Gemini Vision describe tiap halaman
├── chunker.ts            ← existing (tidak berubah)
├── embedder.ts           ← existing BGE M3 (tidak berubah)
└── ingest.ts             ← MODIFIKASI: orchestrate pipeline baru
```

---

## Step 1 — pdf-to-images.ts

```typescript
// lib/rag/pdf-to-images.ts
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf'
import { createCanvas } from 'canvas'

pdfjs.GlobalWorkerOptions.workerSrc = ''

export interface PageImage {
  pageNumber: number
  base64: string
  width: number
  height: number
}

export async function pdfToImages(
  pdfBuffer: Buffer,
  options: { scale?: number; maxPages?: number } = {}
): Promise<PageImage[]> {
  const { scale = 1.5, maxPages } = options
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(pdfBuffer) })
  const pdf = await loadingTask.promise
  const totalPages = maxPages ? Math.min(pdf.numPages, maxPages) : pdf.numPages

  console.log(`[pdf-to-images] Rendering ${totalPages} of ${pdf.numPages} pages`)

  const images: PageImage[] = []

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const viewport = page.getViewport({ scale })
    const canvas = createCanvas(viewport.width, viewport.height)
    const context = canvas.getContext('2d')

    await page.render({
      canvasContext: context as unknown as CanvasRenderingContext2D,
      viewport,
    }).promise

    const base64 = canvas.toDataURL('image/png').split(',')[1]
    images.push({
      pageNumber: pageNum,
      base64,
      width: Math.round(viewport.width),
      height: Math.round(viewport.height),
    })

    console.log(`[pdf-to-images] Page ${pageNum}/${totalPages} rendered`)
  }

  return images
}
```

---

## Step 2 — vision-describer.ts

```typescript
// lib/rag/vision-describer.ts
import { GoogleGenerativeAI } from '@google/generative-ai'
import type { PageImage } from './pdf-to-images'

export interface PageDescription {
  pageNumber: number
  description: string
  hasImages: boolean
  hasTables: boolean
}

const VISION_PROMPT = `You are a document analysis assistant.
Analyze this PDF page and provide a comprehensive description of ALL content.

Include:
1. All text content (verbatim if important, summarized if long)
2. Diagrams, charts, figures — describe what they show, axes, key data points
3. Tables — structure, headers, key values
4. Mathematical formulas — transcribe them
5. Images/illustrations — describe what they depict
6. Page layout context (e.g. "this is Figure 3.2", "this is a chapter heading")

Be thorough. A student will use this description to answer questions.
Respond in the same language as the document.`

export async function describePage(
  image: PageImage,
  modelId = 'gemini-2.5-flash-lite'
): Promise<PageDescription> {
  const client = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!)
  const model = client.getGenerativeModel({ model: modelId })

  const result = await model.generateContent([
    { inlineData: { mimeType: 'image/png', data: image.base64 } },
    { text: VISION_PROMPT },
  ])

  const description = result.response.text()
  const lower = description.toLowerCase()

  return {
    pageNumber: image.pageNumber,
    description,
    hasImages: ['diagram','figure','chart','image','illustration'].some(w => lower.includes(w)),
    hasTables: ['table','column','row'].some(w => lower.includes(w)),
  }
}

export async function describeAllPages(
  images: PageImage[],
  options: { concurrency?: number } = {}
): Promise<PageDescription[]> {
  const { concurrency = 3 } = options
  const results: PageDescription[] = []

  for (let i = 0; i < images.length; i += concurrency) {
    const batch = images.slice(i, i + concurrency)
    const batchResults = await Promise.all(batch.map(img => describePage(img)))
    results.push(...batchResults)
    console.log(`[vision-describer] Batch ${Math.ceil((i + 1) / concurrency)} done`)
  }

  return results
}
```

---

## Step 3 — ingest.ts (modifikasi orchestrator)

```typescript
// lib/rag/ingest.ts
import { createHash } from 'crypto'
import { createClient } from '@supabase/supabase-js'
import { pdfToImages } from './pdf-to-images'
import { describeAllPages } from './vision-describer'
import { chunkText } from './chunker'       // existing
import { embedText } from './embedder'       // existing BGE M3

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export interface IngestOptions {
  knowledgeBaseId: string
  filePath: string
  fileName: string
  userId: string
  maxPages?: number
}

export interface IngestResult {
  success: boolean
  totalPages: number
  totalChunks: number
  hasVisualContent: boolean
  cached?: boolean
}

export async function ingestPDF(options: IngestOptions): Promise<IngestResult> {
  const { knowledgeBaseId, filePath, fileName, userId, maxPages } = options

  // ── Step 1: Download dari Supabase Storage ─────────────────────────────
  const { data: fileData, error } = await supabase
    .storage.from('documents').download(filePath)
  if (error || !fileData) throw new Error(`Download failed: ${error?.message}`)

  const pdfBuffer = Buffer.from(await fileData.arrayBuffer())

  // ── Step 1b: Cache check via file hash ─────────────────────────────────
  const fileHash = createHash('sha256').update(pdfBuffer).digest('hex')
  const { data: existing } = await supabase
    .from('document_chunks')
    .select('id')
    .eq('metadata->>file_hash', fileHash)
    .limit(1)

  if (existing?.length) {
    console.log('[ingest] Cache hit — skipping ingest')
    return { success: true, totalPages: 0, totalChunks: 0, hasVisualContent: false, cached: true }
  }

  // ── Step 2: Render PDF → images [BARU] ────────────────────────────────
  const pageImages = await pdfToImages(pdfBuffer, { scale: 1.5, maxPages })

  // ── Step 3: Gemini Vision describe [BARU] ─────────────────────────────
  const pageDescriptions = await describeAllPages(pageImages, { concurrency: 3 })
  const hasVisualContent = pageDescriptions.some(p => p.hasImages || p.hasTables)

  // ── Step 4: Chunk descriptions ─────────────────────────────────────────
  const allChunks = pageDescriptions.flatMap(page =>
    chunkText(page.description, { chunkSize: 500, overlap: 50 }).map((text, idx) => ({
      text,
      pageNumber: page.pageNumber,
      chunkIndex: idx,
      hasImages: page.hasImages,
      hasTables: page.hasTables,
    }))
  )

  // ── Step 5: BGE M3 embed + simpan ke pgvector ─────────────────────────
  for (const chunk of allChunks) {
    const embedding = await embedText(chunk.text)
    await supabase.from('document_chunks').insert({
      knowledge_base_id: knowledgeBaseId,
      user_id: userId,
      file_name: fileName,
      content: chunk.text,
      embedding,
      metadata: {
        page_number: chunk.pageNumber,
        chunk_index: chunk.chunkIndex,
        has_images: chunk.hasImages,
        has_tables: chunk.hasTables,
        source_type: 'vision_description',
        file_hash: fileHash,
      },
    })
  }

  return {
    success: true,
    totalPages: pageImages.length,
    totalChunks: allChunks.length,
    hasVisualContent,
  }
}
```

---

## Supabase schema — tambahan kolom metadata

```sql
ALTER TABLE document_chunks
ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT '{}';

-- HNSW index (lebih baik dari IVFFlat untuk dynamic insert)
DROP INDEX IF EXISTS document_chunks_embedding_idx;
CREATE INDEX document_chunks_embedding_hnsw
ON document_chunks
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- Index untuk filter metadata
CREATE INDEX IF NOT EXISTS idx_chunks_metadata
ON document_chunks USING gin(metadata);
```