import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { chunkText } from '@/lib/rag/chunker'
import { embedChunks } from '@/lib/rag/embedder'

export async function POST(req: NextRequest) {
  try {
    // Polyfill DOMMatrix for pdf-parse in Node.js environment
    if (typeof (global as any).DOMMatrix === 'undefined') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (global as any).DOMMatrix = class DOMMatrix {
        constructor() {}
      };
    }

    // Use internal path to avoid pdf-parse v1 self-test bug (ENOENT test/data/*.pdf)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdf = require('pdf-parse/lib/pdf-parse.js')
    
    // Use anon client only for auth check (reads user session from cookie)
    const authClient = await createClient()
    const { data: { user } } = await authClient.auth.getUser()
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

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size too large (max 10MB)' }, { status: 400 })
    }

    // 2. Upload to Supabase Storage
    const fileName = `${user.id}/${Date.now()}_${file.name}`
    console.log('[Upload] Uploading to storage:', fileName)
    
    const { data: storageData, error: storageError } = await supabase.storage
      .from('documents')
      .upload(fileName, file)

    if (storageError) {
      console.error('[Upload] Storage error:', storageError)
      return NextResponse.json({ 
        error: `Storage Error: ${storageError.message}.` 
      }, { status: 500 })
    }
    console.log('[Upload] Storage upload success')

    const { data: { publicUrl } } = supabase.storage
      .from('documents')
      .getPublicUrl(fileName)

    // 3. Extract Text from PDF
    console.log('[Upload] Extracting text from PDF...')
    let text = ''
    let pageCount = 0
    
    try {
      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const pdfData = await pdf(buffer)
      text = pdfData.text
      pageCount = pdfData.numpages
      console.log('[Upload] PDF extraction success. Pages:', pageCount)
    } catch (pdfError: any) {
      console.error('[Upload] PDF Parse error:', pdfError)
      return NextResponse.json({ error: `Gagal membaca PDF: ${pdfError.message}. Hubungi admin jika masalah berlanjut.` }, { status: 500 })
    }

    if (!text || text.trim().length === 0) {
      return NextResponse.json({ error: 'PDF tidak terbaca atau kosong.' }, { status: 400 })
    }

    // 4. Chunking & Embedding
    console.log('[Upload] Generating embeddings...')
    let chunks: string[] = []
    let embeddings: number[][] = []
    
    try {
      chunks = chunkText(text)
      embeddings = await embedChunks(chunks)
      console.log('[Upload] Embeddings success. Chunks:', chunks.length)
    } catch (embedError: any) {
      console.error('[Upload] Embedding error:', embedError)
      return NextResponse.json({ error: `AI Embedding Error: ${embedError.message}` }, { status: 500 })
    }

    // 5. Save Metadata to Database
    console.log('[Upload] Saving metadata...')
    const { data: docData, error: docError } = await supabase
      .from('documents')
      .insert({
        user_id: user.id,
        title: file.name,
        file_url: publicUrl,
        page_count: pageCount,
      })
      .select()
      .single()

    if (docError) {
      console.error('[Upload] DB Error (docs):', docError)
      return NextResponse.json({ error: `Database Error (docs): ${docError.message}` }, { status: 500 })
    }

    const { error: chunkError } = await supabase
      .from('document_chunks')
      .insert(chunks.map((content, index) => ({
        doc_id: docData.id,
        content,
        embedding: embeddings[index],
        page_number: 1,
      })))

    if (chunkError) {
      console.error('[Upload] DB Error (chunks):', chunkError)
      return NextResponse.json({ error: `Database Error (chunks): ${chunkError.message}` }, { status: 500 })
    }

    console.log('[Upload] Done!')
    return NextResponse.json({ success: true, documentId: docData.id })

  } catch (error: any) {
    console.error('[Upload] Fatal error:', error)
    return NextResponse.json({ error: `Internal Server Error: ${error.message}` }, { status: 500 })
  }
}
