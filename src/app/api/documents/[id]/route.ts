import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const authClient = await createClient()
    const { data: { user } } = await authClient.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createAdminClient()

    // 1. Get document details to get file path
    const { data: doc, error: fetchError } = await supabase
      .from('documents')
      .select('file_url')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    // 2. Delete from Storage
    // Extract path from URL (assuming format: .../storage/v1/object/public/documents/PATH)
    const filePath = doc.file_url.split('/documents/')[1]
    if (filePath) {
      const { error: storageError } = await supabase
        .storage
        .from('documents')
        .remove([filePath])
      
      if (storageError) {
        console.error('Storage deletion error:', storageError)
      }
    }

    // 3. Delete from Database
    // Note: Chunks, Quiz History, and User Progress should cascade delete 
    // if Foreign Keys are set correctly. If not, we do it manually.
    const { error: dbError } = await supabase
      .from('documents')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (dbError) {
      throw dbError
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete Document error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
