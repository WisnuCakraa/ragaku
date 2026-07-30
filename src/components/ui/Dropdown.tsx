'use client'

import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check } from 'lucide-react'

interface DropdownOption {
  value: string
  label: string
}

interface DropdownProps {
  value: string
  options: DropdownOption[]
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

const Dropdown: React.FC<DropdownProps> = ({
  value,
  options,
  onChange,
  placeholder = 'Pilih...',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedOption = options.find((opt) => opt.value === value)

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 w-full bg-bg-surface border border-border-subtle rounded-full px-4 py-2 text-sm font-semibold text-text-primary hover:border-green-primary/30 focus:outline-none focus:ring-2 focus:ring-green-primary/20 focus:border-green-primary transition-all"
      >
        <span className="flex-1 text-left truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`text-text-muted shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-full bg-bg-surface border border-border-subtle rounded-2xl shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-60 overflow-y-auto">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value)
                setIsOpen(false)
              }}
              className={`flex items-center justify-between w-full px-4 py-2.5 text-sm text-left transition-colors ${option.value === value
                ? 'bg-green-soft text-green-primary font-bold'
                : 'text-text-primary hover:bg-bg-subtle'
                }`}
            >
              <span className="truncate">{option.label}</span>
              {option.value === value && (
                <Check size={16} className="text-green-primary shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dropdown