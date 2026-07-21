'use client'

import React, { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  children: React.ReactNode
  title?: string
  description?: string
  showCloseButton?: boolean
  closeOnOverlayClick?: boolean
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export default function Modal({
  isOpen,
  onClose,
  children,
  title,
  description,
  showCloseButton = true,
  closeOnOverlayClick = true,
  className = '',
  size = 'md',
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  // Listen for escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      // Prevent body scrolling when modal is open
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (closeOnOverlayClick && modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose()
    }
  }

  const getSizeClass = () => {
    switch (size) {
      case 'sm':
        return 'max-w-md'
      case 'md':
        return 'max-w-lg'
      case 'lg':
        return 'max-w-2xl'
      case 'xl':
        return 'max-w-4xl'
      default:
        return 'max-w-lg'
    }
  }

  return (
    <div
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text-primary/45 backdrop-blur-sm transition-opacity animate-in fade-in duration-150"
    >
      <div
        ref={modalRef}
        className={`relative w-full bg-bg-surface p-8 md:p-10 rounded-[24px] shadow-lg border border-border-subtle overflow-hidden transition-all transform animate-in fade-in zoom-in-95 duration-150 ${getSizeClass()} ${className}`}
      >
        {/* Close Button */}
        {showCloseButton && (
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 text-text-muted hover:text-text-primary rounded-full hover:bg-bg-subtle transition-colors"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        )}

        {/* Optional Title & Description */}
        {(title || description) && (
          <div className="mb-8 text-center">
            {title && (
              <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary font-vietnam mb-2 tracking-tight">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-sm font-medium text-text-secondary font-jakarta">
                {description}
              </p>
            )}
          </div>
        )}

        {/* Content */}
        <div className="w-full flex flex-col items-center justify-center">
          {children}
        </div>
      </div>
    </div>
  )
}
