'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import DropZone from '@/components/upload/DropZone'

type UploadState = 'idle' | 'selected' | 'uploading' | 'processing' | 'success' | 'error'

export default function UploadPage() {
  const [state, setState] = useState<UploadState>('idle')
  const [file, setFile] = useState<File | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const router = useRouter()

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile)
    setState('selected')
  }

  const handleUpload = async () => {
    if (!file) return

    setState('uploading')
    setErrorMessage('')

    const formData = new FormData()
    formData.append('file', file)

    try {
      // Simulate slow processing for better UX feedback
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Terjadi kesalahan saat upload.')
      }

      setState('processing')
      
      // Wait for indexing to feel substantial (though API does it)
      await new Promise(resolve => setTimeout(resolve, 2000))

      setState('success')
    } catch (err: any) {
      console.error('Upload failed:', err)
      setErrorMessage(err.message || 'Gagal mengupload file.')
      setState('error')
    }
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-4">
        <Link href="/dashboard" className="text-text-muted hover:text-green-primary transition-colors text-2xl font-bold">
          ←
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
            <div className="w-20 h-20 bg-blue-50 text-green-primary rounded-2xl flex items-center justify-center text-4xl mx-auto mb-6">
              📄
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
            <h3 className="heading-3 mb-2">Mengupload File...</h3>
            <p className="text-text-secondary">Mohon tunggu sebentar, file sedang dikirim ke server.</p>
          </div>
        )}

        {state === 'processing' && (
          <div className="text-center">
            <LoadingSpinner size="lg" className="mb-6" color="border-orange-500" />
            <h3 className="heading-3 mb-2">AI Sedang Membaca Materi...</h3>
            <p className="text-text-secondary">
              Kami sedang mengekstrak teks dan membuat index pencarian untuk materi ini.
              Proses ini memakan waktu sekitar 10-20 detik.
            </p>
          </div>
        )}

        {state === 'success' && (
          <div className="text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
              ✅
            </div>
            <h3 className="heading-3 mb-2">Dokumen Berhasil Dipelajari!</h3>
            <p className="text-text-secondary mb-8">
              Materi sudah masuk ke database. Kamu sekarang bisa mulai Chat atau mengerjakan Quiz.
            </p>
            <Link href="/dashboard">
              <Button className="w-full sm:w-auto px-10">Lihat Dashboard</Button>
            </Link>
          </div>
        )}

        {state === 'error' && (
          <div className="text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
              ❌
            </div>
            <h3 className="heading-3 mb-2 text-red-600">Gagal Memproses Dokumen</h3>
            <p className="text-text-secondary mb-8">{errorMessage}</p>
            <Button onClick={() => setState('idle')} variant="secondary">Coba Lagi</Button>
          </div>
        )}
      </Card>
      
      <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-6 flex gap-4">
        <div className="text-2xl">💡</div>
        <p className="text-sm text-blue-800">
          <strong>Tips:</strong> Pastikan PDF kamu memiliki teks yang bisa dibaca (bukan hasil scan gambar tanpa OCR) agar AI dapat memahami materi dengan maksimal.
        </p>
      </div>
    </div>
  )
}
