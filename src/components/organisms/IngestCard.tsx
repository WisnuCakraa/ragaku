import React from 'react'
import Link from 'next/link'
import { CloudUpload } from 'lucide-react'

export default function IngestCard() {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-bg-subtle border-2 border-dashed border-border-default rounded-4xl text-center h-full min-h-[360px]">
      {/* Icon Circle */}
      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-6">
        <CloudUpload size={28} className="text-green-primary" />
      </div>

      <h3 className="text-lg font-bold text-text-primary mb-3">
        Ingest New Documents
      </h3>
      
      <p className="text-sm text-text-secondary max-w-[200px] mb-8 leading-relaxed">
        Drop your PDF study materials here. RAGAKU will process them for your AI tutor.
      </p>

      <Link href="/upload" className="w-full max-w-[200px]">
        <button className="w-full py-3 px-6 rounded-full border border-green-primary text-green-primary font-bold hover:bg-green-ghost transition-colors shadow-sm mb-6">
          Browse Files
        </button>
      </Link>

      <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-auto">
        MAX 10MB PER FILE &bull; PDF ONLY
      </p>
    </div>
  )
}
