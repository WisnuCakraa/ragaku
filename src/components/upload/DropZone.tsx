'use client'

import React, { useState, useRef } from 'react'
import { FileText } from 'lucide-react'
import Card from '../ui/Card'

interface DropZoneProps {
  onFileSelect: (file: File) => void
  disabled?: boolean
}

const DropZone: React.FC<DropZoneProps> = ({ onFileSelect, disabled = false }) => {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (disabled) return
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (disabled) return

    const files = e.dataTransfer.files
    if (files.length > 0) {
      validateAndSelect(files[0])
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      validateAndSelect(files[0])
    }
  }

  const validateAndSelect = (file: File) => {
    if (file.type !== 'application/pdf') {
      alert('Hanya file PDF yang diperbolehkan.')
      return
    }
    // if (file.size > 10 * 1024 * 1024) {
    //   alert('Ukuran file maksimal 10MB.')
    //   return
    // }
    onFileSelect(file)
  }

  const handleClick = () => {
    if (disabled) return
    fileInputRef.current?.click()
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      className={`
        relative border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer
        ${isDragOver ? 'border-green-primary bg-blue-50 scale-[1.01]' : 'border-border-strong bg-white hover:bg-bg-subtle'}
        ${disabled ? 'opacity-50 cursor-not-allowed border-border-default' : ''}
      `}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".pdf"
        className="hidden"
        disabled={disabled}
      />

      <div className="w-16 h-16 mx-auto mb-4 text-green-primary group-hover:scale-110 transition-transform">
        <FileText size={48} className="w-full h-full" />
      </div>
      <h3 className="heading-3 mb-2">Pilih File PDF Materi</h3>
      <p className="text-text-secondary mb-4">
        Drag & drop file di sini, atau klik untuk memilih dari komputer
      </p>
      <div className="text-xs text-text-muted mt-4 p-2 bg-gray-50 rounded-lg inline-block">
        Maksimal 10MB • Format PDF
      </div>

      {isDragOver && (
        <div className="absolute inset-0 bg-green-primary/10 rounded-2xl flex items-center justify-center">
          <p className="text-green-primary font-bold text-lg">Lepaskan file sekarang</p>
        </div>
      )}
    </div>
  )
}

export default DropZone
