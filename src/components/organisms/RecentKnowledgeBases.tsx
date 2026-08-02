'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Upload } from 'lucide-react'
import KnowledgeBaseItem from '@/components/molecules/KnowledgeBaseItem'
import ChatOrQuizModal from '@/components/molecules/ChatOrQuizModal'
import { Document, UserProgress } from '@/types'

interface RecentKnowledgeBasesProps {
  documents: Document[]
  progressData?: UserProgress[]
}

export default function RecentKnowledgeBases({ documents, progressData }: RecentKnowledgeBasesProps) {
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleItemClick = (doc: Document) => {
    setSelectedDoc(doc)
    setIsModalOpen(true)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg sm:text-xl font-bold text-text-primary">Recent Knowledge Bases</h2>
        <div className="flex items-center gap-3">
          {/* Compact upload button — visible only on mobile */}
          <Link
            href="/upload"
            className="lg:hidden inline-flex items-center gap-1.5 text-xs font-bold text-green-primary hover:text-green-hover"
          >
            <Upload size={16} />
          </Link>
          <Link
            href="/dashboard"
            className="text-xs font-bold text-green-primary hover:text-green-hover uppercase tracking-wider"
          >
            View All
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {documents.slice(0, 3).map((doc) => (
          <KnowledgeBaseItem
            key={doc.id}
            document={doc}
            progress={progressData?.find(p => p.doc_id === doc.id)}
            onClick={() => handleItemClick(doc)}
          />
        ))}

        {documents.length === 0 && (
          <div className="flex-1 bg-bg-surface rounded-3xl border border-dashed border-border-strong flex flex-col items-center justify-center p-12 text-center text-text-secondary h-full min-h-[250px]">
            No documents yet.
          </div>
        )}
      </div>

      <ChatOrQuizModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        document={selectedDoc}
      />
    </div>
  )
}

