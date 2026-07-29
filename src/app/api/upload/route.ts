import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { chunkText } from '@/lib/rag/chunker'
import { embedChunks } from '@/lib/rag/embedder'
import { createHash } from 'crypto'

// Polyfill DOMMatrix for pdf-parse in Node.js environment (must be set before require)
if (typeof (global as unknown as { DOMMatrix?: unknown }).DOMMatrix === 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ; (global as any).DOMMatrix = class DOMMatrix {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    constructor(_init?: unknown) { }
  }
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdf = require('pdf-parse/lib/pdf-parse.js')

interface ChunkWithPage {
  text: string
  pageNumber: number
}

/**
 * Compute SHA-256 hash of a file buffer for deduplication.
 * Returns hex string.
 */
function computeFileHash(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex')
}

export async function POST(req: NextRequest) {
  try {
    // Use anon client only for auth check (reads user session from cookie)
    const authClient = await createClient()
    const {
      data: { user },
    } = await authClient.auth.getUser()
    console.log('[Upload] Starting upload process for user:', user?.id)

    if (!user) {
      console.error('[Upload] Unauthorized: No user session found')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Use admin client for all storage and DB operations (bypasses RLS)
    const supabase = createAdminClient()

    const formData = await req.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    // 1. Validation
    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Only PDF files are allowed' }, { status: 400 })
    }

    // 2. Read file buffer ONCE (reused for hash check + PDF parsing)
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // 3. Cache Check — compute hash and check for existing document (per user)
    const fileHash = computeFileHash(buffer)
    console.log('[Upload] File hash:', fileHash.substring(0, 16) + '...')

    const { data: existingDoc } = await supabase
      .from('documents')
      .select('id, title')
      .eq('file_hash', fileHash)
      .eq('user_id', user.id)
      .maybeSingle()

    if (existingDoc) {
      console.log('[Upload] CACHE HIT — duplicate PDF detected, skipping ingest. Existing docId:', existingDoc.id)
      return NextResponse.json({
        success: true,
        documentId: existingDoc.id,
        cached: true,
        message: 'Dokumen ini sudah pernah diunggah sebelumnya. Menggunakan versi yang sudah diproses.',
      })
    }

    console.log('[Upload] CACHE MISS — processing new PDF...')

    // 4. Upload to Supabase Storage
    const fileName = `${user.id}/${Date.now()}_${file.name}`
    console.log('[Upload] Uploading to storage:', fileName)

    const { error: storageError } = await supabase.storage
      .from('documents')
      .upload(fileName, buffer)

    if (storageError) {
      console.error('[Upload] Storage error:', storageError)
      return NextResponse.json(
        { error: `Storage Error: ${storageError.message}.` },
        { status: 500 }
      )
    }
    console.log('[Upload] Storage upload success')

    const {
      data: { publicUrl },
    } = supabase.storage.from('documents').getPublicUrl(fileName)

    // 5. Extract Text from PDF (PER-PAGE via pdf-parse pagerender callback)
    // BUG FIX (pre-sidang): sebelumnya page_number di-hardcode = 1 untuk semua chunk,
    // sehingga fitur "source page badge" pada Chat AI (PRD §4.3) menampilkan halaman salah.
    // Sekarang teks diekstrak per halaman dan disimpan dengan page_number yang benar.
    console.log('[Upload] Extracting text from PDF (per-page)...')
    let pageCount = 0
    const pageTexts: string[] = []

    try {
      const pdfData = await pdf(buffer, {
        // pagerender dipanggil pdf-parse per halaman (berbasis pdfjs-dist internal).
        // Kita akumulasi teks tiap halaman ke array agar page_number akurat.
        pagerender: (
          pageData: {
            pageNumber: number
            getTextContent: (opts?: unknown) => Promise<{ items: Array<{ str?: string }> }>
          }
        ) => {
          return pageData
            .getTextContent({ normalizeWhitespace: false, disableCombineTextItems: false })
            .then((textContent) => {
              let pageText = ''
              for (const item of textContent.items) {
                pageText += (item.str ?? '') + ' '
              }
              pageTexts[pageData.pageNumber - 1] = pageText
              return pageText
            })
        },
      })
      pageCount = pdfData.numpages
      console.log('[Upload] PDF extraction success. Pages:', pageCount)
    } catch (pdfError) {
      const e = pdfError as Error
      console.error('[Upload] PDF Parse error:', e)
      return NextResponse.json(
        {
          error: `Gagal membuka PDF: ${e.message}. Hubungi admin jika masalah berlanjut.`,
        },
        { status: 500 }
      )
    }

    // Filter halaman kosong
    const nonEmptyPages = pageTexts
      .map((t, idx) => ({ text: (t ?? '').trim(), pageNumber: idx + 1 }))
      .filter((p) => p.text.length > 0)

    if (nonEmptyPages.length === 0) {
      return NextResponse.json({ error: 'PDF tidak terbaca atau kosong.' }, { status: 400 })
    }

    // 6. Chunking PER HALAMAN (preserve page boundary) + Embedding
    console.log('[Upload] Generating embeddings (per-page chunks)...')

    // Susun chunk dengan metadata page_number
    const chunksMeta: ChunkWithPage[] = []
    for (const page of nonEmptyPages) {
      const parts = chunkText(page.text) // default 500 char, 50 overlap
      for (const part of parts) {
        chunksMeta.push({ text: part, pageNumber: page.pageNumber })
      }
    }

    let embeddings: number[][] = []
    try {
      embeddings = await embedChunks(chunksMeta.map((c) => c.text))
      console.log(
        '[Upload] Embeddings success. Chunks:',
        chunksMeta.length,
        '| Pages covered:',
        nonEmptyPages.length
      )
    } catch (embedError) {
      const e = embedError as Error
      console.error('[Upload] Embedding error:', e)
      return NextResponse.json(
        { error: `AI Embedding Error: ${e.message}` },
        { status: 500 }
      )
    }

    // 7. Save Metadata to Database (including file_hash for future cache hits)
    console.log('[Upload] Saving metadata...')
    const { data: docData, error: docError } = await supabase
      .from('documents')
      .insert({
        user_id: user.id,
        title: file.name,
        file_url: publicUrl,
        page_count: pageCount,
        file_hash: fileHash,
      })
      .select()
      .single()

    if (docError) {
      console.error('[Upload] DB Error (docs):', docError)
      return NextResponse.json(
        { error: `Database Error (docs): ${docError.message}` },
        { status: 500 }
      )
    }

    const { error: chunkError } = await supabase
      .from('document_chunks')
      .insert(
        chunksMeta.map((chunk, index) => ({
          doc_id: docData.id,
          content: chunk.text,
          embedding: embeddings[index],
          page_number: chunk.pageNumber, // FIX: page_number akurat per chunk
        }))
      )

    if (chunkError) {
      console.error('[Upload] DB Error (chunks):', chunkError)
      return NextResponse.json(
        { error: `Database Error (chunks): ${chunkError.message}` },
        { status: 500 }
      )
    }

    console.log('[Upload] Done!')
    return NextResponse.json({ success: true, documentId: docData.id })
  } catch (error) {
    const e = error as Error
    console.error('[Upload] Fatal error:', e)
    return NextResponse.json(
      { error: `Internal Server Error: ${e.message}` },
      { status: 500 }
    )
  }
}