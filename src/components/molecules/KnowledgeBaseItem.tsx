'use client'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Card from '../ui/Card'
import { Document, UserProgress } from '@/types'
import { FileText, Trash2 } from 'lucide-react'
import Modal from './Modal'
import { useToast } from '@/hooks/useToast'

interface KnowledgeBaseItemProps {
  document: Document
  progress?: UserProgress
  onClick?: () => void
}

export default function KnowledgeBaseItem({ document, progress, onClick }: KnowledgeBaseItemProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const avgScore = progress?.avg_score || 0

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/documents/${document.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success(`"${document.title}" has been deleted.`, { title: 'Document Deleted' })
        router.refresh()
      } else {
        const data = await response.json()
        toast.error(data.error || 'Failed to delete document', { title: 'Error' })
      }
    } catch (error) {
      console.error('Delete error:', error)
      toast.error('An error occurred while deleting the document.', { title: 'Error' })
    } finally {
      setIsDeleting(false)
      setShowDeleteModal(false)
    }
  }

  return (
    <>
      <Card 
        onClick={onClick}
        className={`flex items-center gap-4 p-4 rounded-3xl border-none shadow-sm hover:shadow-md transition-shadow group ${onClick ? 'cursor-pointer hover:bg-bg-subtle/50' : ''}`}
      >
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-bg-subtle flex items-center justify-center shrink-0">
          <FileText size={20} className="text-text-muted" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <h3 className="text-sm font-bold text-text-primary truncate mb-2" title={document.title}>
            {document.title}
          </h3>
          
          {/* Progress Bar & Label */}
          <div className="flex items-center gap-3">
            <div className="flex-1 bg-bg-subtle h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-green-primary h-full transition-all duration-500 ease-out rounded-full"
                style={{ width: `${Math.round(avgScore)}%` }}
              />
            </div>
            <span className="text-[10px] font-bold text-text-muted whitespace-nowrap">
              {Math.round(avgScore)}% Mastered
            </span>
          </div>
        </div>

        {/* Delete Action */}
        <button 
          onClick={handleDeleteClick}
          className="p-2 text-text-muted hover:text-danger-text hover:bg-danger-bg rounded-lg transition-colors shrink-0 cursor-pointer"
          title="Delete Document"
        >
          <Trash2 size={18} />
        </button>
      </Card>

      {/* Reusable Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Knowledge Base?"
        size="sm"
      >
        <p className="text-sm text-text-secondary leading-relaxed mb-6 font-jakarta text-center">
          Are you sure you want to delete <span className="font-bold text-text-primary">"{document.title}"</span>? All quizzes, history, and AI conversation data associated with this document will be lost forever.
        </p>
        <div className="flex items-center gap-4 w-full justify-center">
          <button
            onClick={() => setShowDeleteModal(false)}
            disabled={isDeleting}
            className="flex-1 py-2.5 px-4 rounded-xl text-sm font-bold text-text-primary bg-bg-subtle hover:bg-bg-tint border border-border-default transition-all select-none cursor-pointer text-center"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="flex-1 py-2.5 px-4 rounded-xl text-sm font-bold text-danger-text bg-danger-bg hover:bg-danger-bg/85 border border-danger-border transition-all select-none cursor-pointer text-center"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </Modal>
    </>
  )
}

