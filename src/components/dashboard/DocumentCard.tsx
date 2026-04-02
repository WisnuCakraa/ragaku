'use client'
import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import { Document, UserProgress } from '@/types'

interface DocumentCardProps {
  document: Document
  progress?: UserProgress
}

const DocumentCard: React.FC<DocumentCardProps> = ({ document, progress }) => {
  const router = useRouter()
  const avgScore = progress?.avg_score || 0
  const level = progress?.current_level || 'beginner'

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!window.confirm('Apakah kamu yakin ingin menghapus dokumen ini? Seluruh progres, XP, dan riwayat kuis akan dihapus permanen.')) {
      return
    }

    try {
      const response = await fetch(`/api/documents/${document.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        router.refresh()
      } else {
        const data = await response.json()
        alert(data.error || 'Gagal menghapus dokumen')
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('Terjadi kesalahan saat menghapus')
    }
  }
  
  return (
    <Card className="hover:shadow-lg transition-all border-border-subtle group relative">
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <button 
          onClick={handleDelete}
          className="p-1.5 text-text-muted hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors bg-white shadow-sm border border-border-base"
          title="Hapus Dokumen"
        >
          🗑️
        </button>
      </div>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="heading-3 truncate mb-1" title={document.title}>
            {document.title}
          </h3>
          <p className="text-xs text-text-muted">
            Uploaded: {new Date(document.created_at).toLocaleDateString('id-ID')}
          </p>
        </div>
        <Badge variant={level}>
          {level.charAt(0).toUpperCase() + level.slice(1)}
        </Badge>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-text-secondary font-medium">Progress Belajar</span>
          <span className="text-brand-primary font-bold">{Math.round(avgScore)}%</span>
        </div>
        <div className="w-full bg-bg-muted h-2 rounded-full overflow-hidden">
          <div 
            className="bg-brand-primary h-full transition-all duration-500 ease-out"
            style={{ width: `${avgScore}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Link href={`/chat/${document.id}`} className="w-full">
          <button className="w-full py-2 bg-brand-primary-light text-brand-primary hover:bg-brand-primary hover:text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2">
            <span>💬</span> Chat
          </button>
        </Link>
        <Link href={`/quiz/${document.id}`} className="w-full">
          <button className="w-full py-2 bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2">
            <span>🎯</span> Quiz
          </button>
        </Link>
      </div>
    </Card>
  )
}

export default DocumentCard
