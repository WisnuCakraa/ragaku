'use client'

export const dynamic = 'force-dynamic'


import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { FileText, CheckCircle, XCircle, Lightbulb, ChevronLeft } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import DropZone from '@/components/upload/DropZone'

type UploadState = 'idle' | 'selected' | 'uploading' | 'success' | 'error'

// Rotating messages shown while upload API is processing.
// These are cosmetic only — they don't claim a specific "step".
// The actual completion is driven by the API response, not by timers.
const PROCESSING_MESSAGES = [
  'Mengupload file ke server...',
  'Membaca halaman PDF...',
  'Mengekstrak teks dari setiap halaman...',
  'Membuat index pencarian semantik...',
  'Menyimpan ke database...',
]

const MESSAGE_INTERVAL = 3000

export default function UploadPage() {
  const [state, setState] = useState<UploadState>('idle')
  const [file, setFile] = useState<File | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [messageIndex, setMessageIndex] = useState(0)
  const [isCached, setIsCached] = useState(false)
  const messageTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Rotate processing messages while uploading
  useEffect(() => {
    if (state === 'uploading') {
      messageTimerRef.current = setInterval(() => {
        setMessageIndex((prev) => (prev + 1) % PROCESSING_MESSAGES.length)
      }, MESSAGE_INTERVAL)
    } else {
      if (messageTimerRef.current) {
        clearInterval(messageTimerRef.current)
        messageTimerRef.current = null
      }
      setMessageIndex(0)
    }

    return () => {
      if (messageTimerRef.current) {
        clearInterval(messageTimerRef.current)
      }
    }
  }, [state])

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile)
    setState('selected')
  }

  const handleUpload = async () => {
    if (!file) return

    setState('uploading')
    setErrorMessage('')
    setIsCached(false)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Terjadi kesalahan saat upload.')
      }

      const data = await response.json()

      // Check if this was a cache hit (duplicate PDF)
      if (data.cached) {
        setIsCached(true)
      }

      // Immediately show success — no artificial delay
      setState('success')
    } catch (err) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const e = err as any
      console.error('Upload failed:', e)
      setErrorMessage(e.message || 'Gagal mengupload file.')
      setState('error')
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-4">
        <Link href="/dashboard" className="text-text-muted hover:text-green-primary transition-colors">
          <ChevronLeft size={28} />
        </Link>
        <div>
          <h1 className="heading-2">Upload Materi Kuliah</h1>
          <p className="text-text-secondary mt-1">Biarkan AI mempelajari materimu untuk membantumu belajar.</p>
        </div>
      </div>

      <Card className="p-10 border-none shadow-sm min-h-[400px] flex flex-col justify-center">
        {state === 'idle' && (
          <DropZone onFileSelect={handleFileSelect} />
        )}

        {state === 'selected' && file && (
          <div className="text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-blue-50 text-green-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <FileText size={36} />
            </div>
            <h3 className="heading-3 mb-2">{file.name}</h3>
            <p className="text-text-secondary mb-8">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
            <div className="flex gap-4 justify-center">
              <Button variant="ghost" onClick={() => setState('idle')}>Ganti File</Button>
              <Button onClick={handleUpload}>Mulai Upload & Pelajari</Button>
            </div>
          </div>
        )}

        {state === 'uploading' && (
          <div className="text-center">
            <LoadingSpinner size="lg" className="mb-6" />
            <h3 className="heading-3 mb-2">Memproses Dokumen...</h3>
            <p className="text-text-secondary transition-opacity duration-500">
              {PROCESSING_MESSAGES[messageIndex]}
            </p>
            <p className="text-text-muted text-xs mt-4">
              Proses ini memakan waktu beberapa saat tergantung jumlah halaman PDF.
            </p>
          </div>
        )}

        {state === 'success' && (
          <div className="text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={36} />
            </div>
            <h3 className="heading-3 mb-2">Dokumen Berhasil Dipelajari!</h3>
            <p className="text-text-secondary mb-8">
              {isCached
                ? 'Dokumen ini sudah pernah diunggah sebelumnya, jadi prosesnya seketika! Materi siap digunakan.'
                : 'Materi sudah masuk ke database. Kamu sekarang bisa mulai Chat atau mengerjakan Quiz.'
              }
            </p>
            <Link className='flex justify-center' href="/dashboard">
              <Button className="w-full sm:w-auto px-10">Lihat Dashboard</Button>
            </Link>
          </div>
        )}

        {state === 'error' && (
          <div className="text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle size={36} />
            </div>
            <h3 className="heading-3 mb-2 text-red-600">Gagal Memproses Dokumen</h3>
            <p className="text-text-secondary mb-8">{errorMessage}</p>
            <Button onClick={() => setState('idle')} variant="secondary">Coba Lagi</Button>
          </div>
        )}
      </Card>

      <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-6 flex gap-4">
        <Lightbulb size={24} className="text-blue-600 shrink-0 mt-0.5" />
        <p className="text-sm text-blue-800">
          <strong>Tips:</strong> Pastikan PDF kamu memiliki teks yang bisa dibaca (bukan hasil scan gambar tanpa OCR) agar AI dapat memahami materi dengan maksimal.
        </p>
      </div>
    </div>
  )
}