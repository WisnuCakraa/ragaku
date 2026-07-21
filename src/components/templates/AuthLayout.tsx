import React from 'react'
import Image from 'next/image'
import { ShieldCheck } from 'lucide-react'

export interface AuthLayoutProps {
  children: React.ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-4 md:p-8 transition-colors duration-300">
      <div className="max-w-5xl w-full bg-bg-surface border border-border-subtle rounded-[2rem] shadow-xl overflow-hidden flex flex-col md:flex-row min-h-[640px] transition-colors duration-300">

        <div className="hidden md:flex md:w-1/2 bg-bg-brand-soft p-10 flex-col justify-between relative overflow-hidden transition-colors duration-300">
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex items-center gap-3">
              <Image
                src="/ragaku-logo.svg"
                alt="Ragaku Logo"
                width={32}
                height={32}
                className="w-8 h-8 object-contain"
              />
              <span className="text-xl font-extrabold text-text-primary font-vietnam tracking-tight">RAGAKU</span>
            </div>
            <div className="flex flex-col my-auto py-8">
              <h2 className="text-3xl lg:text-4xl font-extrabold text-text-primary font-vietnam leading-tight">
                Your Personal<br />Learning Sanctuary
              </h2>
              <p className="text-sm lg:text-base text-text-secondary font-medium leading-relaxed mt-4 max-w-sm">
                Step into an AI-powered ecosystem designed to nurture your curiosity and accelerate your professional growth.
              </p>
              <div className="relative w-full h-56 my-8 flex items-center justify-center min-h-[220px]">
                <Image
                  src="/login-green-card.svg"
                  alt="Green Card Illustration"
                  width={230}
                  height={144}
                  className="absolute -rotate-8 -translate-x-12 -translate-y-4 drop-shadow-[0_8px_24px_rgba(15,42,26,0.06)] hover:scale-105 hover:-rotate-4 transition-transform duration-300 object-contain z-10"
                />
                <Image
                  src="/login-purple-card.svg"
                  alt="Purple Card Illustration"
                  width={230}
                  height={144}
                  className="absolute rotate-6 translate-x-10 translate-y-2 drop-shadow-[0_8px_24px_rgba(15,42,26,0.08)] hover:scale-105 hover:rotate-4 transition-transform duration-300 object-contain z-20"
                />
              </div>
            </div>
            <div className="inline-flex items-center gap-2 bg-bg-surface/60 dark:bg-bg-surface/20 backdrop-blur-md border border-border-subtle rounded-full px-4 py-2 shadow-xs self-start mt-auto">
              <ShieldCheck className="text-green-primary" size={16} />
              <span className="text-[10px] font-bold text-text-primary tracking-wider uppercase">
                Supabase Auth Protected
              </span>
            </div>
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(30,158,82,0.05)_0%,transparent_50%)] pointer-events-none" />
        </div>
        <div className="w-full md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-bg-surface transition-colors duration-300">
          <div className="max-w-md w-full mx-auto">
            {children}
          </div>
        </div>

      </div>
    </div>
  )
}
